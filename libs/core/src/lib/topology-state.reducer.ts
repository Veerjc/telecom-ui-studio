import { TopologyEdge, TopologyNode } from "@telecom-ui-studio/shared-types";

import { TopologyAction } from "./topology-state.actions";
import { TopologyState } from "./topology-state.model";

function indexById<T extends { readonly id: string }>(items: ReadonlyArray<T>): Readonly<Record<string, T>> {
    const result: Record<string, T> = {};
    for (const item of items) {
        result[item.id] = item;
    }
    return result;
}


function assertNever(value: never): never {
    throw new Error(`Unhandled topology action: ${JSON.stringify(value)}`);
}

export function topologyReducer(
    state: TopologyState,
    action: TopologyAction
): TopologyState {
    switch (action.type) {
        case 'LOAD_TOPOLOGY': {
            const nodesById = indexById<TopologyNode>(action.nodes);
            const edgesById = indexById<TopologyEdge>(action.edges);
            const selectedNodeId = state.selectedNodeId && nodesById[state.selectedNodeId] ? state.selectedNodeId : null;

            return {
                ...state,
                nodesById,
                edgesById,
                selectedNodeId
            }
        }

        case 'SELECT_NODE': {
            if (state.selectedNodeId === action.nodeId) {
                return state;
            }
            if (action.nodeId !== null && !state.nodesById[action.nodeId]) {
                return state;
            }
            return {
                ...state,
                selectedNodeId: action.nodeId
            }
        }

        case 'UPDATE_NODE_POSITION': {
            const existing = state.nodesById[action.nodeId];
            if (!existing) {
                return state;
            }
            return {
                ...state,
                nodesById: {
                    ...state.nodesById,
                    [action.nodeId]: {
                        ...existing,
                        position: action.position
                    }
                }
            }
        }

        case 'UPDATE_LINK_STATE': {
            const existing = state.edgesById[action.edgeId]
            if (!existing) {
                return state;
            }
            return {
                ...state,
                edgesById: {
                    ...state.edgesById,
                    [action.edgeId]: {
                        ...existing,
                        state: action.state
                    }
                }
            }
        }

        case 'SET_FILTER': {
            return {
                ...state,
                filters: {
                    ...state.filters,
                    ...action.filters
                }
            }
        }

        default:
            return assertNever(action);
    }
}