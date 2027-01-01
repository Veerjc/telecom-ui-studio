import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ShellComponent],
            providers: [provideRouter([])],
        }).compileComponents();
    });

    it('renders the header brand and primary navigation link', () => {
        const fixture = TestBed.createComponent(ShellComponent);
        fixture.detectChanges();

        const compiled = fixture.nativeElement as HTMLElement;
        expect(compiled.querySelector('.shell-brand')?.textContent).toContain(
            'Telecom UI Studio'
        );
        expect(compiled.querySelector('a.nav-link')?.textContent).toContain(
            'Topology'
        );
    });
});