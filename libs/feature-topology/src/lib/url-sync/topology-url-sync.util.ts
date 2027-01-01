import { Params } from "@angular/router";
import { TopologyFilters } from "@telecom-ui-studio/core";
import { LinkState } from "@telecom-ui-studio/shared-types";

export interface TopologyViewport {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
}

export interface TopologyUrlState {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
  readonly nodeId: string | null;
  readonly searchQuery: string;
  readonly nodeTypes: ReadonlyArray<string>;
  readonly linkStates: ReadonlyArray<LinkState['type']>;
}

const DEFAULT_LINK_STATES: ReadonlyArray<LinkState['type']> = [
  'active',
  'degraded',
  'offline',
]

function parseNumber(raw: unknown, fallback: number): number {
  const parsed = typeof raw === 'string' ? Number(raw) : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseCsv(raw: unknown): ReadonlyArray<string> {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return [];
  }
  return raw.split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}


function sameStringSet(a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean {
  if (a.length !== b.length) {
    return false;
  }

  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, idex) => value === sortedB[idex])
}

export function parseTopologyUrlState(params: Params): TopologyUrlState {
  const rawStates = parseCsv(params['states']).filter(
    (s): s is LinkState['type'] => s === 'active' || s === 'degraded' || s === 'offline')

  return {
    zoom: parseNumber(params['zoom'], 1),
    panX: parseNumber(params['panX'], 0),
    panY: parseNumber(params['panY'], 0),
    nodeId:
      typeof params['nodeId'] === 'string' && params['nodeId'] !== ''
        ? params['nodeId']
        : null,
    searchQuery: typeof params['q'] === 'string' ? params['q'] : '',
    nodeTypes: parseCsv(params['types']),
    linkStates: rawStates.length > 0 ? rawStates : DEFAULT_LINK_STATES,
  };
}

export function toQueryParams(state: TopologyUrlState): Params {
  return {
    zoom: state.zoom !== 1 ? String(state.zoom) : null,
    panX: state.panX !== 0 ? String(state.panX) : null,
    panY: state.panY !== 0 ? String(state.panY) : null,
    nodeId: state.nodeId,
    q: state.searchQuery !== '' ? state.searchQuery : null,
    types: state.nodeTypes.length > 0 ? state.nodeTypes.join(',') : null,
    states: !sameStringSet(state.linkStates, DEFAULT_LINK_STATES)
      ? state.linkStates.join(',')
      : null,
  };
}
export function areUrlStatesEqual(
  a: TopologyUrlState,
  b: TopologyUrlState
): boolean {
  return (
    a.zoom === b.zoom &&
    a.panX === b.panX &&
    a.panY === b.panY &&
    a.nodeId === b.nodeId &&
    a.searchQuery === b.searchQuery &&
    sameStringSet(a.nodeTypes, b.nodeTypes) &&
    sameStringSet(a.linkStates, b.linkStates)
  );
}
export function toFilters(urlState: TopologyUrlState): TopologyFilters {
  return {
    searchQuery: urlState.searchQuery,
    nodeTypes: urlState.nodeTypes,
    linkStates: urlState.linkStates,
  };
}