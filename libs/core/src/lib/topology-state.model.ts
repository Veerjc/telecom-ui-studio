import { LinkState, TopologyEdge, TopologyNode } from "@telecom-ui-studio/shared-types";

export type LinkStateFilter = LinkState['type']

export interface TopologyFilters {
    readonly searchQuery: string;
    readonly nodeTypes: ReadonlyArray<string>
    readonly linkStates: ReadonlyArray<LinkStateFilter>
}

export interface TopologyState {
    readonly nodesById: Readonly<Record<string, TopologyNode>>;
    readonly edgesById: Readonly<Record<string, TopologyEdge>>;
    readonly selectedNodeId: string | null;
    readonly filters: TopologyFilters;
}

export const INITIAL_TOPOLOGY_FILTERS: TopologyFilters = {
    searchQuery: '',
    nodeTypes: [],
    linkStates: ['active', 'degraded', 'offline']
}

export const INITIAL_TOPOLOGY_STATE: TopologyState = {
    nodesById: {},
    edgesById: {},
    selectedNodeId: null,
    filters: INITIAL_TOPOLOGY_FILTERS,
}