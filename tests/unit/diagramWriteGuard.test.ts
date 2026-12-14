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
  'emitNodeChanges',
  'emitEdgeChanges',
  'triggerNodeChanges',
  'triggerEdgeChanges',
]);

// Writing to these stores directly (the React Flow ones come from useReactFlowStoreApi).
const STORES = /(^|\.)(useDiagramStore|nodesStore|edgesStore)$/;

// Only the canvas receives the changes React Flow makes itself (dragging, selecting, measuring).
const CHANGE_HANDLERS = new Set(['applyNodesChange', 'applyEdgesChange']);
const CANVAS = 'src/App.tsx';

const violations = (file: string, source: string) => {
  const found = new Set<string>();
  let importsDeleteAction = false;
  let namesDelete = false;

  const visit = (node: ts.Node) => {
    // `useDiagramStore as x`, `const { setState } = useDiagramStore`, `{ deleteElements: x }` would hide a write.
    if (ts.isImportSpecifier(node) && node.propertyName?.getText() === 'useDiagramStore') found.add('alias of useDiagramStore');
    if (ts.isVariableDeclaration(node) && node.initializer?.getText() === 'useDiagramStore') found.add('alias of useDiagramStore');
    if (ts.isBindingElement(node) && node.propertyName?.getText() === 'deleteElements') found.add('alias of deleteElements');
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
      const target = node.expression.getText();
      if (node.name.text === 'setState' && STORES.test(target)) found.add(`${target}.setState`);
    }
    ts.forEachChild(node, visit);
  };

  // A .ts file must not be read as TSX: `<T>() =>` would start a JSX element and hide the rest of the file.
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  if ((tree as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length > 0) found.add('not parsed');
  visit(tree);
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

  it('sees behind generic arrows, other stores and aliases', () => {
    const code = `
      export const make = <T>() => 1;
      import { useDiagramStore as diagram } from './diagramStore';
      const { setState } = useDiagramStore;
      const { deleteElements: remove } = useReactFlow();
      nodesStore.setState({});
    `;
    expect(violations('src/x.ts', code).sort()).toEqual([
      'src/x.ts: alias of deleteElements',
      'src/x.ts: alias of useDiagramStore',
      'src/x.ts: deleteElements (not the diagram action)',
      'src/x.ts: nodesStore.setState',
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
  }, 60_000); // parses every source file; slow on a busy machine
});
