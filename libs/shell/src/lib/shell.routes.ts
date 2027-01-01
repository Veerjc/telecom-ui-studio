import { Routes } from "@angular/router";

export const SHELL_ROUTES: Routes = [
    {
        path: 'topology',
        loadComponent: () => import('@telecom-ui-studio/feature-topology').then((m) => m.TopologyViewerComponent)
    },
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'topology'
    }
]