import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Farmers } from './pages/Farmers';
import { Farms } from './pages/Farms';
import { Harvests } from './pages/Harvests';
import { Processes } from './pages/Processes';
import { Reports } from './pages/Reports';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'farmers', Component: Farmers },
      { path: 'farms', Component: Farms },
      { path: 'harvests', Component: Harvests },
      { path: 'processes', Component: Processes },
      { path: 'reports', Component: Reports },
    ],
  },
]);