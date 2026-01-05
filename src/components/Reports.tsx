import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { Skeleton } from "./ui/skeleton";
import { 
  FileText, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Camera, 
  DollarSign,
  Calendar,
  Star,
  MapPin,
  Clock,
  Target
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  useAnalyticsOverview,
  useAnalyticsFinancial,
  useAnalyticsPerformance,
  useAnalyticsGeographic,
  useAnalyticsPredictive,
  useExportReport,
} from "../hooks/api/useAnalytics";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export function Reports() {
  const [timeRange, setTimeRange] = useState('12m');
  const [activeTab, setActiveTab] = useState('financial');

  // Fetch analytics data
  const { data: overviewData, isLoading: overviewLoading, error: overviewError } = useAnalyticsOverview();
  const { data: financialData, isLoading: financialLoading, error: financialError } = useAnalyticsFinancial();
  const { data: performanceData, isLoading: performanceLoading, error: performanceError } = useAnalyticsPerformance();
  const { data: geographicData, isLoading: geographicLoading, error: geographicError } = useAnalyticsGeographic();
  const { data: predictiveData, isLoading: predictiveLoading, error: predictiveError } = useAnalyticsPredictive();
  const { exportReport, isLoading: exportLoading } = useExportReport();

  // Transform financial data for charts
  const revenueChartData = useMemo(() => {
    if (!financialData?.revenueTrend) return [];
    return financialData.revenueTrend.map(item => ({
      month: item.period,
      revenue: item.value,
    }));
  }, [financialData]);

  const commissionChartData = useMemo(() => {
    if (!financialData?.commissionBreakdown) return [];
    return financialData.commissionBreakdown.map(item => ({
      month: item.period,
      commissions: item.value,
    }));
  }, [financialData]);

  // Transform performance data
  const iconPerformanceData = useMemo(() => {
    if (!performanceData?.tiers) return [];
    return performanceData.tiers.map(tier => ({
      tier: tier.tier.charAt(0).toUpperCase() + tier.tier.slice(1) + ' ICON',
      count: tier.iconCount,
      avgRating: tier.averageRating,
      bookings: tier.bookings,
      revenue: tier.revenue,
    }));
  }, [performanceData]);

  // Transform geographic data
  const geographicChartData = useMemo(() => {
    if (!geographicData?.regions) return [];
    return geographicData.regions.map(region => ({
      city: region.name,
      bookings: region.bookings,
      revenue: region.revenue,
    }));
  }, [geographicData]);

  // Handle export
  const handleExport = async () => {
    try {
      await exportReport({
        sections: ['financial', 'performance', 'geographic', 'predictive'],
        format: 'csv',
      });
    } catch (error) {
      // Error is already handled in the hook
    }
  };

  // Format currency
  const formatCurrency = (value: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Format large numbers
  const formatNumber = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  return (
    <div className="overflow-y-auto -mx-6 -my-6 px-6 py-6" style={{ height: 'calc(100vh - 5rem)', maxHeight: 'calc(100vh - 5rem)' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive business insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExport} disabled={exportLoading}>
            <Download className="h-4 w-4 mr-2" />
            {exportLoading ? 'Exporting...' : 'Export Report'}
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overviewLoading ? (
              <Skeleton className="h-9 w-24" />
            ) : overviewError ? (
              <div className="text-sm text-red-600">Error loading data</div>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {overviewData?.totalRevenue ? formatNumber(overviewData.totalRevenue.value) : 'N/A'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {overviewData?.totalRevenue.deltaPct !== undefined && (
                    <>
                      {overviewData.totalRevenue.deltaPct >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={overviewData.totalRevenue.deltaPct >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {overviewData.totalRevenue.deltaPct >= 0 ? '+' : ''}{overviewData.totalRevenue.deltaPct.toFixed(1)}%
                      </span>
                      <span className="text-muted-foreground">vs last period</span>
                    </>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Total Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overviewLoading ? (
              <Skeleton className="h-9 w-24" />
            ) : overviewError ? (
              <div className="text-sm text-red-600">Error loading data</div>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {overviewData?.totalBookings ? overviewData.totalBookings.value.toLocaleString() : 'N/A'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {overviewData?.totalBookings.deltaPct !== undefined && (
                    <>
                      {overviewData.totalBookings.deltaPct >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={overviewData.totalBookings.deltaPct >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {overviewData.totalBookings.deltaPct >= 0 ? '+' : ''}{overviewData.totalBookings.deltaPct.toFixed(1)}%
                      </span>
                      <span className="text-muted-foreground">vs last period</span>
                    </>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Average Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overviewLoading ? (
              <Skeleton className="h-9 w-24" />
            ) : overviewError ? (
              <div className="text-sm text-red-600">Error loading data</div>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {overviewData?.averageRating ? overviewData.averageRating.value.toFixed(1) : 'N/A'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {overviewData?.averageRating.delta !== undefined && (
                    <>
                      {overviewData.averageRating.delta >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={overviewData.averageRating.delta >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {overviewData.averageRating.delta >= 0 ? '+' : ''}{overviewData.averageRating.delta.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">vs last period</span>
                    </>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-purple-600" />
              Active ICONs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overviewLoading ? (
              <Skeleton className="h-9 w-24" />
            ) : overviewError ? (
              <div className="text-sm text-red-600">Error loading data</div>
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {overviewData?.activeIcons ? overviewData.activeIcons.value.toLocaleString() : 'N/A'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {overviewData?.activeIcons.delta !== undefined && (
                    <>
                      {overviewData.activeIcons.delta >= 0 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                      <span className={overviewData.activeIcons.delta >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {overviewData.activeIcons.delta >= 0 ? '+' : ''}{overviewData.activeIcons.delta}
                      </span>
                      <span className="text-muted-foreground">this period</span>
                    </>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="geographic">Geographic</TabsTrigger>
          <TabsTrigger value="predictive">Predictive</TabsTrigger>
        </TabsList>

        <TabsContent value="financial" className="space-y-6">
          {financialLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[300px] w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Commission Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[300px] w-full" />
                </CardContent>
              </Card>
            </div>
          ) : financialError ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-red-600">Error loading financial data: {financialError}</div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  {revenueChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={revenueChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']} />
                        <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Commission Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  {commissionChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={commissionChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Commission']} />
                        <Bar dataKey="commissions" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Financial Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {financialLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : financialError ? (
                <div className="text-red-600">Error loading summary</div>
              ) : financialData?.summary ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Platform Revenue</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.totalPlatformRevenue, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Commissions</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.totalCommissions, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>ICON Earnings</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.iconEarnings, financialData.summary.currency)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Average Booking Value</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.averageBookingValue, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payment Processing Fees</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.paymentProcessingFees, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Net Platform Revenue</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.netPlatformRevenue, financialData.summary.currency)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Refunds Issued</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.refundsIssued, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Disputed Transactions</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.disputedTransactions, financialData.summary.currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Outstanding Payouts</span>
                      <span className="font-medium">
                        {formatCurrency(financialData.summary.outstandingPayouts, financialData.summary.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground">No data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="operations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Booking Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Category data not available
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Booking Volume</CardTitle>
              </CardHeader>
              <CardContent>
                {financialLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : financialError ? (
                  <div className="h-[300px] flex items-center justify-center text-red-600">
                    Error loading booking data
                  </div>
                ) : revenueChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No booking data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Operational Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Avg Response Time</span>
                  </div>
                  <div className="text-2xl font-bold">12 mins</div>
                  <Progress value={85} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Booking Success Rate</span>
                  </div>
                  <div className="text-2xl font-bold">94%</div>
                  <Progress value={94} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Customer Retention</span>
                  </div>
                  <div className="text-2xl font-bold">78%</div>
                  <Progress value={78} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium">Avg Session Rating</span>
                  </div>
                  <div className="text-2xl font-bold">4.6/5</div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>ICON Performance by Tier</CardTitle>
            </CardHeader>
            <CardContent>
              {performanceLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : performanceError ? (
                <div className="text-red-600">Error loading performance data: {performanceError}</div>
              ) : (
                <div className="space-y-4">
                  {iconPerformanceData.length > 0 ? (
                    iconPerformanceData.map((tier, index) => (
                      <div key={tier.tier} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-medium">{tier.tier}</h3>
                          <Badge variant={index === 0 ? 'default' : index === 1 ? 'secondary' : 'outline'}>
                            {tier.count} ICONs
                          </Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <div className="text-sm text-muted-foreground">Avg Rating</div>
                            <div className="text-xl font-bold">{tier.avgRating.toFixed(1)}</div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">Bookings</div>
                            <div className="text-xl font-bold">{tier.bookings}</div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">Revenue</div>
                            <div className="text-xl font-bold">${tier.revenue.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground">No performance data available</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing ICONs</CardTitle>
              </CardHeader>
              <CardContent>
                {performanceLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : performanceError ? (
                  <div className="text-red-600">Error loading top icons</div>
                ) : (
                  <div className="space-y-3">
                    {performanceData?.topIcons && performanceData.topIcons.length > 0 ? (
                      performanceData.topIcons.map((icon, index) => (
                        <div key={icon.name} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-medium">{icon.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {icon.rating} ★ • {icon.bookings} bookings
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">${icon.revenue.toLocaleString()}</div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground">No top icons data available</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                {performanceLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : performanceError ? (
                  <div className="text-red-600">Error loading trends</div>
                ) : (
                  <div className="space-y-4">
                    {performanceData?.trends && performanceData.trends.length > 0 ? (
                      performanceData.trends.map((trend) => (
                        <div key={trend.key} className="flex justify-between items-center">
                          <span>{trend.label}</span>
                          <div className="flex items-center gap-2">
                            {trend.trendDirection === 'up' ? (
                              <TrendingUp className="h-4 w-4 text-green-600" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-red-600" />
                            )}
                            <span>
                              {trend.value}
                              {trend.unit}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground">No trends data available</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="geographic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Geographic Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {geographicLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : geographicError ? (
                <div className="text-red-600">Error loading geographic data: {geographicError}</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {geographicData?.regions && geographicData.regions.length > 0 ? (
                    geographicData.regions.map((region) => (
                      <div key={region.regionId} className="border rounded-lg p-4">
                        <h3 className="font-medium mb-2">{region.name}</h3>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Bookings</span>
                            <span className="font-medium">{region.bookings}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Revenue</span>
                            <span className="font-medium">
                              {formatCurrency(region.revenue, region.currency)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Avg Booking Value</span>
                            <span className="font-medium">
                              {formatCurrency(region.averageBookingValue, region.currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground">No geographic data available</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>City Rankings by Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                {geographicLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : geographicError ? (
                  <div className="text-red-600">Error loading chart</div>
                ) : geographicChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={geographicChartData} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="city" type="category" width={80} />
                      <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']} />
                      <Bar dataKey="revenue" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Market Expansion Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                {predictiveLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : predictiveError ? (
                  <div className="text-red-600">Error loading expansion data</div>
                ) : (
                  <div className="space-y-4">
                    {predictiveData?.marketExpansion && predictiveData.marketExpansion.length > 0 ? (
                      predictiveData.marketExpansion.map((opportunity) => (
                        <div key={opportunity.cityId} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <div className="font-medium">{opportunity.city}</div>
                            <div className="text-sm text-muted-foreground">
                              Population: {opportunity.population.toLocaleString()}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge 
                              variant={
                                opportunity.demandLevel === 'high' ? 'default' : 
                                opportunity.demandLevel === 'medium' ? 'secondary' : 'outline'
                              }
                            >
                              {opportunity.demandLevel.charAt(0).toUpperCase() + opportunity.demandLevel.slice(1)}
                            </Badge>
                            <div className="text-sm text-muted-foreground mt-1">
                              Demand: {opportunity.demandPct}%
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground">No expansion data available</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="predictive" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Forecast</CardTitle>
              </CardHeader>
              <CardContent>
                {predictiveLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : predictiveError ? (
                  <div className="text-red-600">Error loading forecast</div>
                ) : predictiveData?.revenueForecast ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold">
                        {formatCurrency(predictiveData.revenueForecast.predicted, predictiveData.revenueForecast.currency)}
                      </div>
                      <div className="text-muted-foreground">Predicted next month revenue</div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Conservative estimate</span>
                        <span className="font-medium">
                          {formatCurrency(predictiveData.revenueForecast.conservative, predictiveData.revenueForecast.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Optimistic estimate</span>
                        <span className="font-medium">
                          {formatCurrency(predictiveData.revenueForecast.optimistic, predictiveData.revenueForecast.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Confidence level</span>
                        <span className="font-medium">{predictiveData.revenueForecast.confidencePct}%</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">No forecast data available</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth Projections</CardTitle>
              </CardHeader>
              <CardContent>
                {predictiveLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : predictiveError ? (
                  <div className="text-red-600">Error loading projections</div>
                ) : (
                  <div className="space-y-4">
                    {predictiveData?.growthProjections && predictiveData.growthProjections.length > 0 ? (
                      predictiveData.growthProjections.map((projection) => (
                        <div key={projection.key}>
                          <div className="flex justify-between mb-2">
                            <span>{projection.label}</span>
                            <span className="font-medium">+{projection.valuePct}%</span>
                          </div>
                          <Progress value={projection.valuePct} className="h-2" />
                        </div>
                      ))
                    ) : (
                      <div className="text-muted-foreground">No projections data available</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Strategic Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              {predictiveLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : predictiveError ? (
                <div className="text-red-600">Error loading recommendations</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Growth Opportunities</h3>
                    <div className="space-y-3">
                      {predictiveData?.recommendations && predictiveData.recommendations.length > 0 ? (
                        predictiveData.recommendations
                          .filter(rec => rec.category === 'growth')
                          .map((rec, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="font-medium text-green-600">{rec.title}</div>
                              <div className="text-sm text-muted-foreground">{rec.description}</div>
                            </div>
                          ))
                      ) : (
                        <div className="text-muted-foreground">No growth recommendations available</div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-medium">Risk Mitigation</h3>
                    <div className="space-y-3">
                      {predictiveData?.recommendations && predictiveData.recommendations.length > 0 ? (
                        predictiveData.recommendations
                          .filter(rec => rec.category === 'risk')
                          .map((rec, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="font-medium text-orange-600">{rec.title}</div>
                              <div className="text-sm text-muted-foreground">{rec.description}</div>
                            </div>
                          ))
                      ) : (
                        <div className="text-muted-foreground">No risk recommendations available</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}