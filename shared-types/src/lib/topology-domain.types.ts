export type LinkState =
  | {
    readonly type: 'active'; readonly lastVerified: Date
  } | {
    readonly type: 'degraded'; readonly reason: string; readonly latencyMs: number
  } | {
    readonly type: 'offline'; readonly since: Date
  };


export type PortDirection = 'in' | 'out' | 'bidirectional';

export interface Port {
  readonly id: string;
  readonly nodeReference: string;
  readonly direction: PortDirection;
}

export interface TopologyNode<TMetadata = Record<string, unknown>> {
  readonly id: string;
  readonly label: string;
  readonly type: string;
  readonly position: { readonly x: number; readonly y: number };
  readonly metadata?: TMetadata;
}

export interface TopologyEdge {
  readonly id: string;
  readonly sourceNodeId: string;
  readonly sourcePortId: string;
  readonly targetNodeId: string;
  readonly targetPortId: string;
  readonly label: string;
  readonly state: LinkState;
  readonly bandwidthGbps?: number;
}

export interface TooltipCoordinates {
  readonly x: number;
  readonly y: number;
}
