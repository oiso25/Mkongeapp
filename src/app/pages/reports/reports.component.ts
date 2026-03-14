import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService, Farmer, Farm, Process, Harvest } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { PdfExportService } from '../../services/pdf-export.service';
import { HarvestTrendsChartComponent } from '../../components/charts/harvest-trends-chart.component';
import { FarmSizeDistributionChartComponent } from '../../components/charts/farm-size-distribution-chart.component';
import { ProcessStatusChartComponent } from '../../components/charts/process-status-chart.component';
import { HarvestQualityChartComponent } from '../../components/charts/harvest-quality-chart.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule, 
    HarvestTrendsChartComponent, 
    FarmSizeDistributionChartComponent, 
    ProcessStatusChartComponent, 
    HarvestQualityChartComponent
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  farmers: Farmer[] = [];
  farms: Farm[] = [];
  processes: Process[] = [];
  harvests: Harvest[] = [];
  currentUser: any = null;
  isGeneratingReport = false;

  summary = {
    totalFarmers: 0,
    totalFarms: 0,
    totalAcres: 0,
    totalHarvests: 0,
    totalHarvestWeight: 0,
    totalRevenue: 0,
    activeProcesses: 0,
    completedProcesses: 0
  };

  farmStats: any[] = [];
  processStats: any[] = [];

  constructor(
    private dataService: DataService,
    private authService: AuthService,
    private router: Router,
    private pdfExportService: PdfExportService
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (!user) {
        this.router.navigate(['/login']);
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

    this.calculateSummary();
    this.calculateFarmStats();
    this.calculateProcessStats();
  }

  calculateSummary(): void {
    this.summary.totalFarmers = this.farmers.length;
    this.summary.totalFarms = this.farms.length;
    this.summary.totalAcres = this.farms.reduce((sum, f) => sum + f.size, 0);
    this.summary.totalHarvests = this.harvests.length;
    
    this.summary.totalHarvestWeight = this.harvests.reduce((sum, h) => {
      if (h.unit === 'tons') return sum + (h.quantity * 1000);
      if (h.unit === 'bags') return sum + (h.quantity * 50);
      return sum + h.quantity;
    }, 0);

    this.summary.totalRevenue = this.harvests.reduce((sum, h) => sum + (h.totalValue || 0), 0);
    this.summary.activeProcesses = this.processes.filter(p => p.status === 'in-progress').length;
    this.summary.completedProcesses = this.processes.filter(p => p.status === 'completed').length;
  }

  calculateFarmStats(): void {
    this.farmStats = this.farms.map(farm => {
      const harvests = this.dataService.getHarvestsByFarmId(farm.id);
      const processes = this.dataService.getProcessesByFarmId(farm.id);
      const farmer = this.dataService.getFarmerById(farm.farmerId);

      const totalHarvestWeight = harvests.reduce((sum, h) => {
        if (h.unit === 'tons') return sum + (h.quantity * 1000);
        if (h.unit === 'bags') return sum + (h.quantity * 50);
        return sum + h.quantity;
      }, 0);

      const totalRevenue = harvests.reduce((sum, h) => sum + (h.totalValue || 0), 0);

      return {
        farmName: farm.name,
        farmerName: farmer?.name || 'Unknown',
        location: farm.location,
        size: farm.size,
        harvestCount: harvests.length,
        totalHarvestWeight,
        totalRevenue,
        processCount: processes.length
      };
    });
  }

  calculateProcessStats(): void {
    const processTypes = ['planting', 'watering', 'fertilizing', 'weeding', 'harvesting', 'other'];
    this.processStats = processTypes.map(type => {
      const processes = this.processes.filter(p => p.type === type);
      return {
        type,
        count: processes.length,
        completed: processes.filter(p => p.status === 'completed').length,
        inProgress: processes.filter(p => p.status === 'in-progress').length,
        planned: processes.filter(p => p.status === 'planned').length
      };
    }).filter(stat => stat.count > 0);
  }

  exportData(): void {
    const data = {
      summary: this.summary,
      farmers: this.farmers,
      farms: this.farms,
      processes: this.processes,
      harvests: this.harvests,
      generatedAt: new Date().toISOString()
    };

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sisal-farm-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  async generateComprehensiveReport(): Promise<void> {
    try {
      this.isGeneratingReport = true;
      
      // Wait a moment for charts to render
      await new Promise(resolve => setTimeout(resolve, 500));
      
      await this.pdfExportService.exportDashboardReport('sisal-farm-comprehensive-report.pdf');
      
    } catch (error) {
      console.error('Error generating comprehensive report:', error);
      alert('Failed to generate report. Please try again.');
    } finally {
      this.isGeneratingReport = false;
    }
  }

  async generateHarvestReport(): Promise<void> {
    try {
      this.isGeneratingReport = true;
      
      const element = document.getElementById('harvest-trends-chart');
      if (element) {
        await this.pdfExportService.exportChartAsPDF(
          element, 
          'Harvest Production Trends Report', 
          'harvest-trends-report.pdf'
        );
      }
      
    } catch (error) {
      console.error('Error generating harvest report:', error);
      alert('Failed to generate harvest report. Please try again.');
    } finally {
      this.isGeneratingReport = false;
    }
  }

  async generateFarmAnalysisReport(): Promise<void> {
    try {
      this.isGeneratingReport = true;
      
      const element = document.getElementById('farm-size-chart');
      if (element) {
        await this.pdfExportService.exportChartAsPDF(
          element, 
          'Farm Size Distribution Analysis', 
          'farm-analysis-report.pdf'
        );
      }
      
    } catch (error) {
      console.error('Error generating farm analysis report:', error);
      alert('Failed to generate farm analysis report. Please try again.');
    } finally {
      this.isGeneratingReport = false;
    }
  }

  async generateProcessReport(): Promise<void> {
    try {
      this.isGeneratingReport = true;
      
      const element = document.getElementById('process-status-chart');
      if (element) {
        await this.pdfExportService.exportChartAsPDF(
          element, 
          'Process Status Report', 
          'process-status-report.pdf'
        );
      }
      
    } catch (error) {
      console.error('Error generating process report:', error);
      alert('Failed to generate process report. Please try again.');
    } finally {
      this.isGeneratingReport = false;
    }
  }

  async generateQualityReport(): Promise<void> {
    try {
      this.isGeneratingReport = true;
      
      const element = document.getElementById('harvest-quality-chart');
      if (element) {
        await this.pdfExportService.exportChartAsPDF(
          element, 
          'Harvest Quality Analysis Report', 
          'quality-analysis-report.pdf'
        );
      }
      
    } catch (error) {
      console.error('Error generating quality report:', error);
      alert('Failed to generate quality report. Please try again.');
    } finally {
      this.isGeneratingReport = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
