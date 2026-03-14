import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, Farmer } from '../../services/data.service';

@Component({
  selector: 'app-farmers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './farmers.component.html',
  styleUrl: './farmers.component.css'
})
export class FarmersComponent implements OnInit {
  farmers: Farmer[] = [];
  filteredFarmers: Farmer[] = [];
  searchTerm = '';
  showModal = false;
  editingFarmer: Farmer | null = null;

  formData = {
    name: '',
    email: '',
    phone: '',
    address: '',
    latitude: '',
    longitude: ''
  };

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadFarmers();
  }

  loadFarmers(): void {
    this.farmers = this.dataService.getFarmers();
    this.filteredFarmers = [...this.farmers];
  }

  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredFarmers = [...this.farmers];
      return;
    }

    this.filteredFarmers = this.farmers.filter(farmer =>
      farmer.name.toLowerCase().includes(term) ||
      farmer.email.toLowerCase().includes(term) ||
      farmer.phone.includes(term) ||
      farmer.address.toLowerCase().includes(term)
    );
  }

  openModal(farmer?: Farmer): void {
    if (farmer) {
      this.editingFarmer = farmer;
      this.formData = {
        name: farmer.name,
        email: farmer.email,
        phone: farmer.phone,
        address: farmer.address,
        latitude: farmer.latitude?.toString() || '',
        longitude: farmer.longitude?.toString() || ''
      };
    } else {
      this.editingFarmer = null;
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
      name: '',
      email: '',
      phone: '',
      address: '',
      latitude: '',
      longitude: ''
    };
  }

  onSubmit(): void {
    const farmer: Farmer = {
      id: this.editingFarmer?.id || Date.now().toString(),
      name: this.formData.name,
      email: this.formData.email,
      phone: this.formData.phone,
      address: this.formData.address,
      latitude: this.formData.latitude ? parseFloat(this.formData.latitude) : undefined,
      longitude: this.formData.longitude ? parseFloat(this.formData.longitude) : undefined,
      registrationDate: this.editingFarmer?.registrationDate || new Date().toISOString()
    };

    this.dataService.saveFarmer(farmer);
    this.loadFarmers();
    this.closeModal();
    alert(this.editingFarmer ? 'Farmer updated successfully' : 'Farmer registered successfully');
  }

  deleteFarmer(id: string): void {
    if (confirm('Are you sure you want to delete this farmer?')) {
      // Check if farmer has farms
      const farms = this.dataService.getFarmsByFarmerId(id);
      if (farms.length > 0) {
        alert('Cannot delete farmer with associated farms');
        return;
      }
      this.dataService.deleteFarmer(id);
      this.loadFarmers();
      alert('Farmer deleted successfully');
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

  getFarmCount(farmerId: string): number {
    return this.dataService.getFarmsByFarmerId(farmerId).length;
  }
}
