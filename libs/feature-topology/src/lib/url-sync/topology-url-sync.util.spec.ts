import { describe, expect, it } from 'vitest';

import {
  areUrlStatesEqual,
  parseTopologyUrlState,
  toQueryParams,
} from './topology-url-sync.util';

describe('topology-url-sync.util', () => {
  it('parses query params with safe defaults', () => {
    const state = parseTopologyUrlState({});
    expect(state).toEqual({
      zoom: 1,
      panX: 0,
      panY: 0,
      nodeId: null,
      searchQuery: '',
      nodeTypes: [],
      linkStates: ['active', 'degraded', 'offline'],
    });
  });

  it('treats reordered nodeTypes/linkStates as equal to prevent feedback loops', () => {
    const a = parseTopologyUrlState({
      zoom: '1.5',
      nodeId: 'r1',
      types: 'router,switch',
      states: 'active,degraded',
    });
    const b = parseTopologyUrlState({
      zoom: '1.5',
      nodeId: 'r1',
      types: 'switch,router',
      states: 'degraded,active',
    });

    expect(areUrlStatesEqual(a, b)).toBe(true);
  });

  it('omits default values from serialized query params', () => {
    const defaults = parseTopologyUrlState({});
    expect(toQueryParams(defaults)).toEqual({
      zoom: null,
      panX: null,
      panY: null,
      nodeId: null,
      q: null,
      types: null,
      states: null,
    });
  });
});

