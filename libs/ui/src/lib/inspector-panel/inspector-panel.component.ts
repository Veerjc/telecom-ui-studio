import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";
import type { TopologyEdge, TopologyNode } from '@telecom-ui-studio/shared-types';

@Component({
    selector: 'lib-inspector-panel',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './inspector-panel.component.html',
    host: {
        '(keydown.escape)': 'onClose()',
    },
    styleUrls: ['./inspector-panel.component.scss']
})

export class InspectorPanelComponent {

    readonly node = input<TopologyNode | null>(null);
    readonly connectedEdges = input<ReadonlyArray<TopologyEdge>>([]);

    readonly closed = output<void>();
    readonly edgeSelected = output<string>()

    onClose(): void {
        this.closed.emit()
    }

    onSelectEdge(edgeId: string): void {
        this.edgeSelected.emit(edgeId);
    }

}