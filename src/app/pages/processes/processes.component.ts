import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Process, Farm } from '../../services/data.service';

@Component({
  selector: 'app-processes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './processes.component.html',
  styleUrl: './processes.component.css'
})
export class ProcessesComponent implements OnInit {
  processes: Process[] = [];
  farms: Farm[] = [];
  showModal = false;
  editingProcess: Process | null = null;

  formData = {
    farmId: '',
    type: 'planting' as 'planting' | 'watering' | 'fertilizing' | 'weeding' | 'harvesting' | 'other',
    date: '',
    description: '',
    status: 'planned' as 'planned' | 'in-progress' | 'completed',
    notes: ''
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.processes = this.dataService.getProcesses()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    this.farms = this.dataService.getFarms();
  }

  openModal(process?: Process): void {
    if (process) {
      this.editingProcess = process;
      this.formData = {
        farmId: process.farmId,
        type: process.type,
        date: process.date.split('T')[0],
        description: process.description,
        status: process.status,
        notes: process.notes || ''
      };
    } else {
      this.editingProcess = null;
      this.resetForm();
    }
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  resetForm(): void {
    this.formData = {
      farmId: '',
      type: 'planting',
      date: '',
      description: '',
      status: 'planned',
      notes: ''
    };
  }

  onSubmit(): void {
    if (!this.formData.farmId) {
      alert('Please select a farm');
      return;
    }

    const process: Process = {
      id: this.editingProcess?.id || Date.now().toString(),
      farmId: this.formData.farmId,
      type: this.formData.type,
      date: this.formData.date,
      description: this.formData.description,
      status: this.formData.status,
      notes: this.formData.notes
    };

    this.dataService.saveProcess(process);
    this.loadData();
    this.closeModal();
    alert(this.editingProcess ? 'Process updated successfully' : 'Process added successfully');
  }

  deleteProcess(id: string): void {
    if (confirm('Are you sure you want to delete this process?')) {
      this.dataService.deleteProcess(id);
      this.loadData();
      alert('Process deleted successfully');
    }
  }

  getFarmName(farmId: string): string {
    const farm = this.dataService.getFarmById(farmId);
    return farm ? farm.name : 'Unknown Farm';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'in-progress': return 'badge-info';
      case 'planned': return 'badge-warning';
      default: return 'badge-info';
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'planting': return '🌱';
      case 'watering': return '💧';
      case 'fertilizing': return '🌿';
      case 'weeding': return '🌾';
      case 'harvesting': return '📦';
      default: return '⚙️';
    }
  }
}
