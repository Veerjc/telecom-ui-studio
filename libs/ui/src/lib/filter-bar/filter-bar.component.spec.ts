import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FilterBarComponent } from './filter-bar.component';

describe('FilterBarComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FilterBarComponent],
        }).compileComponents();
    });
    it('emits nodeTypesChanged and resetRequested', () => {
        const fixture = TestBed.createComponent(FilterBarComponent);
        const nodeTypesSpy = vi.fn();
        const resetSpy = vi.fn();

        fixture.componentInstance.nodeTypesChanged.subscribe(nodeTypesSpy);
        fixture.componentInstance.resetRequested.subscribe(resetSpy);
        fixture.componentRef.setInput('availableNodeTypes', ['router', 'switch']);
        fixture.detectChanges();

        const chips = fixture.nativeElement.querySelectorAll('.filter-chip');
        (chips[0] as HTMLButtonElement).click();
        expect(nodeTypesSpy).toHaveBeenCalledWith(['router']);

        fixture.nativeElement.querySelector('.filter-reset')?.click();
        expect(resetSpy).toHaveBeenCalledTimes(1);
    });
});