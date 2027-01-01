import { LinkState, TopologyEdge, TopologyNode } from "@telecom-ui-studio/shared-types";

import { TopologyFilters } from "./topology-state.model";

export interface LoadTopologyAction {
    readonly type: 'LOAD_TOPOLOGY';
    readonly nodes: ReadonlyArray<TopologyNode>;
    readonly edges: ReadonlyArray<TopologyEdge>;
}

export interface SelectNodeAction {
    readonly type: 'SELECT_NODE';
    readonly nodeId: string | null;
}

export interface UpdateNodePositionAction {
    readonly type: 'UPDATE_NODE_POSITION';
    readonly nodeId: string;
    readonly position: {
        readonly x: number; readonly y: number
    };
}

export interface UpdateLinkStateAction {
    readonly type: 'UPDATE_LINK_STATE';
    readonly edgeId: string;
    readonly state: LinkState;
}

export interface SetFilterAction {
    readonly type: 'SET_FILTER';
    readonly filters: Partial<TopologyFilters>
}

export type TopologyAction =
    | LoadTopologyAction
    | SelectNodeAction
    | UpdateNodePositionAction
    | UpdateLinkStateAction
    | SetFilterAction;