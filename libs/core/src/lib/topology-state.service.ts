import { Injectable } from "@angular/core";
import { TopologyEdge, TopologyNode } from '@telecom-ui-studio/shared-types';
import { BehaviorSubject, distinctUntilChanged, map, Observable, shareReplay } from "rxjs";

import { topologyReducer } from "./topology-state.reducer";
import { TopologyAction } from "./topology-state.actions";
import { INITIAL_TOPOLOGY_STATE, TopologyFilters, TopologyState } from "./topology-state.model";

@Injectable({
    providedIn: 'root'
})

export class TopologyStateService {
    private readonly stateSubject = new BehaviorSubject<TopologyState>(INITIAL_TOPOLOGY_STATE);

    readonly state$: Observable<TopologyState> = this.stateSubject
        .asObservable()
        .pipe(
            distinctUntilChanged(),
            shareReplay({
                bufferSize: 1, refCount: true
            })
        )

    readonly nodesById$: Observable<Readonly<Record<string, TopologyNode>>> =
        this.select((state) => state.nodesById);
    readonly edgesById$: Observable<Readonly<Record<string, TopologyEdge>>> =
        this.select((state) => state.edgesById);
    readonly selectedNodeId$: Observable<string | null> =
        this.select((state) => state.selectedNodeId);

    readonly filters$: Observable<TopologyFilters> =
        this.select((state) => state.filters);


    readonly selectedNode$: Observable<TopologyNode | null> = this.state$.pipe(
        map((state) => state.selectedNodeId ? state.nodesById[state.selectedNodeId] ?? null : null),
        distinctUntilChanged(),
        shareReplay({
            bufferSize: 1,
            refCount: true
        })
    )

    readonly nodes$: Observable<ReadonlyArray<TopologyNode>> = this.nodesById$.pipe(
        map(nodes => Object.values(nodes)),
        shareReplay({
            bufferSize: 1,
            refCount: true
        })
    )

    readonly edges$: Observable<ReadonlyArray<TopologyEdge>> = this.edgesById$.pipe(
        map(edges => Object.values(edges)),
        shareReplay({
            bufferSize: 1,
            refCount: true
        })
    )

    dispatch(action: TopologyAction): void {
        const current = this.stateSubject.getValue();
        const next = topologyReducer(current, action)
        if (current !== next) {
            this.stateSubject.next(next)
        }
    }

    getSnapshot(): TopologyState {
        return this.stateSubject.getValue();
    }

    private select<T>(selector: (state: TopologyState) => T): Observable<T> {
        return this.state$.pipe(
            map(selector),
            distinctUntilChanged(),
            shareReplay({ bufferSize: 1, refCount: true })
        );
    }

}