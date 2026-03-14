import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, MapPin, Activity, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getFarmers, getFarms, getProcesses } from '../lib/storage';
import type { Farmer, Farm, Process } from '../lib/storage';

export function Dashboard() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [processes, setProcesses] = useState<Process[]>([]);

  useEffect(() => {
    setFarmers(getFarmers());
    setFarms(getFarms());
    setProcesses(getProcesses());
  }, []);

  // Calculate statistics
  const totalFarmers = farmers.length;
  const totalFarms = farms.length;
  const totalProcesses = processes.length;
  const completedProcesses = processes.filter(p => p.status === 'completed').length;

  // Process status data for pie chart
  const statusData = [
    { name: 'Completed', value: processes.filter(p => p.status === 'completed').length },
    { name: 'In Progress', value: processes.filter(p => p.status === 'in-progress').length },
    { name: 'Planned', value: processes.filter(p => p.status === 'planned').length },
  ];

  // Process types data for bar chart
  const processTypes = ['planting', 'watering', 'fertilizing', 'weeding', 'harvesting', 'other'];
  const processTypeData = processTypes.map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    count: processes.filter(p => p.type === type).length,
  }));

  // Crop type distribution
  const cropTypes = farms.reduce((acc, farm) => {
    acc[farm.cropType] = (acc[farm.cropType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const cropTypeData = Object.entries(cropTypes).map(([name, value]) => ({ name, value }));

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Overview of your farm management system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Farmers</CardTitle>
            <Users className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFarmers}</div>
            <p className="text-xs text-gray-500 mt-1">Registered farmers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Farms</CardTitle>
            <MapPin className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFarms}</div>
            <p className="text-xs text-gray-500 mt-1">Active farms</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Processes</CardTitle>
            <Activity className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProcesses}</div>
            <p className="text-xs text-gray-500 mt-1">Farming activities</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
            <TrendingUp className="w-4 h-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProcesses}</div>
            <p className="text-xs text-gray-500 mt-1">Completed activities</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Process Types</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={processTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Process Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {cropTypeData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Crop Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cropTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Processes</CardTitle>
        </CardHeader>
        <CardContent>
          {processes.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No processes recorded yet</p>
          ) : (
            <div className="space-y-4">
              {processes
                .slice()
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((process) => (
                  <div key={process.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <p className="font-medium capitalize">{process.type}</p>
                      <p className="text-sm text-gray-500">{process.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">{new Date(process.date).toLocaleDateString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        process.status === 'completed' ? 'bg-green-100 text-green-700' :
                        process.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {process.status}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
