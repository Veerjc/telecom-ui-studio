import { AsyncPipe, isPlatformBrowser } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, PLATFORM_ID, signal, viewChild } from "@angular/core";
import { takeUntilDestroyed, toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { TopologyStateService } from '@telecom-ui-studio/core';
import { LinkState, TopologyEdge, TopologyNode } from "@telecom-ui-studio/shared-types";
import {
    FilterBarComponent,
    InspectorPanelComponent,
    TooltipComponent,
} from '@telecom-ui-studio/ui';
import { BehaviorSubject, combineLatest, debounceTime, distinctUntilChanged, map } from "rxjs";

import { areUrlStatesEqual, parseTopologyUrlState, toFilters, TopologyUrlState, TopologyViewport, toQueryParams } from "../url-sync/topology-url-sync.util";


@Component({
    selector: 'lib-topology-viewer',
    imports: [AsyncPipe, FilterBarComponent, InspectorPanelComponent, TooltipComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./topology-viewer.component.html",
    styleUrls: ['./topology-viewer.component.scss']
})

export class TopologyViewerComponent implements OnInit {
    private readonly topologyState = inject(TopologyStateService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly destroyRef = inject(DestroyRef);
    private readonly tooltip = viewChild(TooltipComponent);
    private readonly viewportSubject = new BehaviorSubject<TopologyViewport>({
        zoom: 1,
        panX: 0,
        panY: 0
    })


    readonly nodes = toSignal(this.topologyState.nodes$, { initialValue: [] });
    readonly edges = toSignal(this.topologyState.edges$, { initialValue: [] });
    readonly selectedNode = toSignal(this.topologyState.selectedNode$, { initialValue: null });
    readonly filters$ = this.topologyState.filters$;
    readonly filters = toSignal(this.filters$);

    // Ephemeral hover metadata kept local (never dispatched to TopologyStateService)
    readonly hoveredTitle = signal<string>('');
    readonly hoveredSubtitle = signal<string>('');
    readonly hoveredLinkState = signal<LinkState['type'] | null>(null);

    readonly availableNodeTypes = computed<ReadonlyArray<string>>(() => {
        const types = new Set(this.nodes().map((node) => node.type))
        return Array.from(types).sort();
    })

    readonly filteredNodes = computed<ReadonlyArray<TopologyNode>>(() => {
        const currentFilters = this.filters();
        const query = currentFilters?.searchQuery.trim().toLowerCase() ?? '';
        const allowedTypes = currentFilters?.nodeTypes ?? [];

        return this.nodes().filter((node) => {
            const matchesQuery = query === '' || node.label.toLowerCase().includes(query);
            const matchesType = allowedTypes.length === 0 || allowedTypes.includes(node.type);
            return matchesQuery && matchesType;
        })
    })

    readonly connectedEdges = computed<ReadonlyArray<TopologyEdge>>(() => {
        const current = this.selectedNode();
        if (!current) {
            return [];
        }
        return this.edges().filter((edge) => {
            return edge.sourceNodeId === current.id || edge.targetNodeId === current.id
        });
    })

    ngOnInit(): void {
        this.route.queryParams.pipe(
            map(parseTopologyUrlState),
            distinctUntilChanged(areUrlStatesEqual),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe((urlState) => {
            this.viewportSubject.next({
                zoom: urlState.zoom,
                panX: urlState.panX,
                panY: urlState.panY
            })

            const snapshot = this.topologyState.getSnapshot();
            if (snapshot.selectedNodeId !== urlState.nodeId) {
                this.topologyState.dispatch({
                    type: 'SELECT_NODE',
                    nodeId: urlState.nodeId,
                });
            }

            const nextFilters = toFilters(urlState);
            if (
                JSON.stringify(snapshot.filters) !== JSON.stringify(nextFilters)
            ) {
                this.topologyState.dispatch({
                    type: 'SET_FILTER',
                    filters: nextFilters,
                });
            }
        });

        // 2. Store + Viewport -> URL (browser-only, debounced replaceUrl)
        if (isPlatformBrowser(this.platformId)) {
            combineLatest([
                this.viewportSubject.asObservable(),
                this.topologyState.selectedNodeId$,
                this.topologyState.filters$,
            ])
                .pipe(
                    map(
                        ([viewport, nodeId, filters]): TopologyUrlState => ({
                            zoom: viewport.zoom,
                            panX: viewport.panX,
                            panY: viewport.panY,
                            nodeId,
                            searchQuery: filters.searchQuery,
                            nodeTypes: filters.nodeTypes,
                            linkStates: filters.linkStates,
                        })
                    ),
                    debounceTime(150),
                    distinctUntilChanged(areUrlStatesEqual),
                    takeUntilDestroyed(this.destroyRef)
                )
                .subscribe((urlState) => {
                    const currentFromUrl = parseTopologyUrlState(
                        this.route.snapshot.queryParams
                    );
                    if (areUrlStatesEqual(currentFromUrl, urlState)) {
                        return;
                    }

                    void this.router.navigate([], {
                        relativeTo: this.route,
                        queryParams: toQueryParams(urlState),
                        queryParamsHandling: 'merge',
                        replaceUrl: true,
                    });
                });
        }

    }

    onSearchChanged(searchQuery: string): void {
        this.topologyState.dispatch({
            type: 'SET_FILTER',
            filters: { searchQuery }
        })
    }

    onNodeTypesChanged(nodeTypes: ReadonlyArray<string>): void {
        this.topologyState.dispatch({
            type: 'SET_FILTER',
            filters: { nodeTypes }
        })
    }

    onLinkStatesChanged(linkStates: ReadonlyArray<string>): void {
        this.topologyState.dispatch({
            type: 'SET_FILTER',
            filters: {
                linkStates: linkStates as ReadonlyArray<LinkState['type']>
            }
        })
    }

    onResetFilters(): void {
        this.topologyState.dispatch({
            type: 'SET_FILTER',
            filters: {
                searchQuery: '',
                nodeTypes: [],
                linkStates: ['active', 'degraded', 'offline']
            }
        })
    }

    onSelectNode(nodeId: string): void {
        this.topologyState.dispatch({
            type: 'SELECT_NODE',
            nodeId
        })
    }

    onCloseInspector(): void {
        this.topologyState.dispatch({
            type: 'SELECT_NODE',
            nodeId: null
        })
    }

    onNodeMouseEnter(event: MouseEvent, node: TopologyNode): void {
        this.hoveredTitle.set(node.label);
        this.hoveredSubtitle.set(`Type:${node.type}`)
        this.hoveredLinkState.set(null);
        this.tooltip()?.showAt(event.clientX, event.clientY)
    }

    onNodeMouseLeave(): void {
        this.tooltip()?.hide();
    }

}