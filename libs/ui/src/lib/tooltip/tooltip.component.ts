import { ChangeDetectionStrategy, Component, input, signal } from "@angular/core";
import { LinkState, TooltipCoordinates } from "@telecom-ui-studio/shared-types";

@Component({
    selector: 'lib-tooltip',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './tooltip.component.html',
    styleUrl: './tooltip.component.scss'

})
export class TooltipComponent {
    readonly title = input<string>('');
    readonly subtitle = input<string>('');
    readonly linkState = input<LinkState['type'] | null>(null);


    // Ephemeral hover state kept strictly local to the component
    readonly visible = signal<boolean>(false);
    readonly coords = signal<TooltipCoordinates>({ x: 0, y: 0 });

    private readonly offsetPx = 12;

    showAt(clientX: number, clientY: number): void {
        this.coords.set({
            x: clientX + this.offsetPx,
            y: clientY + this.offsetPx
        })
        this.visible.set(true);
    }

    hide(): void {
        this.visible.set(false);
    }

}