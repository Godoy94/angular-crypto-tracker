import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'mercado' },
      {
        path: 'mercado',
        title: 'Mercado · CriptoTracker',
        loadComponent: () => import('./features/market/market').then((m) => m.Market),
      },
      {
        path: 'moeda/:id',
        title: 'Detalhes da moeda · CriptoTracker',
        loadComponent: () => import('./features/coin-detail/coin-detail').then((m) => m.CoinDetail),
      },
      {
        path: 'watchlist',
        title: 'Watchlist · CriptoTracker',
        loadComponent: () => import('./features/watchlist/watchlist').then((m) => m.Watchlist),
      },
      {
        path: 'carteira',
        title: 'Carteira simulada · CriptoTracker',
        loadComponent: () => import('./features/portfolio/portfolio').then((m) => m.Portfolio),
      },
      { path: '**', redirectTo: 'mercado' },
    ],
  },
];
