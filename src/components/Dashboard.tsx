import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Users, Camera, Calendar, DollarSign, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";
import { useDashboard } from "../hooks/api/useDashboard";

const monthlyRevenue = [
  { month: 'Jan', revenue: 85000, bookings: 340 },
  { month: 'Feb', revenue: 92000, bookings: 380 },
  { month: 'Mar', revenue: 98000, bookings: 420 },
  { month: 'Apr', revenue: 105000, bookings: 460 },
  { month: 'May', revenue: 112000, bookings: 495 },
  { month: 'Jun', revenue: 125000, bookings: 520 },
];

const categoryData = [
  { name: 'Hanging Out', value: 32, color: '#8884d8' },
  { name: 'Lifestyle', value: 28, color: '#82ca9d' },
  { name: 'Social Media Content', value: 25, color: '#ffc658' },
  { name: 'Travel & Tourism', value: 15, color: '#ff7c7c' },
];

// Helper function to format numbers with commas
const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

// Helper function to format currency
const formatCurrency = (value: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Helper function to format percentage change
const formatPercentageChange = (change: number): { display: string; isPositive: boolean } => {
  const isPositive = change >= 0;
  const sign = isPositive ? '+' : '';
  return {
    display: `${sign}${change.toFixed(1)}%`,
    isPositive,
  };
};

// Helper function to format last updated time
const formatLastUpdated = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins === 1) return '1 minute ago';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours === 1) return '1 hour ago';
  if (diffHours < 24) return `${diffHours} hours ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1 day ago';
  return `${diffDays} days ago`;
};

export function Dashboard() {
  const { data, isLoading, error } = useDashboard();

  if (error || (!isLoading && !data)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Dashboard Overview</h1>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              {error || 'Failed to load dashboard data'}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate percentage changes only when data is available
  const totalUsersChange = data ? formatPercentageChange(data.total_users.change_percentage_vs_last_month) : null;
  const activeIconsChange = data ? formatPercentageChange(data.active_icons.change_percentage_vs_last_month) : null;
  const monthlyBookingsChange = data ? formatPercentageChange(data.monthly_bookings.change_percentage_vs_last_month) : null;
  const revenueChange = data ? formatPercentageChange(data.revenue_this_month.change_percentage_vs_last_month) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard Overview</h1>
        {data && (
          <Badge variant="outline" className="px-3 py-1">
            Last updated: {formatLastUpdated(data.last_updated_at)}
          </Badge>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
          </>
        ) : data && totalUsersChange && activeIconsChange && monthlyBookingsChange && revenueChange ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(data.total_users.value)}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={`${totalUsersChange.isPositive ? 'text-green-600' : 'text-red-600'} flex items-center gap-1`}>
                    {totalUsersChange.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {totalUsersChange.display}
                  </span>
                  from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active ICONs</CardTitle>
                <Camera className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(data.active_icons.value)}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={`${activeIconsChange.isPositive ? 'text-green-600' : 'text-red-600'} flex items-center gap-1`}>
                    {activeIconsChange.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {activeIconsChange.display}
                  </span>
                  from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(data.monthly_bookings.value)}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={`${monthlyBookingsChange.isPositive ? 'text-green-600' : 'text-red-600'} flex items-center gap-1`}>
                    {monthlyBookingsChange.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {monthlyBookingsChange.display}
                  </span>
                  from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue (This Month)</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(data.revenue_this_month.value, data.revenue_this_month.currency)}</div>
                <p className="text-xs text-muted-foreground">
                  <span className={`${revenueChange.isPositive ? 'text-green-600' : 'text-red-600'} flex items-center gap-1`}>
                    {revenueChange.isPositive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {revenueChange.display}
                  </span>
                  from last month
                </p>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue & Bookings Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="bookings" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Booking Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 mt-4">
              {categoryData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Platform Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">Dispute reported for booking #12847</p>
                <p className="text-xs text-muted-foreground">2 minutes ago - Requires admin attention</p>
              </div>
              <Badge variant="secondary">Urgent</Badge>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">Payout approved for Sarah Chen - $2,847</p>
                <p className="text-xs text-muted-foreground">5 minutes ago</p>
              </div>
              <Badge variant="outline">Completed</Badge>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-medium">New ICON application from Mike Rodriguez</p>
                <p className="text-xs text-muted-foreground">12 minutes ago</p>
              </div>
              <Badge variant="outline">Pending Review</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}