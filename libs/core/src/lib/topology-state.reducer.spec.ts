import type { TopologyEdge, TopologyNode } from '@telecom-ui-studio/shared-types';
import { describe, expect, it } from 'vitest';

import { topologyReducer } from './topology-state.reducer';
import { INITIAL_TOPOLOGY_STATE } from './topology-state.model';

const NODE_A: TopologyNode = {
    id: 'node-a',
    label: 'Core Router A',
    type: 'router',
    position: { x: 10, y: 20 },
};

const EDGE_1: TopologyEdge = {
    id: 'edge-1',
    sourceNodeId: 'node-a',
    sourcePortId: 'port-1',
    targetNodeId: 'node-b',
    targetPortId: 'port-2',
    label: '10G Uplink',
    state: { type: 'active', lastVerified: new Date('2026-01-01T00:00:00Z') },
};

describe('topologyReducer', () => {
    it('indexes nodes and edges on LOAD_TOPOLOGY', () => {
        const next = topologyReducer(INITIAL_TOPOLOGY_STATE, {
            type: 'LOAD_TOPOLOGY',
            nodes: [NODE_A],
            edges: [EDGE_1],
        });

        expect(next.nodesById['node-a']).toEqual(NODE_A);
        expect(next.edgesById['edge-1']).toEqual(EDGE_1);
    });

    it('returns the same state reference when selecting an unknown or already-selected node', () => {
        const loaded = topologyReducer(INITIAL_TOPOLOGY_STATE, {
            type: 'LOAD_TOPOLOGY',
            nodes: [NODE_A],
            edges: [],
        });

        const unknown = topologyReducer(loaded, {
            type: 'SELECT_NODE',
            nodeId: 'missing',
        });
        expect(unknown).toBe(loaded);

        const selected = topologyReducer(loaded, {
            type: 'SELECT_NODE',
            nodeId: 'node-a',
        });
        const duplicate = topologyReducer(selected, {
            type: 'SELECT_NODE',
            nodeId: 'node-a',
        });
        expect(duplicate).toBe(selected);
    });

    it('updates node position immutably while preserving edgesById reference', () => {
        const loaded = topologyReducer(INITIAL_TOPOLOGY_STATE, {
            type: 'LOAD_TOPOLOGY',
            nodes: [NODE_A],
            edges: [EDGE_1],
        });

        const moved = topologyReducer(loaded, {
            type: 'UPDATE_NODE_POSITION',
            nodeId: 'node-a',
            position: { x: 100, y: 200 },
        });

        expect(moved.nodesById['node-a']?.position).toEqual({ x: 100, y: 200 });
        expect(moved.edgesById).toBe(loaded.edgesById);
    });

    it('updates edge LinkState immutably while preserving nodesById reference', () => {
        const loaded = topologyReducer(INITIAL_TOPOLOGY_STATE, {
            type: 'LOAD_TOPOLOGY',
            nodes: [NODE_A],
            edges: [EDGE_1],
        });

        const degraded = topologyReducer(loaded, {
            type: 'UPDATE_LINK_STATE',
            edgeId: 'edge-1',
            state: { type: 'degraded', reason: 'High packet loss', latencyMs: 140 },
        });

        expect(degraded.edgesById['edge-1']?.state.type).toBe('degraded');
        expect(degraded.nodesById).toBe(loaded.nodesById);
    });
});