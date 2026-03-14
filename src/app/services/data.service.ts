import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Farmer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  latitude?: number;
  longitude?: number;
  registrationDate: string;
}

export interface Farm {
  id: string;
  farmerId: string;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  size: number; // in acres
  cropType: string; // Always "Sisal"
}

export interface Process {
  id: string;
  farmId: string;
  type: 'planting' | 'watering' | 'fertilizing' | 'weeding' | 'harvesting' | 'other';
  date: string;
  description: string;
  status: 'planned' | 'in-progress' | 'completed';
  notes?: string;
}

export interface Harvest {
  id: string;
  farmId: string;
  cropType: string; // Always "Sisal"
  harvestDate: string;
  quantity: number;
  unit: 'kg' | 'tons' | 'bags';
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  pricePerUnit?: number;
  totalValue?: number;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly FARMERS_KEY = 'sisal_farm_farmers';
  private readonly FARMS_KEY = 'sisal_farm_farms';
  private readonly PROCESSES_KEY = 'sisal_farm_processes';
  private readonly HARVESTS_KEY = 'sisal_farm_harvests';

  private farmersSubject = new BehaviorSubject<Farmer[]>(this.loadFarmers());
  private farmsSubject = new BehaviorSubject<Farm[]>(this.loadFarms());
  private processesSubject = new BehaviorSubject<Process[]>(this.loadProcesses());
  private harvestsSubject = new BehaviorSubject<Harvest[]>(this.loadHarvests());

  farmers$ = this.farmersSubject.asObservable();
  farms$ = this.farmsSubject.asObservable();
  processes$ = this.processesSubject.asObservable();
  harvests$ = this.harvestsSubject.asObservable();

  constructor() {
    // Initialize with sample data if localStorage is empty
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Only add sample data if no data exists
    if (this.getFarmers().length === 0) {
      this.addSampleFarmers();
      this.addSampleFarms();
      this.addSampleProcesses();
      this.addSampleHarvests();
    }
  }

  private addSampleFarmers(): void {
    const sampleFarmers: Farmer[] = [
      {
        id: '1',
        name: 'John Kamau',
        email: 'john.kamau@email.com',
        phone: '+254 712 345 678',
        address: 'Nairobi, Kenya',
        registrationDate: new Date('2024-01-15').toISOString()
      },
      {
        id: '2',
        name: 'Mary Wanjiku',
        email: 'mary.wanjiku@email.com',
        phone: '+254 723 456 789',
        address: 'Nakuru, Kenya',
        registrationDate: new Date('2024-02-20').toISOString()
      },
      {
        id: '3',
        name: 'David Ochieng',
        email: 'david.ochieng@email.com',
        phone: '+254 734 567 890',
        address: 'Mombasa, Kenya',
        registrationDate: new Date('2024-03-10').toISOString()
      }
    ];

    sampleFarmers.forEach(farmer => this.saveFarmer(farmer));
  }

  private addSampleFarms(): void {
    const sampleFarms: Farm[] = [
      {
        id: '1',
        farmerId: '1',
        name: 'Green Valley Farm',
        location: 'Nairobi',
        size: 12,
        cropType: 'Sisal'
      },
      {
        id: '2',
        farmerId: '2',
        name: 'Sunrise Plantation',
        location: 'Nakuru',
        size: 8,
        cropType: 'Sisal'
      },
      {
        id: '3',
        farmerId: '3',
        name: 'Coastal Sisal Estate',
        location: 'Mombasa',
        size: 25,
        cropType: 'Sisal'
      }
    ];

    sampleFarms.forEach(farm => this.saveFarm(farm));
  }

  private addSampleProcesses(): void {
    const sampleProcesses: Process[] = [
      {
        id: '1',
        farmId: '1',
        type: 'planting',
        date: new Date('2024-01-20').toISOString(),
        description: 'Initial sisal planting',
        status: 'completed'
      },
      {
        id: '2',
        farmId: '1',
        type: 'watering',
        date: new Date('2024-02-15').toISOString(),
        description: 'Regular irrigation schedule',
        status: 'in-progress'
      },
      {
        id: '3',
        farmId: '2',
        type: 'fertilizing',
        date: new Date('2024-03-01').toISOString(),
        description: 'Organic fertilizer application',
        status: 'completed'
      },
      {
        id: '4',
        farmId: '3',
        type: 'harvesting',
        date: new Date('2024-04-10').toISOString(),
        description: 'Seasonal harvest',
        status: 'planned'
      }
    ];

    sampleProcesses.forEach(process => this.saveProcess(process));
  }

  private addSampleHarvests(): void {
    const sampleHarvests: Harvest[] = [
      {
        id: '1',
        farmId: '1',
        cropType: 'Sisal',
        harvestDate: new Date('2024-03-15').toISOString(),
        quantity: 2.5,
        unit: 'tons',
        quality: 'excellent'
      },
      {
        id: '2',
        farmId: '2',
        cropType: 'Sisal',
        harvestDate: new Date('2024-04-20').toISOString(),
        quantity: 1800,
        unit: 'kg',
        quality: 'good'
      },
      {
        id: '3',
        farmId: '3',
        cropType: 'Sisal',
        harvestDate: new Date('2024-05-10').toISOString(),
        quantity: 45,
        unit: 'bags',
        quality: 'fair'
      }
    ];

    sampleHarvests.forEach(harvest => this.saveHarvest(harvest));
  }

  // Farmers
  private loadFarmers(): Farmer[] {
    const data = localStorage.getItem(this.FARMERS_KEY);
    return data ? JSON.parse(data) : [];
  }

  getFarmers(): Farmer[] {
    return this.farmersSubject.value;
  }

  saveFarmer(farmer: Farmer): void {
    const farmers = this.getFarmers();
    const index = farmers.findIndex(f => f.id === farmer.id);
    if (index >= 0) {
      farmers[index] = farmer;
    } else {
      farmers.push(farmer);
    }
    localStorage.setItem(this.FARMERS_KEY, JSON.stringify(farmers));
    this.farmersSubject.next(farmers);
  }

  deleteFarmer(id: string): void {
    const farmers = this.getFarmers().filter(f => f.id !== id);
    localStorage.setItem(this.FARMERS_KEY, JSON.stringify(farmers));
    this.farmersSubject.next(farmers);
  }

  getFarmerById(id: string): Farmer | undefined {
    return this.getFarmers().find(f => f.id === id);
  }

  // Farms
  private loadFarms(): Farm[] {
    const data = localStorage.getItem(this.FARMS_KEY);
    return data ? JSON.parse(data) : [];
  }

  getFarms(): Farm[] {
    return this.farmsSubject.value;
  }

  saveFarm(farm: Farm): void {
    const farms = this.getFarms();
    const index = farms.findIndex(f => f.id === farm.id);
    if (index >= 0) {
      farms[index] = farm;
    } else {
      farms.push(farm);
    }
    localStorage.setItem(this.FARMS_KEY, JSON.stringify(farms));
    this.farmsSubject.next(farms);
  }

  deleteFarm(id: string): void {
    const farms = this.getFarms().filter(f => f.id !== id);
    localStorage.setItem(this.FARMS_KEY, JSON.stringify(farms));
    this.farmsSubject.next(farms);
  }

  getFarmById(id: string): Farm | undefined {
    return this.getFarms().find(f => f.id === id);
  }

  getFarmsByFarmerId(farmerId: string): Farm[] {
    return this.getFarms().filter(f => f.farmerId === farmerId);
  }

  // Processes
  private loadProcesses(): Process[] {
    const data = localStorage.getItem(this.PROCESSES_KEY);
    return data ? JSON.parse(data) : [];
  }

  getProcesses(): Process[] {
    return this.processesSubject.value;
  }

  saveProcess(process: Process): void {
    const processes = this.getProcesses();
    const index = processes.findIndex(p => p.id === process.id);
    if (index >= 0) {
      processes[index] = process;
    } else {
      processes.push(process);
    }
    localStorage.setItem(this.PROCESSES_KEY, JSON.stringify(processes));
    this.processesSubject.next(processes);
  }

  deleteProcess(id: string): void {
    const processes = this.getProcesses().filter(p => p.id !== id);
    localStorage.setItem(this.PROCESSES_KEY, JSON.stringify(processes));
    this.processesSubject.next(processes);
  }

  getProcessesByFarmId(farmId: string): Process[] {
    return this.getProcesses().filter(p => p.farmId === farmId);
  }

  // Harvests
  private loadHarvests(): Harvest[] {
    const data = localStorage.getItem(this.HARVESTS_KEY);
    return data ? JSON.parse(data) : [];
  }

  getHarvests(): Harvest[] {
    return this.harvestsSubject.value;
  }

  saveHarvest(harvest: Harvest): void {
    const harvests = this.getHarvests();
    const index = harvests.findIndex(h => h.id === harvest.id);
    if (index >= 0) {
      harvests[index] = harvest;
    } else {
      harvests.push(harvest);
    }
    localStorage.setItem(this.HARVESTS_KEY, JSON.stringify(harvests));
    this.harvestsSubject.next(harvests);
  }

  deleteHarvest(id: string): void {
    const harvests = this.getHarvests().filter(h => h.id !== id);
    localStorage.setItem(this.HARVESTS_KEY, JSON.stringify(harvests));
    this.harvestsSubject.next(harvests);
  }

  getHarvestsByFarmId(farmId: string): Harvest[] {
    return this.getHarvests().filter(h => h.farmId === farmId);
  }
}