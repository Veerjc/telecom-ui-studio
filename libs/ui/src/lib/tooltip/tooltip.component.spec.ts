import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { TooltipComponent } from './tooltip.component';

describe('TooltipComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TooltipComponent],
        }).compileComponents();
    });

    it('manages local ephemeral coordinates and visibility', () => {
        const fixture = TestBed.createComponent(TooltipComponent);
        fixture.componentRef.setInput('title', 'Core Router 1');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('[role="tooltip"]')).toBeNull();

        fixture.componentInstance.showAt(100, 200);
        fixture.detectChanges();

        const tooltip = fixture.nativeElement.querySelector(
            '[role="tooltip"]'
        ) as HTMLElement;
        expect(tooltip).not.toBeNull();
        expect(tooltip.style.left).toBe('112px');
        expect(tooltip.style.top).toBe('212px');

        fixture.componentInstance.hide();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="tooltip"]')).toBeNull();
    });
});