import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DataService, Harvest } from '../../services/data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-harvest-trends-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-container" id="harvest-trends-chart">
      <div class="chart-title-section">
        <h3>Harvest Production Trends</h3>
        <p class="chart-description">Monthly sisal production in tons for decision making</p>
      </div>
      <canvas baseChart [data]="lineChartData" [options]="lineChartOptions"></canvas>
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
    .chart-title-section {
      margin-bottom: 1rem;
    }
    h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
    }
    .chart-description {
      margin: 0;
      color: #6b7280;
      font-size: 0.875rem;
    }
  `]
})
export class HarvestTrendsChartComponent implements OnInit, OnDestroy {
  private harvestsSubscription: Subscription | undefined;
  
  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Sisal Production (tons)',
        data: [],
        fill: true,
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        borderColor: 'rgb(34, 197, 94)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(34, 197, 94)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(34, 197, 94)'
      }
    ]
  };

  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${(context.parsed.y || 0).toFixed(1)} tons`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Production (tons)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Month'
        }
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
    const monthlyData = this.groupHarvestsByMonth(harvests);
    
    this.lineChartData.labels = monthlyData.labels;
    this.lineChartData.datasets[0].data = monthlyData.data;
  }

  private groupHarvestsByMonth(harvests: Harvest[]): { labels: string[], data: number[] } {
    const monthlyMap = new Map<string, number>();
    
    // Initialize last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyMap.set(monthKey, 0);
    }

    // Group harvests by month
    harvests.forEach(harvest => {
      const date = new Date(harvest.harvestDate);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      if (monthlyMap.has(monthKey)) {
        let quantity = harvest.quantity;
        if (harvest.unit === 'kg') {
          quantity = quantity / 1000; // Convert to tons
        } else if (harvest.unit === 'bags') {
          quantity = quantity * 0.05; // Assuming 50kg bags
        }
        
        const current = monthlyMap.get(monthKey) || 0;
        monthlyMap.set(monthKey, current + quantity);
      }
    });

    return {
      labels: Array.from(monthlyMap.keys()),
      data: Array.from(monthlyMap.values())
    };
  }
}
