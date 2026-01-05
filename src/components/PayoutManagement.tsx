import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { Skeleton } from "./ui/skeleton";
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Calendar,
  Download,
  Send,
  RefreshCw,
  CreditCard,
  TrendingUp,
  Filter,
  Search
} from "lucide-react";
import { toast } from "sonner";
import { payoutsService, Payout } from "../lib/api/payouts";

interface PayoutSchedule {
  iconId: string;
  iconName: string;
  totalEarnings: number;
  availableBalance: number;
  nextPayoutDate: string;
  frequency: 'weekly' | 'monthly';
}


const mockSchedules: PayoutSchedule[] = [
  {
    iconId: 'ICON-001',
    iconName: 'Alex Thompson',
    totalEarnings: 8400,
    availableBalance: 2100,
    nextPayoutDate: '2024-01-22',
    frequency: 'weekly'
  },
  {
    iconId: 'ICON-002',
    iconName: 'Maria Garcia',
    totalEarnings: 6300,
    availableBalance: 1575,
    nextPayoutDate: '2024-01-29',
    frequency: 'weekly'
  }
];

export function PayoutManagement() {
  const [schedules] = useState<PayoutSchedule[]>(mockSchedules);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);
  const [summary, setSummary] = useState({
    pending: { totalAmount: 0, iconCount: 0 },
    processing: { totalAmount: 0, count: 0 },
    completedToday: { totalAmount: 0, count: 0 },
    failed: { count: 0 },
  });
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [isLoadingPayouts, setIsLoadingPayouts] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      processing: { color: 'bg-blue-100 text-blue-800', icon: RefreshCw },
      completed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { color: 'bg-red-100 text-red-800', icon: XCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Badge className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTierBadge = (tier: string) => {
    const tierColors: Record<string, string> = {
      'Elite ICON': 'bg-purple-100 text-purple-800',
      'Trusted ICON': 'bg-blue-100 text-blue-800',
      'Rising ICON': 'bg-green-100 text-green-800',
      'standard': 'bg-gray-100 text-gray-800',
      'premium': 'bg-blue-100 text-blue-800',
      'elite': 'bg-purple-100 text-purple-800',
    };

    const displayTier = tier.charAt(0).toUpperCase() + tier.slice(1);

    return (
      <Badge className={tierColors[tier] || 'bg-gray-100 text-gray-800'}>
        {displayTier}
      </Badge>
    );
  };

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);


  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setIsLoadingSummary(true);
        const data = await payoutsService.getSummary();
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch payout summary:", error);
        // Keep default values on error
      } finally {
        setIsLoadingSummary(false);
      }
    };

    fetchSummary();
  }, []);

  const [allPayouts, setAllPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        setIsLoadingPayouts(true);
        const params: any = {};
        if (statusFilter !== 'all') {
          params.status = statusFilter;
        }
        // Fetch all payouts for frontend filtering (use a large page size)
        params.page = 1;
        params.pageSize = 1000; // Fetch a large batch for frontend filtering

        const response = await payoutsService.getPayouts(params);
        setAllPayouts(response.data);
      } catch (error) {
        console.error("Failed to fetch payouts:", error);
      } finally {
        setIsLoadingPayouts(false);
      }
    };

    fetchPayouts();
  }, [statusFilter]);

  // Filter payouts on frontend based on search term
  const filteredPayouts = React.useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return allPayouts;
    }

    const searchLower = debouncedSearchTerm.toLowerCase().trim();
    return allPayouts.filter((payout) => {
      const iconName = payout.icon.name.toLowerCase();
      const payoutCode = payout.code.toLowerCase();
      const bankAccount = payout.bankAccount.masked.toLowerCase();
      
      return (
        iconName.includes(searchLower) ||
        payoutCode.includes(searchLower) ||
        bankAccount.includes(searchLower)
      );
    });
  }, [allPayouts, debouncedSearchTerm]);

  // Paginate filtered results
  const paginatedPayouts = React.useMemo(() => {
    const startIndex = (pagination.page - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    return filteredPayouts.slice(startIndex, endIndex);
  }, [filteredPayouts, pagination.page, pagination.pageSize]);

  // Update pagination when filtered results change
  useEffect(() => {
    setPagination(prev => {
      const totalPages = Math.ceil(filteredPayouts.length / prev.pageSize);
      // If current page is beyond available pages, reset to page 1
      const newPage = prev.page > totalPages && totalPages > 0 ? 1 : prev.page;
      
      return {
        ...prev,
        totalItems: filteredPayouts.length,
        totalPages,
        page: newPage,
      };
    });
  }, [filteredPayouts.length, pagination.pageSize]);

  // Reset to page 1 when search term or status filter changes
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [debouncedSearchTerm, statusFilter]);

  const processPayout = async (payout: Payout) => {
    try {
      await payoutsService.processPayout(payout.code);
      toast.success(`Payout ${payout.code} is being processed`);
      
      // Refresh the payouts list
      const params: any = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      params.page = 1;
      params.pageSize = 1000;

      const response = await payoutsService.getPayouts(params);
      setAllPayouts(response.data);

      // Refresh summary
      const summaryData = await payoutsService.getSummary();
      setSummary(summaryData);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to process payout';
      toast.error(errorMessage);
      console.error("Failed to process payout:", error);
    }
  };

  const retryPayout = async (payout: Payout) => {
    try {
      await payoutsService.retryPayout(payout.code);
      toast.success(`Payout ${payout.code} retry initiated`);
      
      // Refresh the payouts list
      const params: any = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      params.page = 1;
      params.pageSize = 1000;

      const response = await payoutsService.getPayouts(params);
      setAllPayouts(response.data);

      // Refresh summary
      const summaryData = await payoutsService.getSummary();
      setSummary(summaryData);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to retry payout';
      toast.error(errorMessage);
      console.error("Failed to retry payout:", error);
    }
  };

  return (
    <div className="overflow-y-auto -mx-6 -my-6 px-6 py-6" style={{ height: 'calc(100vh - 5rem)', maxHeight: 'calc(100vh - 5rem)' }}>      

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              Pending Payouts 
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-9 w-24" />
            ) : (
              <div className="text-3xl font-bold">${summary.pending.totalAmount.toLocaleString()}</div>
            )}
            {isLoadingSummary ? (
              <Skeleton className="h-4 w-20 mt-2" />
            ) : (
              <p className="text-muted-foreground">
                {summary.pending.iconCount} ICON{summary.pending.iconCount !== 1 ? 's' : ''}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-600" />
              Processing
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-9 w-24" />
            ) : (
              <div className="text-3xl font-bold">${summary.processing.totalAmount.toLocaleString()}</div>
            )}
            {isLoadingSummary ? (
              <Skeleton className="h-4 w-20 mt-2" />
            ) : (
              <p className="text-muted-foreground">
                {summary.processing.count} in progress
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Completed Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-9 w-24" />
            ) : (
              <div className="text-3xl font-bold">${summary.completedToday.totalAmount.toLocaleString()}</div>
            )}
            {isLoadingSummary ? (
              <Skeleton className="h-4 w-20 mt-2" />
            ) : (
              <p className="text-muted-foreground">
                {summary.completedToday.count} successful
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Failed Payouts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-9 w-8" />
            ) : (
              <div className="text-3xl font-bold">{summary.failed.count}</div>
            )}
            <p className="text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="payouts" className="space-y-6">
        <TabsList>
          <TabsTrigger value="payouts">Recent Payouts</TabsTrigger>
          <TabsTrigger value="schedule">Payout Schedule</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="payouts" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by ICON name or payout ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Failed Payouts Alert */}
          {!isLoadingPayouts && filteredPayouts.some(p => p.status === 'failed') && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                There are {filteredPayouts.filter(p => p.status === 'failed').length} failed payout{filteredPayouts.filter(p => p.status === 'failed').length !== 1 ? 's' : ''} that require immediate attention.
              </AlertDescription>
            </Alert>
          )}

          {/* Payouts Table */}
          <Card style={{ height: '600px', overflow: 'hidden' }}>
            <CardHeader>
              <CardTitle>
                Payouts {!isLoadingPayouts && `(${pagination.totalItems})`}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[550px] overflow-y-auto">
                <div className="p-6">
                  <Table>
                    <TableHeader className="sticky top-0 z-10 bg-background">
                      <TableRow>
                        <TableHead className="bg-background">ICON</TableHead>
                        <TableHead className="bg-background">Amount</TableHead>
                        <TableHead className="bg-background">Status</TableHead>
                        <TableHead className="bg-background">Request Date</TableHead>
                        <TableHead className="bg-background">Bank Account</TableHead>
                        <TableHead className="bg-background">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                  {isLoadingPayouts ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                      </TableRow>
                    ))
                  ) : paginatedPayouts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {debouncedSearchTerm ? 'No payouts match your search' : 'No payouts found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedPayouts.map((payout) => (
                      <TableRow key={payout.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>
                                {payout.icon.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{payout.icon.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {getTierBadge(payout.icon.tier)}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">${payout.grossAmount.toLocaleString()}</div>
                            <div className="text-sm text-muted-foreground">
                              Net: ${payout.netAmount.toFixed(2)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(payout.status)}</TableCell>
                        <TableCell>{new Date(payout.requestDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CreditCard className="h-4 w-4 text-muted-foreground" />
                            <span>{payout.bankAccount.masked}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedPayout(payout)}
                                >
                                  View
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Payout Details - {payout.code}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <label className="text-sm font-medium">Payout Code</label>
                                      <p>{payout.code}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Status</label>
                                      <div>{getStatusBadge(payout.status)}</div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">ICON</label>
                                      <p>{payout.icon.name}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Tier</label>
                                      <div>{getTierBadge(payout.icon.tier)}</div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Gross Amount</label>
                                      <p>${payout.grossAmount.toLocaleString()} {payout.currency}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Processing Fee</label>
                                      <p>${payout.processingFee.toFixed(2)}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Net Amount</label>
                                      <p className="font-medium">${payout.netAmount.toFixed(2)}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Bank Account</label>
                                      <p>{payout.bankAccount.masked}</p>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium">Request Date</label>
                                      <p>{new Date(payout.requestDate).toLocaleString()}</p>
                                    </div>
                                    {payout.completedDate && (
                                      <div>
                                        <label className="text-sm font-medium">Completed Date</label>
                                        <p>{new Date(payout.completedDate).toLocaleString()}</p>
                                      </div>
                                    )}
                                  </div>

                                  <div>
                                    <label className="text-sm font-medium">Related Bookings</label>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {payout.relatedBookings.map(id => (
                                        <Badge key={id} variant="outline">{id}</Badge>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="flex gap-2 pt-4 border-t">
                                    {payout.status === 'pending' && (
                                      <Button onClick={() => processPayout(payout)}>
                                        Process Payout
                                      </Button>
                                    )}
                                    {payout.status === 'failed' && (
                                      <Button onClick={() => retryPayout(payout)}>
                                        Retry Payout
                                      </Button>
                                    )}
                                    <Button variant="outline">
                                      <Download className="h-4 w-4 mr-2" />
                                      Download Receipt
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>

                            {payout.status === 'pending' && (
                              <Button 
                                size="sm" 
                                onClick={() => processPayout(payout)}
                              >
                                Process
                              </Button>
                            )}
                            {payout.status === 'failed' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => retryPayout(payout)}
                              >
                                Retry
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
                </div>
              </div>
              {!isLoadingPayouts && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Showing {((pagination.page - 1) * pagination.pageSize) + 1} to {Math.min(pagination.page * pagination.pageSize, pagination.totalItems)} of {pagination.totalItems} payouts
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1 || isLoadingPayouts}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                      disabled={pagination.page >= pagination.totalPages || isLoadingPayouts}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Payouts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {schedules.map((schedule) => (
                  <div key={schedule.iconId} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {schedule.iconName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{schedule.iconName}</div>
                          <div className="text-sm text-muted-foreground">
                            {schedule.frequency} payouts
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          ${schedule.availableBalance.toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Next: {new Date(schedule.nextPayoutDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Available Balance</span>
                        <span>${schedule.availableBalance.toLocaleString()}</span>
                      </div>
                      <Progress 
                        value={(schedule.availableBalance / schedule.totalEarnings) * 100} 
                        className="h-2"
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        Total Earnings: ${schedule.totalEarnings.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Payout Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Average Payout Amount</span>
                    <span className="font-medium">$1,845</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Processing Time</span>
                    <span className="font-medium">1.2 days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Success Rate</span>
                    <span className="font-medium">96.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Fees Collected</span>
                    <span className="font-medium">$8.75</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payout Volume by Tier</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { tier: 'Elite ICON', amount: 6000, count: 2 },
                    { tier: 'Trusted ICON', amount: 3350, count: 2 },
                    { tier: 'Rising ICON', amount: 875, count: 1 }
                  ].map((item) => (
                    <div key={item.tier} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{item.tier}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.count} payout{item.count !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">${item.amount.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">
                          Avg: ${Math.round(item.amount / item.count).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Payout Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">$24.6K</div>
                  <div className="text-sm text-muted-foreground">This Month</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">$22.1K</div>
                  <div className="text-sm text-muted-foreground">Last Month</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">+11.3%</div>
                  <div className="text-sm text-muted-foreground">Growth</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">47</div>
                  <div className="text-sm text-muted-foreground">Total Payouts</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Payout Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Minimum Payout Amount</label>
                  <Input defaultValue="25" type="number" />
                </div>
                <div>
                  <label className="text-sm font-medium">Processing Fee</label>
                  <Input defaultValue="0.25" type="number" step="0.01" />
                </div>
                <div>
                  <label className="text-sm font-medium">Default Schedule</label>
                  <Select defaultValue="weekly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Auto-process threshold</label>
                  <Input defaultValue="1000" type="number" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Email on failed payouts</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Daily payout summary</label>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Weekly reports</label>
                  <input type="checkbox" />
                </div>
                <div>
                  <label className="text-sm font-medium">Alert threshold</label>
                  <Input defaultValue="5000" type="number" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Bulk Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button>
                  <Send className="h-4 w-4 mr-2" />
                  Process All Pending
                </Button>
                <Button variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry All Failed
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export All Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}