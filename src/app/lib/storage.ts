// Data models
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
  cropType: string;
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
  cropType: string;
  harvestDate: string;
  quantity: number; // in kg or tons
  unit: 'kg' | 'tons' | 'bags';
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  pricePerUnit?: number;
  totalValue?: number;
  notes?: string;
}

// Storage keys
const FARMERS_KEY = 'farm_system_farmers';
const FARMS_KEY = 'farm_system_farms';
const PROCESSES_KEY = 'farm_system_processes';
const HARVESTS_KEY = 'farm_system_harvests';

// Farmers
export const getFarmers = (): Farmer[] => {
  const data = localStorage.getItem(FARMERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveFarmer = (farmer: Farmer): void => {
  const farmers = getFarmers();
  const index = farmers.findIndex(f => f.id === farmer.id);
  if (index >= 0) {
    farmers[index] = farmer;
  } else {
    farmers.push(farmer);
  }
  localStorage.setItem(FARMERS_KEY, JSON.stringify(farmers));
};

export const deleteFarmer = (id: string): void => {
  const farmers = getFarmers().filter(f => f.id !== id);
  localStorage.setItem(FARMERS_KEY, JSON.stringify(farmers));
};

// Farms
export const getFarms = (): Farm[] => {
  const data = localStorage.getItem(FARMS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveFarm = (farm: Farm): void => {
  const farms = getFarms();
  const index = farms.findIndex(f => f.id === farm.id);
  if (index >= 0) {
    farms[index] = farm;
  } else {
    farms.push(farm);
  }
  localStorage.setItem(FARMS_KEY, JSON.stringify(farms));
};

export const deleteFarm = (id: string): void => {
  const farms = getFarms().filter(f => f.id !== id);
  localStorage.setItem(FARMS_KEY, JSON.stringify(farms));
};

// Processes
export const getProcesses = (): Process[] => {
  const data = localStorage.getItem(PROCESSES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveProcess = (process: Process): void => {
  const processes = getProcesses();
  const index = processes.findIndex(p => p.id === process.id);
  if (index >= 0) {
    processes[index] = process;
  } else {
    processes.push(process);
  }
  localStorage.setItem(PROCESSES_KEY, JSON.stringify(processes));
};

export const deleteProcess = (id: string): void => {
  const processes = getProcesses().filter(p => p.id !== id);
  localStorage.setItem(PROCESSES_KEY, JSON.stringify(processes));
};

// Harvests
export const getHarvests = (): Harvest[] => {
  const data = localStorage.getItem(HARVESTS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveHarvest = (harvest: Harvest): void => {
  const harvests = getHarvests();
  const index = harvests.findIndex(h => h.id === harvest.id);
  if (index >= 0) {
    harvests[index] = harvest;
  } else {
    harvests.push(harvest);
  }
  localStorage.setItem(HARVESTS_KEY, JSON.stringify(harvests));
};

export const deleteHarvest = (id: string): void => {
  const harvests = getHarvests().filter(h => h.id !== id);
  localStorage.setItem(HARVESTS_KEY, JSON.stringify(harvests));
};

// Helper functions
export const getFarmerById = (id: string): Farmer | undefined => {
  return getFarmers().find(f => f.id === id);
};

export const getFarmById = (id: string): Farm | undefined => {
  return getFarms().find(f => f.id === id);
};

export const getFarmsByFarmerId = (farmerId: string): Farm[] => {
  return getFarms().filter(f => f.farmerId === farmerId);
};

export const getProcessesByFarmId = (farmId: string): Process[] => {
  return getProcesses().filter(p => p.farmId === farmId);
};

export const getHarvestsByFarmId = (farmId: string): Harvest[] => {
  return getHarvests().filter(h => h.farmId === farmId);
};