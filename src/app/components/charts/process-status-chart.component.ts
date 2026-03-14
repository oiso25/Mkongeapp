import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { DataService, Process } from '../../services/data.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-process-status-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="chart-container">
      <h3>Process Status Overview</h3>
      <p class="chart-description">Current status of all farming processes for operational planning</p>
      <canvas baseChart [data]="barChartData" [options]="barChartOptions"></canvas>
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
export class ProcessStatusChartComponent implements OnInit, OnDestroy {
  private processesSubscription: Subscription | undefined;
  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Planned',
        data: [],
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1
      },
      {
        label: 'In Progress',
        data: [],
        backgroundColor: 'rgba(251, 146, 60, 0.8)',
        borderColor: 'rgb(251, 146, 60)',
        borderWidth: 1
      },
      {
        label: 'Completed',
        data: [],
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 1
      }
    ]
  };

  public barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      }
    },
    scales: {
      x: {
        stacked: false,
        title: {
          display: true,
          text: 'Process Type'
        }
      },
      y: {
        stacked: false,
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Processes'
        }
      }
    }
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadProcessData();
    // Subscribe to real-time updates
    this.processesSubscription = this.dataService.processes$.subscribe(() => {
      this.loadProcessData();
    });
  }

  ngOnDestroy(): void {
    if (this.processesSubscription) {
      this.processesSubscription.unsubscribe();
    }
  }

  private loadProcessData(): void {
    const processes = this.dataService.getProcesses();
    const processData = this.groupProcessesByTypeAndStatus(processes);
    
    this.barChartData.labels = processData.labels;
    this.barChartData.datasets[0].data = processData.planned;
    this.barChartData.datasets[1].data = processData.inProgress;
    this.barChartData.datasets[2].data = processData.completed;
  }

  private groupProcessesByTypeAndStatus(processes: Process[]): {
    labels: string[],
    planned: number[],
    inProgress: number[],
    completed: number[]
  } {
    const processTypes = ['planting', 'watering', 'fertilizing', 'weeding', 'harvesting', 'other'];
    const statusMap = {
      planned: [] as number[],
      inProgress: [] as number[],
      completed: [] as number[]
    };

    processTypes.forEach(type => {
      const typeProcesses = processes.filter(p => p.type === type);
      statusMap.planned.push(typeProcesses.filter(p => p.status === 'planned').length);
      statusMap.inProgress.push(typeProcesses.filter(p => p.status === 'in-progress').length);
      statusMap.completed.push(typeProcesses.filter(p => p.status === 'completed').length);
    });

    return {
      labels: processTypes.map(type => type.charAt(0).toUpperCase() + type.slice(1)),
      planned: statusMap.planned,
      inProgress: statusMap.inProgress,
      completed: statusMap.completed
    };
  }
}
