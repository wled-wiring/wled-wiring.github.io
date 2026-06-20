import type { EditorMode } from './editorModeFlags';
import {
  ADVANCED_HANDLE_PROPERTIES,
  FULL_ONLY_GEOMETRY_PROPERTIES,
  SIMPLE_HANDLE_PROPERTIES,
} from './editorModeVisibility';

export type EditorTabKey =
  | 'basics'
  | 'geometry'
  | 'handles'
  | 'fields'
  | 'connections'
  | 'simulation'
  | 'runtime';

export type ValidationNavigationTarget = {
  tab?: EditorTabKey;
  minimumMode: EditorMode;
  jsonOnly?: boolean;
  handleIndex?: number;
  fieldIndex?: number;
  fieldOptionIndex?: number;
  connectionIndex?: number;
  simulationElementIndex?: number;
  simulationPortIndex?: number;
  assetIndex?: number;
  openSimulationSchemaEditors?: boolean;
  path: string;
};

export const matchIndex = (path: string, regex: RegExp): number | undefined => {
  const m = path.match(regex);
  if (!m) return undefined;
  return Number(m[1]);
};

export const isFullOnlyGeometryPath = (path: string): boolean => {
  const afterComponentGeometry = path.replace(/^component\./, '');
  return FULL_ONLY_GEOMETRY_PROPERTIES.some(
    (prop) => afterComponentGeometry === prop || afterComponentGeometry.startsWith(`${prop}.`),
  );
};

const handleSubPath = (path: string): string => {
  const m = path.match(/^component\.handles\[\d+\]\.?(.*)/);
  return m ? m[1] : '';
};

export const minimumModeForHandlePath = (path: string): EditorMode => {
  const sub = handleSubPath(path);
  if (!sub) return 'simple';
  if (SIMPLE_HANDLE_PROPERTIES.some((p) => sub === p || sub.startsWith(`${p}.`))) return 'simple';
  if (ADVANCED_HANDLE_PROPERTIES.some((p) => sub === p || sub.startsWith(`${p}.`))) return 'advanced';
  return 'full';
};

export const resolveValidationNavigationTarget = (path: string): ValidationNavigationTarget => {
  if (path === 'schemaVersion' || path.startsWith('source.')) {
    return { path, minimumMode: 'json', jsonOnly: true };
  }

  if (
    path === 'component.id' ||
    path === 'component.version' ||
    path.startsWith('component.display.')
  ) {
    return { path, tab: 'basics', minimumMode: 'simple' };
  }

  if (path.startsWith('component.geometry.') || path.startsWith('component.physical.')) {
    return {
      path,
      tab: 'geometry',
      minimumMode: isFullOnlyGeometryPath(path) ? 'full' : 'simple',
    };
  }

  const assetIndex = matchIndex(path, /^assets\[(\d+)\]/);
  if (assetIndex !== undefined) {
    return { path, tab: 'geometry', minimumMode: 'simple', assetIndex };
  }

  const handleIndex = matchIndex(path, /^component\.handles\[(\d+)\]/);
  if (handleIndex !== undefined) {
    return {
      path,
      tab: 'handles',
      minimumMode: minimumModeForHandlePath(path),
      handleIndex,
    };
  }

  const fieldIndex = matchIndex(path, /^component\.fields\[(\d+)\]/);
  if (fieldIndex !== undefined) {
    return {
      path,
      tab: 'fields',
      minimumMode: 'advanced',
      fieldIndex,
      fieldOptionIndex: matchIndex(path, /\.options\[(\d+)\]/),
    };
  }

  const connectionIndex = matchIndex(path, /^component\.internalConnections\[(\d+)\]/);
  if (connectionIndex !== undefined) {
    return { path, tab: 'connections', minimumMode: 'full', connectionIndex };
  }

  const simulationElementIndex = matchIndex(path, /^component\.simulation\.elements\[(\d+)\]/);
  if (simulationElementIndex !== undefined) {
    return { path, tab: 'simulation', minimumMode: 'advanced', simulationElementIndex };
  }

  const simulationPortIndex = matchIndex(path, /^component\.simulation\.ports\[(\d+)\]/);
  if (simulationPortIndex !== undefined) {
    return { path, tab: 'simulation', minimumMode: 'advanced', simulationPortIndex };
  }

  if (
    path.startsWith('component.runtime.ledSimulationOptions') ||
    path.startsWith('component.runtime.analogLedSimulationInputs')
  ) {
    return { path, tab: 'simulation', minimumMode: 'advanced', openSimulationSchemaEditors: true };
  }

  if (path.startsWith('component.runtime.')) {
    return { path, tab: 'runtime', minimumMode: 'full' };
  }

  return { path, minimumMode: 'json', jsonOnly: true };
};

type PathSegment =
  | { type: 'property'; key: string }
  | { type: 'index'; index: number };

export const parseValidationPath = (path: string): PathSegment[] => {
  const segments: PathSegment[] = [];
  const regex = /(\w+)(?:\[(\d+)\])?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(path)) !== null) {
    segments.push({ type: 'property', key: match[1] });
    if (match[2] !== undefined) {
      segments.push({ type: 'index', index: Number(match[2]) });
    }
  }
  return segments;
};

const isWhitespace = (ch: string): boolean => ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t';

const skipWhitespace = (json: string, pos: number): number => {
  while (pos < json.length && isWhitespace(json[pos])) pos++;
  return pos;
};

const skipStringLiteral = (json: string, pos: number): number => {
  pos++;
  while (pos < json.length && json[pos] !== '"') {
    if (json[pos] === '\\') pos++;
    pos++;
  }
  return pos < json.length ? pos + 1 : pos;
};

const findPropertyKeyOffset = (json: string, startPos: number, endPos: number, key: string): number => {
  let pos = startPos;
  while (pos < endPos) {
    pos = skipWhitespace(json, pos);
    if (pos >= endPos) break;
    if (json[pos] === '"') {
      const keyStart = pos;
      pos = skipStringLiteral(json, pos);
      const actualKey = json.slice(keyStart + 1, pos - 1);
      pos = skipWhitespace(json, pos);
      if (pos < endPos && json[pos] === ':') {
        pos++;
        if (actualKey === key) {
          return keyStart;
        }
        pos = skipValue(json, pos);
      }
    } else {
      pos++;
    }
  }
  return -1;
};

const skipValue = (json: string, pos: number): number => {
  pos = skipWhitespace(json, pos);
  if (pos >= json.length) return pos;
  const ch = json[pos];
  if (ch === '"') return skipStringLiteral(json, pos);
  if (ch === '{') return skipObject(json, pos);
  if (ch === '[') return skipArray(json, pos);
  let end = pos;
  while (end < json.length && json[end] !== ',' && json[end] !== '}' && json[end] !== ']' && !isWhitespace(json[end])) end++;
  return end;
};

const skipObject = (json: string, pos: number): number => {
  pos++;
  let depth = 1;
  while (pos < json.length && depth > 0) {
    if (json[pos] === '"') {
      pos = skipStringLiteral(json, pos);
    } else {
      if (json[pos] === '{') depth++;
      if (json[pos] === '}') depth--;
      pos++;
    }
  }
  return pos;
};

const skipArray = (json: string, pos: number): number => {
  pos++;
  let depth = 1;
  while (pos < json.length && depth > 0) {
    if (json[pos] === '"') {
      pos = skipStringLiteral(json, pos);
    } else {
      if (json[pos] === '[') depth++;
      if (json[pos] === ']') depth--;
      pos++;
    }
  }
  return pos;
};

const findArrayElementOffset = (json: string, startPos: number, targetIndex: number): number => {
  let pos = skipWhitespace(json, startPos);
  if (pos >= json.length || json[pos] !== '[') return -1;
  pos++;
  let currentIndex = 0;
  while (pos < json.length) {
    pos = skipWhitespace(json, pos);
    if (pos >= json.length) break;
    if (json[pos] === ']') break;
    if (currentIndex === targetIndex) return pos;
    pos = skipValue(json, pos);
    pos = skipWhitespace(json, pos);
    if (pos < json.length && json[pos] === ',') pos++;
    currentIndex++;
  }
  return -1;
};

export const findJsonOffsetForValidationPath = (
  jsonText: string,
  path: string,
): { start: number; end: number } | undefined => {
  const segments = parseValidationPath(path);
  if (segments.length === 0) return undefined;

  const navigate = (pos: number, segIndex: number): { start: number; end: number } | undefined => {
    if (segIndex >= segments.length) return undefined;
    const segment = segments[segIndex];
    const isLast = segIndex === segments.length - 1;

    if (segment.type === 'property') {
      pos = skipWhitespace(jsonText, pos);
      if (pos >= jsonText.length || jsonText[pos] !== '{') return undefined;
      const objectStart = pos;
      const objectEnd = skipObject(jsonText, objectStart);
      const keyOffset = findPropertyKeyOffset(jsonText, objectStart, objectEnd, segment.key);
      if (keyOffset < 0) return undefined;
      const afterKey = keyOffset + segment.key.length + 2;
      const colonPos = skipWhitespace(jsonText, afterKey);
      if (colonPos >= jsonText.length || jsonText[colonPos] !== ':') return undefined;
      const valuePos = skipWhitespace(jsonText, colonPos + 1);

      if (isLast) {
        return { start: keyOffset, end: colonPos };
      }

      return navigate(valuePos, segIndex + 1);
    }

    if (segment.type === 'index') {
      const elementPos = findArrayElementOffset(jsonText, pos, segment.index);
      if (elementPos < 0) return undefined;

      if (isLast) {
        const endPos = skipValue(jsonText, elementPos);
        return { start: elementPos, end: endPos };
      }

      return navigate(elementPos, segIndex + 1);
    }

    return undefined;
  };

  return navigate(0, 0);
};

export const parentValidationPaths = (path: string): string[] => {
  const result: string[] = [];
  const segments = parseValidationPath(path);
  for (let i = segments.length - 1; i > 0; i--) {
    let reconstructed = '';
    for (let j = 0; j < i; j++) {
      const seg = segments[j];
      if (seg.type === 'property') {
        if (reconstructed) reconstructed += '.';
        reconstructed += seg.key;
      } else {
        reconstructed += `[${seg.index}]`;
      }
    }
    if (reconstructed) result.push(reconstructed);
  }
  return result;
};
