import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// WR7: nodes and wires are written only by src/diagram/diagramActions.ts (and by React Flow's own changes,
// which App.tsx hands to the store). This guard reads the syntax tree, so comments and strings do not count.

const WRITERS = ['src/diagram/diagramStore.ts', 'src/diagram/diagramActions.ts'];

// Ways to write through the React Flow instance or its hooks.
const FORBIDDEN_NAMES = new Set([
  'setNodes',
  'setEdges',
  'addNodes',
  'addEdges',
  'updateNode',
  'updateNodeData',
  'updateEdge',
  'updateEdgeData',
  'useNodesState',
  'useEdgesState',
  'useStoreApi',
]);

// Only the canvas receives the changes React Flow makes itself (dragging, selecting, measuring).
const CHANGE_HANDLERS = new Set(['applyNodesChange', 'applyEdgesChange']);
const CANVAS = 'src/App.tsx';

const violations = (file: string, source: string) => {
  const found = new Set<string>();
  let importsDeleteAction = false;
  let namesDelete = false;

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) {
      const from = (node.moduleSpecifier as ts.StringLiteral).text;
      const names = node.importClause?.namedBindings;
      if (/\/diagramActions(\.ts)?$/.test(from) && names && ts.isNamedImports(names)) {
        importsDeleteAction ||= names.elements.some((element) => element.name.text === 'deleteElements');
      }
    }
    if (ts.isIdentifier(node)) {
      if (FORBIDDEN_NAMES.has(node.text)) found.add(node.text);
      if (CHANGE_HANDLERS.has(node.text) && file !== CANVAS) found.add(node.text);
      if (node.text === 'deleteElements') namesDelete = true;
    }
    if (ts.isPropertyAccessExpression(node)) {
      // reactFlow.deleteElements(…)
      if (node.name.text === 'deleteElements') found.add('.deleteElements');
      if (node.name.text === 'setState' && node.expression.getText() === 'useDiagramStore') {
        found.add('useDiagramStore.setState');
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  if (namesDelete && !importsDeleteAction) found.add('deleteElements (not the diagram action)');

  return [...found].map((name) => `${file}: ${name}`);
};

const sourceFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  if (entry.isDirectory()) return sourceFiles(full);
  return /\.(ts|tsx)$/.test(entry.name) ? [full.split(path.sep).join('/')] : [];
});

describe('only the diagram actions write nodes and wires (WR7)', () => {
  it('finds writes in code (otherwise this test proves nothing)', () => {
    const code = `
      const { setNodes, deleteElements } = useReactFlow();
      reactFlow.updateNodeData('a', {});
      reactFlow.deleteElements({ edges: [] });
      useDiagramStore.setState({ nodes: [] });
      useDiagramStore.getState().applyEdgesChange(changes);
    `;
    expect(violations('src/x.tsx', code).sort()).toEqual([
      'src/x.tsx: .deleteElements',
      'src/x.tsx: applyEdgesChange',
      'src/x.tsx: deleteElements (not the diagram action)',
      'src/x.tsx: setNodes',
      'src/x.tsx: updateNodeData',
      'src/x.tsx: useDiagramStore.setState',
    ]);
  });

  it('ignores comments, strings and the delete action', () => {
    const code = `
      import { deleteElements } from '../diagram/diagramActions';
      // setEdges(getEdges())
      const text = 'setNodes';
      deleteElements({ edgeIds: ['a'] });
    `;
    expect(violations('src/x.ts', code)).toEqual([]);
  });

  it('finds none in the sources', () => {
    const files = sourceFiles('src');
    expect(files).toEqual(expect.arrayContaining([...WRITERS, CANVAS]));
    expect(files
      .filter((file) => !WRITERS.includes(file))
      .flatMap((file) => violations(file, fs.readFileSync(file, 'utf8')))).toEqual([]);
  });
});
