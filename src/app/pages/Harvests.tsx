import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Calendar, Package, DollarSign, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { getHarvests, saveHarvest, deleteHarvest, getFarms, getFarmById } from '../lib/storage';
import type { Harvest, Farm } from '../lib/storage';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function Harvests() {
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHarvest, setEditingHarvest] = useState<Harvest | null>(null);
  const [formData, setFormData] = useState({
    farmId: '',
    cropType: '',
    harvestDate: '',
    quantity: '',
    unit: 'kg' as 'kg' | 'tons' | 'bags',
    quality: 'good' as 'excellent' | 'good' | 'fair' | 'poor',
    pricePerUnit: '',
    notes: '',
  });

  useEffect(() => {
    loadHarvests();
    setFarms(getFarms());
  }, []);

  const loadHarvests = () => {
    setHarvests(getHarvests());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.farmId) {
      toast.error('Please select a farm');
      return;
    }

    const quantity = parseFloat(formData.quantity);
    const pricePerUnit = formData.pricePerUnit ? parseFloat(formData.pricePerUnit) : undefined;
    const totalValue = pricePerUnit ? quantity * pricePerUnit : undefined;

    const harvest: Harvest = {
      id: editingHarvest?.id || Date.now().toString(),
      farmId: formData.farmId,
      cropType: formData.cropType,
      harvestDate: formData.harvestDate,
      quantity,
      unit: formData.unit,
      quality: formData.quality,
      pricePerUnit,
      totalValue,
      notes: formData.notes,
    };

    saveHarvest(harvest);
    loadHarvests();
    setIsDialogOpen(false);
    resetForm();
    toast.success(editingHarvest ? 'Harvest updated successfully' : 'Harvest recorded successfully');
  };

  const handleEdit = (harvest: Harvest) => {
    setEditingHarvest(harvest);
    setFormData({
      farmId: harvest.farmId,
      cropType: harvest.cropType,
      harvestDate: harvest.harvestDate.split('T')[0],
      quantity: harvest.quantity.toString(),
      unit: harvest.unit,
      quality: harvest.quality,
      pricePerUnit: harvest.pricePerUnit?.toString() || '',
      notes: harvest.notes || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this harvest record?')) {
      deleteHarvest(id);
      loadHarvests();
      toast.success('Harvest deleted successfully');
    }
  };

  const resetForm = () => {
    setFormData({ 
      farmId: '', 
      cropType: '', 
      harvestDate: '', 
      quantity: '', 
      unit: 'kg', 
      quality: 'good',
      pricePerUnit: '',
      notes: '' 
    });
    setEditingHarvest(null);
  };

  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      resetForm();
    }
  };

  const handleFarmChange = (farmId: string) => {
    const farm = getFarmById(farmId);
    setFormData({ 
      ...formData, 
      farmId,
      cropType: farm?.cropType || formData.cropType
    });
  };

  // Calculate statistics
  const totalQuantity = harvests.reduce((sum, h) => {
    if (h.unit === 'tons') return sum + (h.quantity * 1000);
    if (h.unit === 'bags') return sum + (h.quantity * 50);
    return sum + h.quantity;
  }, 0);

  const totalValue = harvests.reduce((sum, h) => sum + (h.totalValue || 0), 0);
  const avgQuality = harvests.length > 0 
    ? harvests.filter(h => h.quality === 'excellent' || h.quality === 'good').length / harvests.length * 100
    : 0;

  // Chart data - harvests by crop type
  const cropData = harvests.reduce((acc, harvest) => {
    const existing = acc.find(item => item.crop === harvest.cropType);
    const quantityInKg = harvest.unit === 'tons' ? harvest.quantity * 1000 :
                         harvest.unit === 'bags' ? harvest.quantity * 50 :
                         harvest.quantity;
    if (existing) {
      existing.quantity += quantityInKg;
    } else {
      acc.push({ crop: harvest.cropType, quantity: quantityInKg });
    }
    return acc;
  }, [] as { crop: string; quantity: number }[]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-gray-900">Harvest Records</h2>
          <p className="text-gray-500 mt-1">Track and manage harvest data</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Record Harvest
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingHarvest ? 'Edit Harvest' : 'Record New Harvest'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="farm">Farm</Label>
                  <Select value={formData.farmId} onValueChange={handleFarmChange} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select farm" />
                    </SelectTrigger>
                    <SelectContent>
                      {farms.map((farm) => (
                        <SelectItem key={farm.id} value={farm.id}>
                          {farm.name} - {farm.cropType}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="harvestDate">Harvest Date</Label>
                  <Input
                    id="harvestDate"
                    type="date"
                    value={formData.harvestDate}
                    onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="quality">Quality</Label>
                  <Select value={formData.quality} onValueChange={(value: any) => setFormData({ ...formData, quality: value })} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    step="0.01"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={formData.unit} onValueChange={(value: any) => setFormData({ ...formData, unit: value })} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="tons">Tons</SelectItem>
                      <SelectItem value="bags">Bags</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="pricePerUnit">Price per Unit ($)</Label>
                  <Input
                    id="pricePerUnit"
                    type="number"
                    step="0.01"
                    value={formData.pricePerUnit}
                    onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional information about the harvest"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => handleDialogChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                  {editingHarvest ? 'Update' : 'Record'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Harvests</CardTitle>
            <Package className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{harvests.length}</div>
            <p className="text-xs text-gray-500 mt-1">Harvest records</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Quantity</CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuantity.toFixed(0)} kg</div>
            <p className="text-xs text-gray-500 mt-1">Total harvested</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Value</CardTitle>
            <DollarSign className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
            <p className="text-xs text-gray-500 mt-1">Revenue generated</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Quality Rate</CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgQuality.toFixed(0)}%</div>
            <p className="text-xs text-gray-500 mt-1">Good/Excellent quality</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      {cropData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Harvest by Crop Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cropData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="crop" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantity" fill="#10b981" name="Quantity (kg)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Harvests Table */}
      {harvests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No harvest records yet. Click "Record Harvest" to add one.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Farm</TableHead>
                  <TableHead>Crop Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Quality</TableHead>
                  <TableHead>Price/Unit</TableHead>
                  <TableHead>Total Value</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {harvests
                  .sort((a, b) => new Date(b.harvestDate).getTime() - new Date(a.harvestDate).getTime())
                  .map((harvest) => {
                    const farm = getFarmById(harvest.farmId);
                    return (
                      <TableRow key={harvest.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{farm?.name || 'Unknown Farm'}</p>
                            <p className="text-sm text-gray-500">{farm?.location}</p>
                          </div>
                        </TableCell>
                        <TableCell>{harvest.cropType}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            {new Date(harvest.harvestDate).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          {harvest.quantity} {harvest.unit}
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            harvest.quality === 'excellent' ? 'bg-green-100 text-green-700' :
                            harvest.quality === 'good' ? 'bg-blue-100 text-blue-700' :
                            harvest.quality === 'fair' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {harvest.quality}
                          </span>
                        </TableCell>
                        <TableCell>
                          {harvest.pricePerUnit ? `$${harvest.pricePerUnit.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell>
                          {harvest.totalValue ? `$${harvest.totalValue.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(harvest)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(harvest.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
