import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";
import type { LinkState } from '@telecom-ui-studio/shared-types';
type LinkStateOption = LinkState['type'];
const ALL_LINK_STATES: ReadonlyArray<LinkStateOption> = [
    'active',
    'degraded',
    'offline',
];

@Component({
    selector: 'lib-filter-bar',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './filter-bar.component.html',
    styleUrl: 'filter-bar.component.scss'
})

export class FilterBarComponent {
    readonly searchQuery = input<string>('');
    readonly availableNodeTypes = input<ReadonlyArray<string>>([]);
    readonly selectedNodeTypes = input<ReadonlyArray<string>>([]);
    readonly selectedLinkStates = input<ReadonlyArray<LinkStateOption>>(
        ALL_LINK_STATES
    )

    readonly searchChanged = output<string>();
    readonly nodeTypesChanged = output<ReadonlyArray<string>>();
    readonly linkstateChanged = output<ReadonlyArray<string>>();
    readonly resetRequested = output<void>();

    readonly linkStateOptions = ALL_LINK_STATES;


    onSearchChanged(searchQuery: string): void {
        this.searchChanged.emit(searchQuery);
    }

    onToggleNodeType(nodeType: string): void {
        const current = this.selectedNodeTypes();
        const next = current.includes(nodeType) ?
            current.filter((item) => item !== nodeType) : [...current, nodeType]
        this.nodeTypesChanged.emit(next)
    }

    onToggleLinkState(state: LinkStateOption): void {
        const current = this.selectedLinkStates();
        const next = current.includes(state) ?
            current.filter((item) => item !== state) : [...current, state]
        this.linkstateChanged.emit(next)
    }

    onReset(): void {
        this.resetRequested.emit();
    }
}