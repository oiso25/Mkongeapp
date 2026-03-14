import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  users: User[] = [];
  currentUser: User | null = null;
  stats = {
    totalUsers: 0,
    activeUsers: 0,
    totalFarmers: 0,
    totalFarms: 0,
    totalHarvests: 0,
    totalProcesses: 0
  };
  recentActivities: any[] = [];

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (!user || user.role !== 'admin') {
        this.router.navigate(['/login']);
      }
    });

    this.loadData();
  }

  loadData(): void {
    this.users = this.authService.getAllUsers();
    this.calculateStats();
    this.loadRecentActivities();
  }

  calculateStats(): void {
    this.stats.totalUsers = this.users.length;
    this.stats.activeUsers = this.users.filter(u => u.isActive).length;
    
    const farmers = this.dataService.getFarmers();
    const farms = this.dataService.getFarms();
    const harvests = this.dataService.getHarvests();
    const processes = this.dataService.getProcesses();

    this.stats.totalFarmers = farmers.length;
    this.stats.totalFarms = farms.length;
    this.stats.totalHarvests = harvests.length;
    this.stats.totalProcesses = processes.length;
  }

  loadRecentActivities(): void {
    const activities: any[] = [];
    
    // User activities
    this.users.forEach(user => {
      activities.push({
        type: 'user',
        title: 'User Registered',
        description: `${user.name} (${user.role})`,
        date: new Date(user.registrationDate || ''),
        icon: '👤'
      });
    });

    // System activities
    const harvests = this.dataService.getHarvests();
    harvests.slice(0, 5).forEach(harvest => {
      const farm = this.dataService.getFarmById(harvest.farmId);
      activities.push({
        type: 'harvest',
        title: 'Harvest Recorded',
        description: `${harvest.quantity} ${harvest.unit} from ${farm?.name || 'Unknown'}`,
        date: new Date(harvest.harvestDate),
        icon: '📦'
      });
    });

    this.recentActivities = activities
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 10);
  }

  toggleUserStatus(userId: string): void {
    this.authService.toggleUserStatus(userId);
    this.loadData();
  }

  deleteUser(userId: string): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.authService.deleteUser(userId);
      this.loadData();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString();
  }

  getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }
}
