import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AdminDashboardComponent } from './pages/admin/admin-dashboard.component';
import { UserManagementComponent } from './pages/admin/user-management.component';
import { FarmersComponent } from './pages/farmers/farmers.component';
import { FarmsComponent } from './pages/farms/farms.component';
import { HarvestsComponent } from './pages/harvests/harvests.component';
import { ProcessesComponent } from './pages/processes/processes.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { AgricultureOfficerGuard } from './guards/agriculture-officer.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: 'admin', 
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, AdminGuard]
  },
  { 
    path: 'admin/users', 
    component: UserManagementComponent,
    canActivate: [AuthGuard, AdminGuard]
  },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { 
    path: 'farmers', 
    component: FarmersComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { 
    path: 'farms', 
    component: FarmsComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { 
    path: 'harvests', 
    component: HarvestsComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { 
    path: 'processes', 
    component: ProcessesComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { 
    path: 'reports', 
    component: ReportsComponent,
    canActivate: [AuthGuard, AgricultureOfficerGuard]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
