import { useEdgesStore, useNodesStore } from '@xyflow/react';

// Number of selected elements in a list, counting stops at two.
const selectedUpToTwo = (elements: Array<{ selected?: boolean }>) => {
  let selected = 0;
  for (const element of elements) {
    if (element.selected && ++selected > 1) return 2;
  }
  return selected;
};

// True when more than one node or wire is selected. Every node and wire subscribes to this, so the selectors
// stop at the second selected element instead of filtering all nodes and edges.
export const useMultipleElementsSelected = () => {
  const selectedNodes = useNodesStore((state) => selectedUpToTwo(state.nodes));
  const selectedEdges = useEdgesStore((state) => selectedUpToTwo(state.edges));
  return selectedNodes + selectedEdges > 1;
};
