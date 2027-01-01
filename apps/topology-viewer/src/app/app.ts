import { Component, inject, OnInit } from '@angular/core';
import { TopologyStateService } from '@telecom-ui-studio/core'
import type { TopologyEdge, TopologyNode } from '@telecom-ui-studio/shared-types';
import { ShellComponent } from '@telecom-ui-studio/shell';

@Component({
  imports: [ShellComponent],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class AppComponent implements OnInit {
  private readonly topologyStateService = inject(TopologyStateService);

  ngOnInit(): void {
    const nodes: ReadonlyArray<TopologyNode> = [
      { id: 'r1', label: 'Core Router 1', type: 'router', position: { x: 100, y: 120 } },
      { id: 's1', label: 'Edge Switch 1', type: 'switch', position: { x: 320, y: 120 } },
    ];
    const edges: ReadonlyArray<TopologyEdge> = [
      {
        id: 'e1',
        sourceNodeId: 'r1',
        sourcePortId: 'p1',
        targetNodeId: 's1',
        targetPortId: 'p2',
        label: '100G Fiber',
        state: { type: 'active', lastVerified: new Date() },
      },
    ];

    this.topologyStateService.dispatch({
      type: 'LOAD_TOPOLOGY',
      nodes,
      edges,
    });
  }
}
