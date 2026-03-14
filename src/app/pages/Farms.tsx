import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, User, MapPin, Crop, Navigation } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { getFarms, saveFarm, deleteFarm, getFarmers, getFarmerById, getProcessesByFarmId } from '../lib/storage';
import type { Farm, Farmer } from '../lib/storage';
import { toast } from 'sonner';

export function Farms() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [formData, setFormData] = useState({
    farmerId: '',
    name: '',
    location: '',
    latitude: '',
    longitude: '',
    size: '',
    cropType: '',
  });

  useEffect(() => {
    loadFarms();
    setFarmers(getFarmers());
  }, []);

  const loadFarms = () => {
    setFarms(getFarms());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.farmerId) {
      toast.error('Please select a farmer');
      return;
    }

    const farm: Farm = {
      id: editingFarm?.id || Date.now().toString(),
      farmerId: formData.farmerId,
      name: formData.name,
      location: formData.location,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
      size: parseFloat(formData.size),
      cropType: formData.cropType,
    };

    saveFarm(farm);
    loadFarms();
    setIsDialogOpen(false);
    resetForm();
    toast.success(editingFarm ? 'Farm updated successfully' : 'Farm registered successfully');
  };

  const handleEdit = (farm: Farm) => {
    setEditingFarm(farm);
    setFormData({
      farmerId: farm.farmerId,
      name: farm.name,
      location: farm.location,
      latitude: farm.latitude?.toString() || '',
      longitude: farm.longitude?.toString() || '',
      size: farm.size.toString(),
      cropType: farm.cropType,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this farm?')) {
      const processes = getProcessesByFarmId(id);
      if (processes.length > 0) {
        toast.error('Cannot delete farm with associated processes');
        return;
      }
      deleteFarm(id);
      loadFarms();
      toast.success('Farm deleted successfully');
    }
  };

  const resetForm = () => {
    setFormData({ farmerId: '', name: '', location: '', latitude: '', longitude: '', size: '', cropType: '' });
    setEditingFarm(null);
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-gray-900">Farms</h2>
          <p className="text-gray-500 mt-1">Manage registered farms</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Register Farm
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFarm ? 'Edit Farm' : 'Register New Farm'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="farmer">Farmer</Label>
                <Select value={formData.farmerId} onValueChange={(value) => setFormData({ ...formData, farmerId: value })} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select farmer" />
                  </SelectTrigger>
                  <SelectContent>
                    {farmers.map((farmer) => (
                      <SelectItem key={farmer.id} value={farmer.id}>
                        {farmer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="name">Farm Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>GPS Coordinates</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      placeholder="Latitude"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      placeholder="Longitude"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (position) => {
                          setFormData({
                            ...formData,
                            latitude: position.coords.latitude.toString(),
                            longitude: position.coords.longitude.toString(),
                          });
                          toast.success('Location captured successfully');
                        },
                        (error) => {
                          toast.error('Unable to get location: ' + error.message);
                        }
                      );
                    } else {
                      toast.error('Geolocation is not supported by this browser');
                    }
                  }}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Use Current Location
                </Button>
              </div>
              <div>
                <Label htmlFor="size">Size (acres)</Label>
                <Input
                  id="size"
                  type="number"
                  step="0.01"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="cropType">Crop Type</Label>
                <Input
                  id="cropType"
                  value={formData.cropType}
                  onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
                  placeholder="e.g., Corn, Wheat, Rice"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => handleDialogChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  {editingFarm ? 'Update' : 'Register'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {farms.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No farms registered yet. Click "Register Farm" to add one.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farms.map((farm) => {
            const farmer = getFarmerById(farm.farmerId);
            const processes = getProcessesByFarmId(farm.id);
            return (
              <Card key={farm.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">{farm.name}</h3>
                      <p className="text-sm text-gray-500">{farm.cropType}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(farm)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(farm.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{farmer?.name || 'Unknown Farmer'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{farm.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Crop className="w-4 h-4" />
                      <span>{farm.size} acres</span>
                    </div>
                    {farm.latitude && farm.longitude && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Navigation className="w-4 h-4" />
                        <span className="text-xs">{farm.latitude.toFixed(6)}, {farm.longitude.toFixed(6)}</span>
                      </div>
                    )}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        Processes: <span className="font-semibold">{processes.length}</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}