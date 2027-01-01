import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TopologyStateService } from '@telecom-ui-studio/core';
import type { TopologyNode } from '@telecom-ui-studio/shared-types';
import { beforeEach, describe, expect, it } from 'vitest';

import { TopologyViewerComponent } from './topology-viewer.component';

const NODES: ReadonlyArray<TopologyNode> = [
  { id: 'r1', label: 'Core Router 1', type: 'router', position: { x: 0, y: 0 } },
  { id: 's1', label: 'Edge Switch 1', type: 'switch', position: { x: 100, y: 0 } },
];

describe('TopologyViewerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopologyViewerComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders nodes from TopologyStateService and opens InspectorPanel on click', () => {
    const state = TestBed.inject(TopologyStateService);
    state.dispatch({ type: 'LOAD_TOPOLOGY', nodes: NODES, edges: [] });

    const fixture = TestBed.createComponent(TopologyViewerComponent);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('.node-card');
    expect(cards.length).toBe(2);

    (cards[0] as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(state.getSnapshot().selectedNodeId).toBe('r1');
    expect(
      fixture.nativeElement.querySelector('lib-inspector-panel')?.textContent
    ).toContain('Core Router 1');
  });
});

