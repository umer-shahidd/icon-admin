import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  AlertTriangle, 
  Clock, 
  CheckCircle,
  XCircle,
  MessageSquare,
  DollarSign,
  Eye,
  FileText
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

interface Dispute {
  id: string;
  bookingId: string;
  customerName: string;
  iconName: string;
  category: string;
  amount: number;
  disputeReason: string;
  disputeType: 'refund_request' | 'quality_issue' | 'no_show' | 'cancellation' | 'other';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdDate: string;
  lastUpdated: string;
  assignedTo?: string;
  description: string;
  customerEmail: string;
  iconEmail: string;
}

const mockDisputes: Dispute[] = [
  {
    id: "disp_001",
    bookingId: "book_12847",
    customerName: "John Smith",
    iconName: "Sarah Chen",
    category: "Lifestyle",
    amount: 450,
    disputeReason: "Photos not delivered on time",
    disputeType: "quality_issue",
    status: "open",
    priority: "high",
    createdDate: "2024-08-23T14:30:00Z",
    lastUpdated: "2024-08-23T14:30:00Z",
    assignedTo: "Admin User",
    description: "Customer claims photos were supposed to be delivered within 24 hours but it's been 3 days. ICON claims there was a technical issue with editing software.",
    customerEmail: "john.smith@email.com",
    iconEmail: "sarah.chen@photographer.com"
  },
  {
    id: "disp_002",
    bookingId: "book_12846",
    customerName: "Emma Wilson", 
    iconName: "Michael Rodriguez",
    category: "Social Media Content",
    amount: 280,
    disputeReason: "Quality not as expected",
    disputeType: "quality_issue",
    status: "investigating",
    priority: "medium",
    createdDate: "2024-08-22T10:15:00Z",
    lastUpdated: "2024-08-23T09:20:00Z",
    assignedTo: "Manager User",
    description: "Customer unhappy with photo quality, claims they were blurry and poorly edited. ICON disputes this and provided examples of delivered work.",
    customerEmail: "emma.wilson@email.com",
    iconEmail: "m.rodriguez@photo.com"
  },
  {
    id: "disp_003",
    bookingId: "book_12845",
    customerName: "David Park",
    iconName: "Emily Johnson", 
    category: "Hanging Out",
    amount: 320,
    disputeReason: "ICON didn't show up",
    disputeType: "no_show",
    status: "resolved",
    priority: "urgent",
    createdDate: "2024-08-21T16:45:00Z",
    lastUpdated: "2024-08-22T11:30:00Z",
    assignedTo: "Admin User",
    description: "ICON failed to appear at scheduled location. Full refund was processed and ICON account suspended pending investigation.",
    customerEmail: "d.park@email.com",
    iconEmail: "emily.j.photo@email.com"
  },
  {
    id: "disp_004",
    bookingId: "book_12844",
    customerName: "Lisa Martinez",
    iconName: "Alex Thompson",
    category: "Travel & Tourism", 
    amount: 520,
    disputeReason: "Booking cancellation dispute",
    disputeType: "cancellation",
    status: "open",
    priority: "medium",
    createdDate: "2024-08-23T08:20:00Z",
    lastUpdated: "2024-08-23T08:20:00Z",
    description: "Customer cancelled booking 2 hours before start time due to weather. ICON claims cancellation policy allows for only 50% refund, customer wants full refund.",
    customerEmail: "lisa.martinez@email.com",
    iconEmail: "alex.thompson@photographer.com"
  }
];

export function DisputeManagement() {
  const [disputes, setDisputes] = useState<Dispute[]>(mockDisputes);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [resolutionDialogOpen, setResolutionDialogOpen] = useState(false);

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = dispute.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.iconName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.bookingId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dispute.disputeReason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || dispute.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || dispute.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleStatusChange = (disputeId: string, newStatus: 'investigating' | 'resolved' | 'closed') => {
    setDisputes(disputes.map(dispute => 
      dispute.id === disputeId 
        ? { ...dispute, status: newStatus, lastUpdated: new Date().toISOString() } 
        : dispute
    ));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertTriangle className="h-3 w-3 mr-1" />Open</Badge>;
      case 'investigating':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="h-3 w-3 mr-1" />Investigating</Badge>;
      case 'resolved':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>;
      case 'closed':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100"><XCircle className="h-3 w-3 mr-1" />Closed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const priorityColors = {
      low: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      medium: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
      high: "bg-orange-100 text-orange-800 hover:bg-orange-100",
      urgent: "bg-red-100 text-red-800 hover:bg-red-100"
    };
    return (
      <Badge className={priorityColors[priority as keyof typeof priorityColors]}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </Badge>
    );
  };

  const getDisputeTypeBadge = (type: string) => {
    const typeColors = {
      refund_request: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      quality_issue: "bg-orange-100 text-orange-800 hover:bg-orange-100",
      no_show: "bg-red-100 text-red-800 hover:bg-red-100",
      cancellation: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      other: "bg-gray-100 text-gray-800 hover:bg-gray-100"
    };
    const typeLabels = {
      refund_request: "Refund Request",
      quality_issue: "Quality Issue", 
      no_show: "No Show",
      cancellation: "Cancellation",
      other: "Other"
    };
    return (
      <Badge className={typeColors[type as keyof typeof typeColors]}>
        {typeLabels[type as keyof typeof typeLabels]}
      </Badge>
    );
  };

  const openDisputes = disputes.filter(d => d.status === 'open').length;
  const investigatingDisputes = disputes.filter(d => d.status === 'investigating').length;
  const urgentDisputes = disputes.filter(d => d.priority === 'urgent').length;
  const avgResolutionTime = 2.3; // Mock data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dispute Management</h1>
        <Button>Export Disputes</Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Disputes</p>
                <p className="text-2xl font-bold">{openDisputes}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Investigating</p>
                <p className="text-2xl font-bold">{investigatingDisputes}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Urgent Priority</p>
                <p className="text-2xl font-bold">{urgentDisputes}</p>
              </div>
              <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600 font-bold">!</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Resolution</p>
                <p className="text-2xl font-bold">{avgResolutionTime}d</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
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
                placeholder="Search by customer, ICON, booking ID, or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Disputes Table */}
      <Card>
        <CardHeader>
          <CardTitle>Disputes ({filteredDisputes.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dispute ID</TableHead>
                <TableHead>Booking</TableHead>
                <TableHead>Customer / ICON</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDisputes.map((dispute) => (
                <TableRow key={dispute.id}>
                  <TableCell className="font-mono text-sm">{dispute.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{dispute.bookingId}</div>
                      <div className="text-sm text-muted-foreground">{dispute.category}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">Customer: {dispute.customerName}</div>
                      <div className="text-sm text-muted-foreground">ICON: {dispute.iconName}</div>
                    </div>
                  </TableCell>
                  <TableCell>{getDisputeTypeBadge(dispute.disputeType)}</TableCell>
                  <TableCell className="font-semibold">${dispute.amount}</TableCell>
                  <TableCell>{getPriorityBadge(dispute.priority)}</TableCell>
                  <TableCell>{getStatusBadge(dispute.status)}</TableCell>
                  <TableCell>{new Date(dispute.createdDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => {
                            setSelectedDispute(dispute);
                            setResolutionDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Contact Customer
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Contact ICON
                        </DropdownMenuItem>
                        {dispute.status === 'open' && (
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(dispute.id, 'investigating')}
                          >
                            <Clock className="h-4 w-4 mr-2" />
                            Start Investigation
                          </DropdownMenuItem>
                        )}
                        {dispute.status === 'investigating' && (
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(dispute.id, 'resolved')}
                            className="text-green-600"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Resolved
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-blue-600">
                          <DollarSign className="h-4 w-4 mr-2" />
                          Process Refund
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dispute Details Dialog */}
      <Dialog open={resolutionDialogOpen} onOpenChange={setResolutionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Dispute Details - {selectedDispute?.id}</DialogTitle>
          </DialogHeader>
          {selectedDispute && (
            <div className="space-y-6">
              {/* Dispute Overview */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <div className="text-sm font-medium">Booking ID</div>
                  <div className="text-sm">{selectedDispute.bookingId}</div>
                </div>
                <div>
                  <div className="text-sm font-medium">Amount</div>
                  <div className="text-sm">${selectedDispute.amount}</div>
                </div>
                <div>
                  <div className="text-sm font-medium">Customer</div>
                  <div className="text-sm">{selectedDispute.customerName}</div>
                  <div className="text-xs text-muted-foreground">{selectedDispute.customerEmail}</div>
                </div>
                <div>
                  <div className="text-sm font-medium">ICON</div>
                  <div className="text-sm">{selectedDispute.iconName}</div>
                  <div className="text-xs text-muted-foreground">{selectedDispute.iconEmail}</div>
                </div>
              </div>

              {/* Dispute Description */}
              <div>
                <Label className="text-sm font-medium">Dispute Reason</Label>
                <div className="mt-2 p-3 bg-muted rounded">
                  <div className="font-medium text-sm mb-1">{selectedDispute.disputeReason}</div>
                  <div className="text-sm">{selectedDispute.description}</div>
                </div>
              </div>

              {/* Resolution Actions */}
              <div className="flex gap-2">
                <Button variant="outline" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Contact Customer
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Contact ICON
                </Button>
                <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                  <DollarSign className="h-4 w-4" />
                  Process Refund
                </Button>
                <Button variant="outline" className="flex items-center gap-2 text-green-600 border-green-600 hover:bg-green-50">
                  <CheckCircle className="h-4 w-4" />
                  Mark Resolved
                </Button>
              </div>

              {/* Add Resolution Notes */}
              <div className="space-y-2">
                <Label htmlFor="resolution-notes">Resolution Notes</Label>
                <Textarea 
                  id="resolution-notes"
                  placeholder="Add notes about the resolution..."
                  rows={3}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}