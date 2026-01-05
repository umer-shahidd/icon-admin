import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Search, Filter, MoreHorizontal, RefreshCw, AlertCircle, CheckCircle, XCircle, DollarSign } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Skeleton } from "./ui/skeleton";
import { transactionsService, Transaction } from "../lib/api/transactions";

export function TransactionManagement() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    pendingPayouts: 0,
    disputedAmount: 0,
    successRate: 0,
  });
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 1,
  });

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
        const data = await transactionsService.getSummary();
        console.log("data", data);
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch transaction summary:", error);
        // Keep default values on error
      } finally {
        setIsLoadingSummary(false);
      }
    };

    fetchSummary();
  }, []);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setIsLoadingTransactions(true);
        const params: any = {};
        if (typeFilter !== "all") {
          params.type = typeFilter;
        }
        if (statusFilter !== "all") {
          params.status = statusFilter;
        }
        if (debouncedSearchTerm) {
          params.search = debouncedSearchTerm;
        }
        const response = await transactionsService.getTransactions(params);
        setTransactions(response.data);
        setPagination({
          page: response.page,
          pageSize: response.pageSize,
          totalItems: response.totalItems,
          totalPages: response.totalPages,
        });
      } catch (error) {
        console.error("Failed to fetch transactions:", error);
      } finally {
        setIsLoadingTransactions(false);
      }
    };

    fetchTransactions();
  }, [typeFilter, statusFilter, debouncedSearchTerm]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleRefund = async (transactionId: string, reason: string) => {
    // TODO: Implement actual refund API call
    // For now, just close the dialog
    // After refund API is implemented, refetch transactions
    setRefundDialogOpen(false);
    setSelectedTransaction(null);
    // Refetch transactions to get updated data
    try {
      const params: any = {};
      if (typeFilter !== "all") {
        params.type = typeFilter;
      }
      if (statusFilter !== "all") {
        params.status = statusFilter;
      }
      if (debouncedSearchTerm) {
        params.search = debouncedSearchTerm;
      }
      const response = await transactionsService.getTransactions(params);
      setTransactions(response.data);
      setPagination({
        page: response.page,
        pageSize: response.pageSize,
        totalItems: response.totalItems,
        totalPages: response.totalPages,
      });
    } catch (error) {
      console.error("Failed to refetch transactions:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><RefreshCw className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
      case 'disputed':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100"><AlertCircle className="h-3 w-3 mr-1" />Disputed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const typeColors = {
      booking: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      refund: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      payout: "bg-green-100 text-green-800 hover:bg-green-100", 
      fee: "bg-gray-100 text-gray-800 hover:bg-gray-100"
    };
    return (
      <Badge className={typeColors[type as keyof typeof typeColors]}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Transaction Management</h1>
        <Button>Export Transactions</Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                {isLoadingSummary ? (
                  <Skeleton className="h-8 w-24 mt-2" />
                ) : (
                  <p className="text-2xl font-bold">${summary.totalRevenue.toLocaleString()}</p>
                )}
              </div>
              <DollarSign className={`h-8 w-8 ${isLoadingSummary ? 'text-muted-foreground' : 'text-green-600'}`} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Payouts</p>
                {isLoadingSummary ? (
                  <Skeleton className="h-8 w-24 mt-2" />
                ) : (
                  <p className="text-2xl font-bold">${summary.pendingPayouts.toLocaleString()}</p>
                )}
              </div>
              <RefreshCw className={`h-8 w-8 ${isLoadingSummary ? 'text-muted-foreground' : 'text-yellow-600'}`} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Disputed</p>
                {isLoadingSummary ? (
                  <Skeleton className="h-8 w-24 mt-2" />
                ) : (
                  <p className="text-2xl font-bold">${summary.disputedAmount.toLocaleString()}</p>
                )}
              </div>
              <AlertCircle className={`h-8 w-8 ${isLoadingSummary ? 'text-muted-foreground' : 'text-orange-600'}`} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                {isLoadingSummary ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-2xl font-bold">{summary.successRate}%</p>
                )}
              </div>
              <CheckCircle className={`h-8 w-8 ${isLoadingSummary ? 'text-muted-foreground' : 'text-green-600'}`} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by transaction ID, customer, or booking ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="booking">Booking</SelectItem>
                <SelectItem value="refund">Refund</SelectItem>
                <SelectItem value="payout">Payout</SelectItem>
                <SelectItem value="fee">Fee</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card style={{ height: '600px', overflow: 'scroll' }}>
        <CardHeader>
          <CardTitle>Transactions ({isLoadingTransactions ? "..." : pagination.totalItems})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] overflow-y-auto">
            <div className="p-6">
              <Table>
              <TableHeader className="sticky top-0 z-10 bg-background">
                <TableRow>
                  <TableHead className="bg-background">Transaction ID</TableHead>
                  <TableHead className="bg-background">Type</TableHead>
                  <TableHead className="bg-background">Amount</TableHead>
                  <TableHead className="bg-background">Status</TableHead>
                  <TableHead className="bg-background">Date</TableHead>
                  <TableHead className="bg-background">Customer/ICON</TableHead>
                  <TableHead className="bg-background">Booking ID</TableHead>
                  <TableHead className="bg-background">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingTransactions ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                  ))
                ) : transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono text-sm">{transaction.id}</TableCell>
                      <TableCell>{getTypeBadge(transaction.type)}</TableCell>
                      <TableCell className="font-semibold">
                        ${transaction.amount.toLocaleString()} {transaction.currency}
                      </TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell>{formatDate(transaction.date)}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            Customer: {transaction.customer ? transaction.customer.name : "Not assigned"}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ICON: {transaction.icon.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{transaction.bookingId}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>View in Stripe</DropdownMenuItem>
                            {transaction.type === 'booking' && transaction.status === 'completed' && (
                              <DropdownMenuItem 
                                onClick={() => {
                                  setSelectedTransaction(transaction);
                                  setRefundDialogOpen(true);
                                }}
                                className="text-red-600"
                              >
                                Process Refund
                              </DropdownMenuItem>
                            )}
                            {transaction.status === 'disputed' && (
                              <DropdownMenuItem className="text-orange-600">
                                Resolve Dispute
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Refund</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedTransaction && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Transaction ID:</div>
                  <div className="font-mono">{selectedTransaction.id}</div>
                  <div>Amount:</div>
                  <div>${selectedTransaction.amount} {selectedTransaction.currency}</div>
                  <div>Customer:</div>
                  <div>{selectedTransaction.customer ? selectedTransaction.customer.name : "Not assigned"}</div>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="refund-reason">Refund Reason</Label>
              <Textarea 
                id="refund-reason"
                placeholder="Enter reason for refund..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRefundDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (selectedTransaction) {
                    handleRefund(selectedTransaction.id, "Admin initiated refund");
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Process Refund
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}