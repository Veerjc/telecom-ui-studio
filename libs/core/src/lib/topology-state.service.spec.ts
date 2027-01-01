import type { TopologyNode } from '@telecom-ui-studio/shared-types';
import { describe, expect, it } from 'vitest';

import { TopologyStateService } from './topology-state.service';

const NODE_A: TopologyNode = {
  id: 'node-a',
  label: 'Core Router A',
  type: 'router',
  position: { x: 0, y: 0 },
};

describe('TopologyStateService', () => {
  it('emits selectedNode$ only when selection or selected node changes', () => {
    const service = new TopologyStateService();
    const emittedIds: Array<string | null> = [];

    const sub = service.selectedNode$.subscribe((node) => {
      emittedIds.push(node ? node.id : null);
    });

    service.dispatch({ type: 'LOAD_TOPOLOGY', nodes: [NODE_A], edges: [] });
    service.dispatch({ type: 'SELECT_NODE', nodeId: 'node-a' });
    service.dispatch({ type: 'SET_FILTER', filters: { searchQuery: 'core' } });

    expect(emittedIds).toEqual([null, 'node-a']);
    sub.unsubscribe();
  });
});