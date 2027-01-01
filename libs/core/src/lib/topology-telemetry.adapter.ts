import { inject, Injectable, OnDestroy } from '@angular/core';
import type { LinkState } from '@telecom-ui-studio/shared-types';
import { Observable, Subject, takeUntil } from 'rxjs';

import { TopologyStateService } from './topology-state.service';

export interface LinkTelemetryPatch {
    readonly edgeId: string;
    readonly state: LinkState;
}

@Injectable({
    providedIn: 'root',
})
export class TopologyTelemetryAdapter implements OnDestroy {
    private readonly topologyState = inject(TopologyStateService);
    private readonly destroy$ = new Subject<void>();

    /**
     * Connects an external telemetry patch stream to the normalized store.
     * Keeps transport details (WebSocket/SSE/polling) out of TopologyStateService.
     */
    connect(patches$: Observable<LinkTelemetryPatch>): void {
        patches$
            .pipe(takeUntil(this.destroy$))
            .subscribe((patch) => {
                this.topologyState.dispatch({
                    type: 'UPDATE_LINK_STATE',
                    edgeId: patch.edgeId,
                    state: patch.state,
                });
            });
    }

    disconnect(): void {
        this.destroy$.next();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}