import type { Edge, Node } from '@xyflow/react';

import type { ComponentDataType, PhysLengthType } from '../types';

// Physical sections of an LED strip (data.physLengths). All functions leave their inputs untouched and return the
// input value itself (or null) when there is nothing to change.

const sectionsOf = (physLengths: readonly PhysLengthType[] | undefined): readonly PhysLengthType[] => (
  physLengths || [{startIndex: 0, length: undefined}]
);

/** New length of one section. */
export const setSectionLength = (
  physLengths: readonly PhysLengthType[] | undefined,
  sectionIndex: number,
  length: number,
): PhysLengthType[] => sectionsOf(physLengths).map((section, index) => (
  index === sectionIndex ? {...section, length} : section
));

/**
 * Sections after wires were connected to the given pins: a pin in the middle of a strip starts a new section, the
 * length of the section before is divided between the two (first half rounded to physLengthStep).
 * Returns null if no pin starts a new section.
 */
export const splitSectionsAtHandles = (
  data: ComponentDataType,
  handleIds: readonly string[],
): PhysLengthType[] | null => {
  let sections = sectionsOf(data.physLengths);
  let changed = false;

  for(const handleId of handleIds) {
    const repeatIndex = data.repeatedHandleArray?.find((handle) => handle.hid === handleId)?.repeatIndex;
    if(repeatIndex === undefined || sections.some((section) => section.startIndex === repeatIndex)) continue;

    const previousStartIndex = Math.max(
      ...sections.filter((section) => section.startIndex < repeatIndex).map((section) => section.startIndex),
    );
    const previousPosition = sections.findIndex((section) => section.startIndex === previousStartIndex);
    if(previousPosition < 0) continue;

    const previous = sections[previousPosition];
    let firstLength: number | undefined;
    let secondLength: number | undefined;
    if(previous.length !== undefined) {
      firstLength = Math.round(previous.length / 2 * 100) / 100;
      const step = data.physLengthStep;
      if(step) firstLength = Math.round(Math.round(firstLength / step) * step * 100) / 100;
      secondLength = previous.length - firstLength;
    }

    sections = [
      ...sections.slice(0, previousPosition),
      {...previous, length: firstLength},
      {startIndex: repeatIndex, length: secondLength},
      ...sections.slice(previousPosition + 1),
    ];
    changed = true;
  }

  return changed ? [...sections] : null;
};

/** Nodes with the sections split at the given pins (both ends of one wire can be on the same strip). */
export const splitStripsAtPins = (
  nodes: Node[],
  pins: readonly {nodeId: string; handleId: string}[],
): Node[] => {
  let changed = false;
  const result = nodes.map((node) => {
    const handleIds = pins.filter((pin) => pin.nodeId === node.id).map((pin) => pin.handleId);
    if(handleIds.length === 0) return node;
    const physLengths = splitSectionsAtHandles(node.data as ComponentDataType, handleIds);
    if(!physLengths) return node;
    changed = true;
    return {...node, data: {...node.data, physLengths}};
  });

  return changed ? result : nodes;
};

// A section whose start pins have no wire left is joined with the section before it.
const joinUnconnectedSections = (node: Node, remainingEdges: readonly Edge[]): Node => {
  const data = node.data as ComponentDataType;
  let sections = sectionsOf(data.physLengths);
  const lastStartIndex = Math.max(0, ...sections.map((section) => section.startIndex));
  let changed = false;

  for(let startIndex = 1; startIndex <= lastStartIndex; startIndex++) {
    const position = sections.findIndex((section) => section.startIndex === startIndex);
    if(position <= 0) continue;

    const connected = (data.repeatedHandleArray || [])
      .filter((handle) => handle.repeatIndex === startIndex)
      .some((handle) => remainingEdges.some((edge) => (
        (edge.source === node.id && edge.sourceHandle === handle.hid) ||
        (edge.target === node.id && edge.targetHandle === handle.hid)
      )));
    if(connected) continue;

    const previous = sections[position - 1];
    const joined = previous.length === undefined
      ? previous
      : {...previous, length: previous.length + (sections[position].length || 0)};
    sections = [...sections.slice(0, position - 1), joined, ...sections.slice(position + 1)];
    changed = true;
  }

  return changed ? {...node, data: {...node.data, physLengths: sections}} : node;
};

/** Nodes with the strip sections joined that lost their wire by deleting `deletedEdges`. */
export const joinSectionsAfterWireDelete = (
  nodes: Node[],
  edges: readonly Edge[],
  deletedEdges: readonly Edge[],
): Node[] => {
  const deletedIds = new Set(deletedEdges.map((edge) => edge.id));
  const remainingEdges = edges.filter((edge) => !deletedIds.has(edge.id));
  let changed = false;
  const result = nodes.map((node) => {
    const next = joinUnconnectedSections(node, remainingEdges);
    if(next !== node) changed = true;
    return next;
  });

  return changed ? result : nodes;
};
