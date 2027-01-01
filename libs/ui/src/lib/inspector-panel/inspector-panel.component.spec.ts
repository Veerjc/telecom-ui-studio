import { TestBed } from '@angular/core/testing';
import type { TopologyEdge, TopologyNode } from '@telecom-ui-studio/shared-types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { InspectorPanelComponent } from './inspector-panel.component';

const MOCK_NODE: TopologyNode = {
    id: 'r1',
    label: 'Core Router 1',
    type: 'router',
    position: { x: 10, y: 20 },
};

const MOCK_EDGE: TopologyEdge = {
    id: 'e1',
    sourceNodeId: 'r1',
    sourcePortId: 'p1',
    targetNodeId: 's1',
    targetPortId: 'p2',
    label: '10G Uplink',
    state: { type: 'active', lastVerified: new Date('2026-01-01T00:00:00Z') },
};

describe('InspectorPanelComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [InspectorPanelComponent],
        }).compileComponents();
    });

    it('renders nothing when node is null and renders details when provided', () => {
        const fixture = TestBed.createComponent(InspectorPanelComponent);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.inspector-panel')).toBeNull();

        fixture.componentRef.setInput('node', MOCK_NODE);
        fixture.componentRef.setInput('connectedEdges', [MOCK_EDGE]);
        fixture.detectChanges();

        const text: string = fixture.nativeElement.textContent ?? '';
        expect(text).toContain('Core Router 1');
        expect(text).toContain('10G Uplink');
    });

    it('emits closed and edgeSelected events', () => {
        const fixture = TestBed.createComponent(InspectorPanelComponent);
        const closedSpy = vi.fn();
        const edgeSpy = vi.fn();

        fixture.componentInstance.closed.subscribe(closedSpy);
        fixture.componentInstance.edgeSelected.subscribe(edgeSpy);
        fixture.componentRef.setInput('node', MOCK_NODE);
        fixture.componentRef.setInput('connectedEdges', [MOCK_EDGE]);
        fixture.detectChanges();

        fixture.nativeElement.querySelector('.inspector-close')?.click();
        fixture.nativeElement.querySelector('.edge-item')?.click();

        expect(closedSpy).toHaveBeenCalledTimes(1);
        expect(edgeSpy).toHaveBeenCalledWith('e1');
    });
});