import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService, Farmer, Farm, Process, Harvest } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { HarvestTrendsChartComponent } from '../../components/charts/harvest-trends-chart.component';
import { FarmSizeDistributionChartComponent } from '../../components/charts/farm-size-distribution-chart.component';
import { ProcessStatusChartComponent } from '../../components/charts/process-status-chart.component';
import { HarvestQualityChartComponent } from '../../components/charts/harvest-quality-chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HarvestTrendsChartComponent, FarmSizeDistributionChartComponent, ProcessStatusChartComponent, HarvestQualityChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  farmers: Farmer[] = [];
  farms: Farm[] = [];
  processes: Process[] = [];
  harvests: Harvest[] = [];

  stats = {
    totalFarmers: 0,
    totalFarms: 0,
    totalAcres: 0,
    totalHarvests: 0,
    activeProcesses: 0,
    totalHarvestQuantity: 0
  };

  recentActivities: any[] = [];
  currentUser: any = null;

  constructor(
    private dataService: DataService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (!user || user.role === 'admin') {
        this.router.navigate(['/admin']);
        return;
      }
      this.loadData();
    });
  }

  loadData(): void {
    this.farmers = this.dataService.getFarmers();
    this.farms = this.dataService.getFarms();
    this.processes = this.dataService.getProcesses();
    this.harvests = this.dataService.getHarvests();

    this.calculateStats();
    this.loadRecentActivities();
  }

  calculateStats(): void {
    this.stats.totalFarmers = this.farmers.length;
    this.stats.totalFarms = this.farms.length;
    this.stats.totalAcres = this.farms.reduce((sum, f) => sum + f.size, 0);
    this.stats.totalHarvests = this.harvests.length;
    this.stats.activeProcesses = this.processes.filter(p => p.status === 'in-progress').length;
    
    // Calculate total harvest in kg
    this.stats.totalHarvestQuantity = this.harvests.reduce((sum, h) => {
      if (h.unit === 'tons') return sum + (h.quantity * 1000);
      if (h.unit === 'bags') return sum + (h.quantity * 50);
      return sum + h.quantity;
    }, 0);
  }

  loadRecentActivities(): void {
    const activities: any[] = [];

    // Add recent harvests
    this.harvests.slice(0, 5).forEach(harvest => {
      const farm = this.dataService.getFarmById(harvest.farmId);
      activities.push({
        type: 'harvest',
        title: 'Harvest Recorded',
        description: `${harvest.quantity} ${harvest.unit} of Sisal from ${farm?.name || 'Unknown Farm'}`,
        date: new Date(harvest.harvestDate),
        icon: '📦'
      });
    });

    // Add recent processes
    this.processes.slice(0, 5).forEach(process => {
      const farm = this.dataService.getFarmById(process.farmId);
      activities.push({
        type: 'process',
        title: `${process.type.charAt(0).toUpperCase() + process.type.slice(1)} Process`,
        description: `${process.description} - ${farm?.name || 'Unknown Farm'}`,
        date: new Date(process.date),
        icon: '⚙️'
      });
    });

    // Add recent farmer registrations
    this.farmers.slice(0, 3).forEach(farmer => {
      activities.push({
        type: 'farmer',
        title: 'New Farmer Registered',
        description: farmer.name,
        date: new Date(farmer.registrationDate),
        icon: '👤'
      });
    });

    // Sort by date
    this.recentActivities = activities
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 10);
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
