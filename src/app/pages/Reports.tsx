import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Download, TrendingUp, Users, MapPin, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { getFarmers, getFarms, getProcesses, getFarmerById, getFarmById } from '../lib/storage';
import type { Farmer, Farm, Process } from '../lib/storage';

export function Reports() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [processes, setProcesses] = useState<Process[]>([]);

  useEffect(() => {
    setFarmers(getFarmers());
    setFarms(getFarms());
    setProcesses(getProcesses());
  }, []);

  // Generate monthly activity data
  const monthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map((month, index) => {
      const monthProcesses = processes.filter(p => {
        const date = new Date(p.date);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      });

      return {
        month,
        processes: monthProcesses.length,
        completed: monthProcesses.filter(p => p.status === 'completed').length,
      };
    });
  };

  // Farm productivity report
  const farmProductivityData = farms.map(farm => {
    const farmProcesses = processes.filter(p => p.farmId === farm.id);
    const completedProcesses = farmProcesses.filter(p => p.status === 'completed').length;
    
    return {
      farmName: farm.name,
      cropType: farm.cropType,
      totalProcesses: farmProcesses.length,
      completed: completedProcesses,
      farmer: getFarmerById(farm.farmerId)?.name || 'Unknown',
      size: farm.size,
    };
  });

  // Farmer activity report
  const farmerActivityData = farmers.map(farmer => {
    const farmerFarms = farms.filter(f => f.farmerId === farmer.id);
    const farmerProcesses = processes.filter(p => 
      farmerFarms.some(f => f.id === p.farmId)
    );
    
    return {
      farmerName: farmer.name,
      farms: farmerFarms.length,
      processes: farmerProcesses.length,
      completed: farmerProcesses.filter(p => p.status === 'completed').length,
    };
  });

  const exportToCSV = () => {
    const csvContent = [
      ['Farm Report'],
      ['Farm Name', 'Crop Type', 'Farmer', 'Size (acres)', 'Total Processes', 'Completed'],
      ...farmProductivityData.map(row => [
        row.farmName,
        row.cropType,
        row.farmer,
        row.size,
        row.totalProcesses,
        row.completed,
      ]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `farm-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const totalSize = farms.reduce((sum, farm) => sum + farm.size, 0);
  const avgProcessesPerFarm = farms.length > 0 ? processes.length / farms.length : 0;
  const completionRate = processes.length > 0 
    ? (processes.filter(p => p.status === 'completed').length / processes.length) * 100 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-gray-900">Reports & Analytics</h2>
          <p className="text-gray-500 mt-1">Comprehensive overview of farming operations</p>
        </div>
        <Button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Farmers</CardTitle>
            <Users className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmers.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Farm Area</CardTitle>
            <MapPin className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSize.toFixed(2)} acres</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Avg. Processes/Farm</CardTitle>
            <Activity className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgProcessesPerFarm.toFixed(1)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completion Rate</CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Activity Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="processes" stroke="#3b82f6" name="Total Processes" />
              <Line type="monotone" dataKey="completed" stroke="#10b981" name="Completed" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Farm Productivity */}
      <Card>
        <CardHeader>
          <CardTitle>Farm Productivity Report</CardTitle>
        </CardHeader>
        <CardContent>
          {farmProductivityData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No farm data available</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Farm Name</TableHead>
                  <TableHead>Crop Type</TableHead>
                  <TableHead>Farmer</TableHead>
                  <TableHead>Size (acres)</TableHead>
                  <TableHead>Total Processes</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Completion Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {farmProductivityData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{row.farmName}</TableCell>
                    <TableCell>{row.cropType}</TableCell>
                    <TableCell>{row.farmer}</TableCell>
                    <TableCell>{row.size}</TableCell>
                    <TableCell>{row.totalProcesses}</TableCell>
                    <TableCell>{row.completed}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        row.totalProcesses === 0 ? 'bg-gray-100 text-gray-700' :
                        (row.completed / row.totalProcesses) > 0.7 ? 'bg-green-100 text-green-700' :
                        (row.completed / row.totalProcesses) > 0.4 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {row.totalProcesses === 0 ? '0%' : `${((row.completed / row.totalProcesses) * 100).toFixed(0)}%`}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Farmer Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Farmer Activity Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {farmerActivityData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No farmer data available</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={farmerActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="farmerName" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="farms" fill="#3b82f6" name="Farms" />
                <Bar dataKey="processes" fill="#10b981" name="Processes" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
