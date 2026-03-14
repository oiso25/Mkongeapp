import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DataService, Farm } from '../../services/data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-farm-size-distribution-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-container">
      <h3>Farm Size Distribution</h3>
      <p class="chart-description">Analysis of farm sizes for resource allocation planning</p>
      <canvas baseChart [data]="doughnutChartData" [options]="doughnutChartOptions"></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 1.5rem;
    }
    h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
    }
    .chart-description {
      margin: 0 0 1rem 0;
      color: #6b7280;
      font-size: 0.875rem;
    }
  `]
})
export class FarmSizeDistributionChartComponent implements OnInit, OnDestroy {
  private farmsSubscription: Subscription | undefined;
  public doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(251, 146, 60, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(147, 51, 234, 0.8)'
      ],
      borderColor: [
        'rgb(34, 197, 94)',
        'rgb(59, 130, 246)',
        'rgb(251, 146, 60)',
        'rgb(239, 68, 68)',
        'rgb(147, 51, 234)'
      ],
      borderWidth: 1
    }]
  };

  public doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} farms (${percentage}%)`;
          }
        }
      }
    }
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadFarmData();
    // Subscribe to real-time updates
    this.farmsSubscription = this.dataService.farms$.subscribe(() => {
      this.loadFarmData();
    });
  }

  ngOnDestroy(): void {
    if (this.farmsSubscription) {
      this.farmsSubscription.unsubscribe();
    }
  }

  private loadFarmData(): void {
    const farms = this.dataService.getFarms();
    const sizeDistribution = this.categorizeFarmSizes(farms);
    
    this.doughnutChartData.labels = sizeDistribution.labels;
    this.doughnutChartData.datasets[0].data = sizeDistribution.data;
  }

  private categorizeFarmSizes(farms: Farm[]): { labels: string[], data: number[] } {
    const categories = {
      'Small (0-5 acres)': 0,
      'Medium (5-15 acres)': 0,
      'Large (15-30 acres)': 0,
      'Very Large (30-50 acres)': 0,
      'Mega (50+ acres)': 0
    };

    farms.forEach(farm => {
      if (farm.size <= 5) {
        categories['Small (0-5 acres)']++;
      } else if (farm.size <= 15) {
        categories['Medium (5-15 acres)']++;
      } else if (farm.size <= 30) {
        categories['Large (15-30 acres)']++;
      } else if (farm.size <= 50) {
        categories['Very Large (30-50 acres)']++;
      } else {
        categories['Mega (50+ acres)']++;
      }
    });

    return {
      labels: Object.keys(categories),
      data: Object.values(categories)
    };
  }
}
