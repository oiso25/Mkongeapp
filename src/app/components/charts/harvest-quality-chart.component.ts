import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DataService, Harvest } from '../../services/data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-harvest-quality-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-container">
      <h3>Harvest Quality Analysis</h3>
      <p class="chart-description">Quality distribution for market pricing and quality improvement initiatives</p>
      <canvas baseChart [data]="polarChartData" [options]="polarChartOptions"></canvas>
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
export class HarvestQualityChartComponent implements OnInit, OnDestroy {
  private harvestsSubscription: Subscription | undefined;
  public polarChartData: ChartConfiguration<'polarArea'>['data'] = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [
        'rgba(34, 197, 94, 0.5)',
        'rgba(59, 130, 246, 0.5)',
        'rgba(251, 146, 60, 0.5)',
        'rgba(239, 68, 68, 0.5)'
      ],
      borderColor: [
        'rgb(34, 197, 94)',
        'rgb(59, 130, 246)',
        'rgb(251, 146, 60)',
        'rgb(239, 68, 68)'
      ],
      borderWidth: 1
    }]
  };

  public polarChartOptions: ChartOptions<'polarArea'> = {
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
            const value = context.parsed.r;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} harvests (${percentage}%)`;
          }
        }
      }
    },
    scales: {
      r: {
        beginAtZero: true
      }
    }
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadHarvestData();
    // Subscribe to real-time updates
    this.harvestsSubscription = this.dataService.harvests$.subscribe(() => {
      this.loadHarvestData();
    });
  }

  ngOnDestroy(): void {
    if (this.harvestsSubscription) {
      this.harvestsSubscription.unsubscribe();
    }
  }

  private loadHarvestData(): void {
    const harvests = this.dataService.getHarvests();
    const qualityData = this.groupHarvestsByQuality(harvests);
    
    this.polarChartData.labels = qualityData.labels;
    this.polarChartData.datasets[0].data = qualityData.data;
  }

  private groupHarvestsByQuality(harvests: Harvest[]): { labels: string[], data: number[] } {
    const qualityCounts = {
      'Excellent': 0,
      'Good': 0,
      'Fair': 0,
      'Poor': 0
    };

    harvests.forEach(harvest => {
      qualityCounts[harvest.quality as keyof typeof qualityCounts]++;
    });

    return {
      labels: Object.keys(qualityCounts),
      data: Object.values(qualityCounts)
    };
  }
}
