import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Farm, Farmer } from '../../services/data.service';

@Component({
  selector: 'app-farms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './farms.component.html',
  styleUrl: './farms.component.css'
})
export class FarmsComponent implements OnInit {
  farms: Farm[] = [];
  filteredFarms: Farm[] = [];
  farmers: Farmer[] = [];
  searchTerm = '';
  showModal = false;
  editingFarm: Farm | null = null;

  formData = {
    farmerId: '',
    name: '',
    location: '',
    latitude: '',
    longitude: '',
    size: ''
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.farms = this.dataService.getFarms();
    this.filteredFarms = [...this.farms];
    this.farmers = this.dataService.getFarmers();
  }

  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredFarms = [...this.farms];
      return;
    }

    this.filteredFarms = this.farms.filter(farm => {
      const farmer = this.dataService.getFarmerById(farm.farmerId);
      return (
        farm.name.toLowerCase().includes(term) ||
        farm.location.toLowerCase().includes(term) ||
        farmer?.name.toLowerCase().includes(term) ||
        farm.size.toString().includes(term)
      );
    });
  }

  openModal(farm?: Farm): void {
    if (farm) {
      this.editingFarm = farm;
      this.formData = {
        farmerId: farm.farmerId,
        name: farm.name,
        location: farm.location,
        latitude: farm.latitude?.toString() || '',
        longitude: farm.longitude?.toString() || '',
        size: farm.size.toString()
      };
    } else {
      this.editingFarm = null;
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
      farmerId: '',
      name: '',
      location: '',
      latitude: '',
      longitude: '',
      size: ''
    };
  }

  onSubmit(): void {
    if (!this.formData.farmerId) {
      alert('Please select a farmer');
      return;
    }

    const farm: Farm = {
      id: this.editingFarm?.id || Date.now().toString(),
      farmerId: this.formData.farmerId,
      name: this.formData.name,
      location: this.formData.location,
      latitude: this.formData.latitude ? parseFloat(this.formData.latitude) : undefined,
      longitude: this.formData.longitude ? parseFloat(this.formData.longitude) : undefined,
      size: parseFloat(this.formData.size),
      cropType: 'Sisal' // Always Sisal for this system
    };

    this.dataService.saveFarm(farm);
    this.loadData();
    this.closeModal();
    alert(this.editingFarm ? 'Farm updated successfully' : 'Farm registered successfully');
  }

  deleteFarm(id: string): void {
    if (confirm('Are you sure you want to delete this farm?')) {
      // Check if farm has processes or harvests
      const processes = this.dataService.getProcessesByFarmId(id);
      const harvests = this.dataService.getHarvestsByFarmId(id);
      
      if (processes.length > 0 || harvests.length > 0) {
        alert('Cannot delete farm with associated processes or harvests');
        return;
      }
      
      this.dataService.deleteFarm(id);
      this.loadData();
      alert('Farm deleted successfully');
    }
  }

  getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.formData.latitude = position.coords.latitude.toString();
          this.formData.longitude = position.coords.longitude.toString();
          alert('Location captured successfully');
        },
        (error) => {
          alert('Unable to get location: ' + error.message);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser');
    }
  }

  getFarmerName(farmerId: string): string {
    const farmer = this.dataService.getFarmerById(farmerId);
    return farmer ? farmer.name : 'Unknown Farmer';
  }

  getProcessCount(farmId: string): number {
    return this.dataService.getProcessesByFarmId(farmId).length;
  }
}
