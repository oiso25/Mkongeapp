import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Harvest, Farm } from '../../services/data.service';

@Component({
  selector: 'app-harvests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './harvests.component.html',
  styleUrl: './harvests.component.css'
})
export class HarvestsComponent implements OnInit {
  harvests: Harvest[] = [];
  farms: Farm[] = [];
  showModal = false;
  editingHarvest: Harvest | null = null;

  formData = {
    farmId: '',
    harvestDate: '',
    quantity: '',
    unit: 'kg' as 'kg' | 'tons' | 'bags',
    quality: 'good' as 'excellent' | 'good' | 'fair' | 'poor',
    pricePerUnit: '',
    notes: ''
  };

  stats = {
    totalHarvests: 0,
    totalQuantity: 0,
    totalValue: 0,
    qualityRate: 0
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.harvests = this.dataService.getHarvests()
      .sort((a, b) => new Date(b.harvestDate).getTime() - new Date(a.harvestDate).getTime());
    this.farms = this.dataService.getFarms();
    this.calculateStats();
  }

  calculateStats(): void {
    this.stats.totalHarvests = this.harvests.length;
    this.stats.totalQuantity = this.harvests.reduce((sum, h) => {
      if (h.unit === 'tons') return sum + (h.quantity * 1000);
      if (h.unit === 'bags') return sum + (h.quantity * 50);
      return sum + h.quantity;
    }, 0);
    this.stats.totalValue = this.harvests.reduce((sum, h) => sum + (h.totalValue || 0), 0);
    this.stats.qualityRate = this.harvests.length > 0
      ? (this.harvests.filter(h => h.quality === 'excellent' || h.quality === 'good').length / this.harvests.length) * 100
      : 0;
  }

  openModal(harvest?: Harvest): void {
    if (harvest) {
      this.editingHarvest = harvest;
      this.formData = {
        farmId: harvest.farmId,
        harvestDate: harvest.harvestDate.split('T')[0],
        quantity: harvest.quantity.toString(),
        unit: harvest.unit,
        quality: harvest.quality,
        pricePerUnit: harvest.pricePerUnit?.toString() || '',
        notes: harvest.notes || ''
      };
    } else {
      this.editingHarvest = null;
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
      harvestDate: '',
      quantity: '',
      unit: 'kg',
      quality: 'good',
      pricePerUnit: '',
      notes: ''
    };
  }

  onSubmit(): void {
    if (!this.formData.farmId) {
      alert('Please select a farm');
      return;
    }

    const quantity = parseFloat(this.formData.quantity);
    const pricePerUnit = this.formData.pricePerUnit ? parseFloat(this.formData.pricePerUnit) : undefined;
    const totalValue = pricePerUnit ? quantity * pricePerUnit : undefined;

    const harvest: Harvest = {
      id: this.editingHarvest?.id || Date.now().toString(),
      farmId: this.formData.farmId,
      cropType: 'Sisal', // Always Sisal
      harvestDate: this.formData.harvestDate,
      quantity,
      unit: this.formData.unit,
      quality: this.formData.quality,
      pricePerUnit,
      totalValue,
      notes: this.formData.notes
    };

    this.dataService.saveHarvest(harvest);
    this.loadData();
    this.closeModal();
    alert(this.editingHarvest ? 'Harvest updated successfully' : 'Harvest recorded successfully');
  }

  deleteHarvest(id: string): void {
    if (confirm('Are you sure you want to delete this harvest record?')) {
      this.dataService.deleteHarvest(id);
      this.loadData();
      alert('Harvest deleted successfully');
    }
  }

  getFarmName(farmId: string): string {
    const farm = this.dataService.getFarmById(farmId);
    return farm ? farm.name : 'Unknown Farm';
  }

  getFarmLocation(farmId: string): string {
    const farm = this.dataService.getFarmById(farmId);
    return farm ? farm.location : '';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getQualityClass(quality: string): string {
    switch (quality) {
      case 'excellent': return 'badge-success';
      case 'good': return 'badge-info';
      case 'fair': return 'badge-warning';
      case 'poor': return 'badge-danger';
      default: return 'badge-info';
    }
  }
}
