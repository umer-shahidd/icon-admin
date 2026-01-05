import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Slider } from "./ui/slider";
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  DollarSign,
  Camera,
  MapPin,
  Calendar,
  Eye,
  MessageSquare,
  RefreshCw,
  Settings,
  TrendingUp,
  Users,
  XCircle,
  ChevronsUpDown,
  Check,
  Loader2
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./ui/command";
import { cn } from "./ui/utils";
import { useUsers } from "../hooks/api/useUsers";
import { jobsService, CreateJobRequest, ApiJobResponse, UpdateJobStatusRequest, UpdateJobPriorityRequest } from "../lib/api/jobs";
import { toast } from "sonner";

interface Job {
  id: string;
  customerName: string;
  customerEmail: string;
  iconName: string;
  iconEmail?: string;
  iconId?: string;
  category: string;
  location: string;
  scheduledDate: string;
  duration: number;
  totalAmount: number;
  iconPayout: number;
  platformFee: number;
  rakePercentage: number;
  currency?: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'disputed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'disputed';
  createdDate?: string;
  lastUpdated?: string;
  notes?: string;
  rating?: number;
  requirements?: string;
  deliverables?: string;
  iconTier?: 'rising' | 'trusted' | 'elite';
  iconBadge?: string;
}

// Transform API response to component Job interface
const transformApiJobToJob = (apiJob: ApiJobResponse): Job => {
  const scheduledDateTime = `${apiJob.schedule.date}T${apiJob.schedule.time}`;
  return {
    id: apiJob.job_id,
    customerName: apiJob.customer.name,
    customerEmail: apiJob.customer.email,
    iconName: apiJob.icon.name,
    iconId: apiJob.icon.id,
    category: apiJob.category,
    location: apiJob.location,
    scheduledDate: scheduledDateTime,
    duration: apiJob.schedule.duration_hours,
    totalAmount: apiJob.financial.total_amount,
    iconPayout: apiJob.financial.icon_earnings,
    platformFee: apiJob.financial.rake_amount,
    rakePercentage: apiJob.financial.rake_percentage,
    currency: apiJob.financial.currency,
    status: apiJob.status as Job['status'],
    priority: apiJob.priority,
    paymentStatus: apiJob.payment_status as Job['paymentStatus'],
    notes: apiJob.notes,
    iconBadge: apiJob.icon.badge,
  };
};

// Currency list with 3-letter codes
const CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "INR", name: "Indian Rupee" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "KRW", name: "South Korean Won" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "HKD", name: "Hong Kong Dollar" },
  { code: "NZD", name: "New Zealand Dollar" },
  { code: "SEK", name: "Swedish Krona" },
  { code: "NOK", name: "Norwegian Krone" },
  { code: "DKK", name: "Danish Krone" },
  { code: "PLN", name: "Polish Zloty" },
  { code: "ZAR", name: "South African Rand" },
  { code: "TRY", name: "Turkish Lira" },
  { code: "RUB", name: "Russian Ruble" },
  { code: "AED", name: "UAE Dirham" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "THB", name: "Thai Baht" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "IDR", name: "Indonesian Rupiah" },
  { code: "PHP", name: "Philippine Peso" },
  { code: "ILS", name: "Israeli Shekel" },
  { code: "CLP", name: "Chilean Peso" },
  { code: "ARS", name: "Argentine Peso" },
  { code: "COP", name: "Colombian Peso" },
  { code: "PEN", name: "Peruvian Sol" },
  { code: "EGP", name: "Egyptian Pound" },
  { code: "NGN", name: "Nigerian Naira" },
  { code: "KES", name: "Kenyan Shilling" },
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "BDT", name: "Bangladeshi Taka" },
  { code: "VND", name: "Vietnamese Dong" },
];

export function JobManagement() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Default page size
  const [paginationMeta, setPaginationMeta] = useState<{ total: number; page: number; limit: number } | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobDetailsOpen, setJobDetailsOpen] = useState(false);
  const [rakeSettingsOpen, setRakeSettingsOpen] = useState(false);
  const [globalRakePercentage, setGlobalRakePercentage] = useState(30);
  const [createJobOpen, setCreateJobOpen] = useState(false);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isLoadingJobDetails, setIsLoadingJobDetails] = useState(false);
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<CreateJobRequest>({
    category: "",
    location: "",
    notes: "",
    customer_id: "",
    icon_id: "",
    schedule_date: "",
    schedule_time: "",
    duration_hours: "",
    total_amount_cents: "",
    rake_percentage: "",
    currency: "USD",
    priority: "medium",
    status: "pending",
    payment_status: "pending",
  });
  
  // Customer and Icon dropdown states
  const [customerOpen, setCustomerOpen] = useState(false);
  const [iconOpen, setIconOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [iconSearch, setIconSearch] = useState("");
  
  // Fetch users for dropdowns
  const { users: photographers, isLoading: loadingPhotographers } = useUsers({ role: 'photographer' });
  const { users: simpleUsers, isLoading: loadingIcons } = useUsers({ role: 'simple' });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch jobs from API
  const fetchJobs = async (page?: number, limit?: number) => {
    setIsLoadingJobs(true);
    try {
      const params = {
        page: page ?? currentPage,
        limit: limit ?? pageSize,
      };
      const response = await jobsService.getJobs(params);
      const transformedJobs = response.jobs.map(transformApiJobToJob);
      setJobs(transformedJobs);
      setPaginationMeta(response.meta);
      // Sync currentPage with meta if it's different
      if (response.meta.page !== currentPage && page === undefined) {
        setCurrentPage(response.meta.page);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch jobs";
      toast.error(errorMessage);
      console.error("Error fetching jobs:", error);
    } finally {
      setIsLoadingJobs(false);
    }
  };

  // Fetch jobs when page changes
  useEffect(() => {
    fetchJobs(currentPage, pageSize);
  }, [currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      // Already on page 1, just refetch
      fetchJobs(1, pageSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, priorityFilter, searchTerm]);

  // Fetch single job details
  const fetchJobDetails = async (jobId: string) => {
    setIsLoadingJobDetails(true);
    try {
      const apiJob = await jobsService.getJobById(jobId);
      const transformedJob = transformApiJobToJob(apiJob);
      setSelectedJob(transformedJob);
      setJobDetailsOpen(true);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch job details";
      toast.error(errorMessage);
      console.error("Error fetching job details:", error);
    } finally {
      setIsLoadingJobDetails(false);
    }
  };

  // Note: Filtering should ideally be done server-side via API parameters
  // For now, we'll filter client-side on the paginated results
  // This means filters only apply to the current page, not all jobs
  const filteredJobs = jobs.filter(job => {
    const searchLower = searchTerm.toLowerCase().trim();
    
    // If search term is empty, show all jobs (filtered by status/priority only)
    if (!searchLower) {
      const matchesStatus = statusFilter === "all" || job.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || job.priority === priorityFilter;
      return matchesStatus && matchesPriority;
    }
    
    // Comprehensive search across multiple fields with null checks
    const matchesSearch = 
      (job.customerName && job.customerName.toLowerCase().includes(searchLower)) ||
      (job.customerEmail && job.customerEmail.toLowerCase().includes(searchLower)) ||
      (job.iconName && job.iconName.toLowerCase().includes(searchLower)) ||
      (job.iconEmail && job.iconEmail.toLowerCase().includes(searchLower)) ||
      (job.id && job.id.toLowerCase().includes(searchLower)) ||
      (job.category && job.category.toLowerCase().includes(searchLower)) ||
      (job.location && job.location.toLowerCase().includes(searchLower)) ||
      (job.notes && job.notes.toLowerCase().includes(searchLower)) ||
      (job.status && job.status.toLowerCase().includes(searchLower)) ||
      (job.priority && job.priority.toLowerCase().includes(searchLower)) ||
      (job.paymentStatus && job.paymentStatus.toLowerCase().includes(searchLower)) ||
      (job.totalAmount && job.totalAmount.toString().includes(searchLower)) ||
      (job.currency && job.currency.toLowerCase().includes(searchLower));
    
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || job.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleStatusChange = async (jobId: string, newStatus: Job['status']) => {
    setUpdatingJobId(jobId);
    try {
      // Fetch current job details to get all required fields for the update
      const currentJob = await jobsService.getJobById(jobId);
      
      // Find customer_id from photographers list by matching email
      const customer = photographers.find(p => p.email === currentJob.customer.email);
      const customerId = customer?.id || '';
      
      // Prepare update data with current job values and new status
      const updateData: UpdateJobStatusRequest = {
        category: currentJob.category,
        location: currentJob.location,
        notes: currentJob.notes || '',
        customer_id: customerId,
        icon_id: currentJob.icon.id || '',
        schedule_date: currentJob.schedule.date,
        schedule_time: currentJob.schedule.time,
        duration_hours: currentJob.schedule.duration_hours.toString(),
        total_amount_cents: Math.round(currentJob.financial.total_amount * 100).toString(),
        rake_percentage: currentJob.financial.rake_percentage.toString(),
        currency: currentJob.financial.currency || 'USD',
        priority: currentJob.priority,
        status: newStatus,
        payment_status: currentJob.payment_status,
      };
      
      const updatedJob = await jobsService.updateJobStatus(jobId, updateData);
      const transformedJob = transformApiJobToJob(updatedJob);
      
      // Update jobs list
      setJobs(jobs.map(job => 
        job.id === jobId ? transformedJob : job
      ));
      
      // Update selected job if it's the one being updated
      if (selectedJob?.id === jobId) {
        setSelectedJob(transformedJob);
      }
      
      toast.success(`Job status updated to ${newStatus}`);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to update job status";
      toast.error(errorMessage);
      console.error("Error updating job status:", error);
    } finally {
      setUpdatingJobId(null);
    }
  };

  const handlePriorityChange = async (jobId: string, newPriority: 'low' | 'medium' | 'high' | 'urgent') => {
    setUpdatingJobId(jobId);
    try {
      const updateData: UpdateJobPriorityRequest = {
        priority: newPriority,
      };
      
      const updatedJob = await jobsService.updateJobPriority(jobId, updateData);
      const transformedJob = transformApiJobToJob(updatedJob);
      
      // Update jobs list
      setJobs(jobs.map(job => 
        job.id === jobId ? transformedJob : job
      ));
      
      // Update selected job if it's the one being updated
      if (selectedJob?.id === jobId) {
        setSelectedJob(transformedJob);
      }
      
      toast.success(`Job priority updated to ${newPriority}`);
      // Refresh jobs list to ensure we have the latest data
      fetchJobs(currentPage, pageSize);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to update job priority";
      toast.error(errorMessage);
      console.error("Error updating job priority:", error);
    } finally {
      setUpdatingJobId(null);
    }
  };

  const handlePaymentStatusChange = async (jobId: string, newPaymentStatus: Job['paymentStatus']) => {
    setUpdatingJobId(jobId);
    try {
      // Fetch current job details to get all required fields for the update
      const currentJob = await jobsService.getJobById(jobId);
      
      // Find customer_id from photographers list by matching email
      const customer = photographers.find(p => p.email === currentJob.customer.email);
      const customerId = customer?.id || '';
      
      // Prepare update data with current job values and new payment_status
      const updateData: UpdateJobStatusRequest = {
        category: currentJob.category,
        location: currentJob.location,
        notes: currentJob.notes || '',
        customer_id: customerId,
        icon_id: currentJob.icon.id || '',
        schedule_date: currentJob.schedule.date,
        schedule_time: currentJob.schedule.time,
        duration_hours: currentJob.schedule.duration_hours.toString(),
        total_amount_cents: Math.round(currentJob.financial.total_amount * 100).toString(),
        rake_percentage: currentJob.financial.rake_percentage.toString(),
        currency: currentJob.financial.currency || 'USD',
        priority: currentJob.priority,
        status: currentJob.status,
        payment_status: newPaymentStatus,
      };
      
      const updatedJob = await jobsService.updateJobPaymentStatus(jobId, updateData);
      const transformedJob = transformApiJobToJob(updatedJob);
      
      // Update jobs list
      setJobs(jobs.map(job => 
        job.id === jobId ? transformedJob : job
      ));
      
      // Update selected job if it's the one being updated
      if (selectedJob?.id === jobId) {
        setSelectedJob(transformedJob);
      }
      
      toast.success(`Payment status updated to ${newPaymentStatus}`);
      // Refresh jobs list to ensure we have the latest data
      fetchJobs(currentPage, pageSize);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to update payment status";
      toast.error(errorMessage);
      console.error("Error updating payment status:", error);
    } finally {
      setUpdatingJobId(null);
    }
  };

  const handleRakeUpdate = (jobId: string, newRake: number) => {
    setJobs(jobs.map(job => {
      if (job.id === jobId) {
        const platformFee = Math.round(job.totalAmount * (newRake / 100));
        const iconPayout = job.totalAmount - platformFee;
        return { 
          ...job, 
          rakePercentage: newRake, 
          platformFee, 
          iconPayout,
          lastUpdated: new Date().toISOString()
        };
      }
      return job;
    }));
  };

  const applyGlobalRake = () => {
    setJobs(jobs.map(job => {
      if (job.status === 'pending' || job.status === 'confirmed') {
        const platformFee = Math.round(job.totalAmount * (globalRakePercentage / 100));
        const iconPayout = job.totalAmount - platformFee;
        return { 
          ...job, 
          rakePercentage: globalRakePercentage, 
          platformFee, 
          iconPayout,
          lastUpdated: new Date().toISOString()
        };
      }
      return job;
    }));
    setRakeSettingsOpen(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'confirmed':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><CheckCircle className="h-3 w-3 mr-1" />Confirmed</Badge>;
      case 'in-progress':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100"><Camera className="h-3 w-3 mr-1" />In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
      case 'disputed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertTriangle className="h-3 w-3 mr-1" />Disputed</Badge>;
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

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">✓ Paid</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">⏳ Pending</Badge>;
      case 'refunded':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">↩ Refunded</Badge>;
      case 'disputed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">⚠ Disputed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    const tierColors = {
      rising: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      trusted: "bg-green-100 text-green-800 hover:bg-green-100", 
      elite: "bg-purple-100 text-purple-800 hover:bg-purple-100"
    };
    const tierLabels = {
      rising: "Rising",
      trusted: "Trusted",
      elite: "Elite"
    };
    return (
      <Badge className={tierColors[tier as keyof typeof tierColors]} variant="outline">
        {tierLabels[tier as keyof typeof tierLabels]}
      </Badge>
    );
  };

  const pendingJobs = jobs.filter(j => j.status === 'pending').length;
  const activeJobs = jobs.filter(j => j.status === 'in-progress' || j.status === 'confirmed').length;
  const disputedJobs = jobs.filter(j => j.status === 'disputed').length;
  const totalRevenue = jobs.filter(j => j.status === 'completed').reduce((sum, j) => sum + j.platformFee, 0);
  const avgRake = jobs.length > 0 ? jobs.reduce((sum, j) => sum + j.rakePercentage, 0) / jobs.length : 0;

  return (
    <div className="overflow-y-auto -mx-6 -my-6 px-6 py-6" style={{ height: 'calc(100vh - 5rem)', maxHeight: 'calc(100vh - 5rem)' }}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Job & Booking Management</h1>
          <p className="text-muted-foreground">Monitor all platform bookings and manage commission rates</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={rakeSettingsOpen} onOpenChange={setRakeSettingsOpen} style={{ maxWidth: '100rem' }}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Rake Settings
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Platform Commission (Rake) Settings</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <Label>Global Rake Percentage</Label>
                  <div className="mt-2 space-y-4">
                    <Slider
                      value={[globalRakePercentage]}
                      onValueChange={(value) => setGlobalRakePercentage(value[0])}
                      max={50}
                      min={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>10%</span>
                      <span className="font-medium">{globalRakePercentage}%</span>
                      <span>50%</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Example Calculation</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Job Amount:</span>
                      <span>$300.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Fee ({globalRakePercentage}%):</span>
                      <span>${(300 * globalRakePercentage / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>ICON Payout:</span>
                      <span>${(300 * (100 - globalRakePercentage) / 100).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={applyGlobalRake} className="flex-1">
                    Apply to Pending Jobs
                  </Button>
                  <Button variant="outline" onClick={() => setRakeSettingsOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={createJobOpen} onOpenChange={setCreateJobOpen} style={{ maxWidth: '70rem', height: '79vh' }}>
            <DialogTrigger asChild>
              <Button>Create Manual Booking</Button>
            </DialogTrigger>
            <DialogContent className="create-job-modal">
              <DialogHeader>
                <DialogTitle>Create Manual Booking</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsSubmitting(true);
                  try {
                    await jobsService.createJob(formData);
                    toast.success("Job created successfully!");
                    setCreateJobOpen(false);
                    // Reset form
                    setFormData({
                      category: "",
                      location: "",
                      notes: "",
                      customer_id: "",
                      icon_id: "",
                      schedule_date: "",
                      schedule_time: "",
                      duration_hours: "",
                      total_amount_cents: "",
                      rake_percentage: "",
                      currency: "USD",
                      priority: "medium",
                      status: "pending",
                      payment_status: "pending",
                    });
                    // Refresh jobs list
                    await fetchJobs(currentPage, pageSize);
                  } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to create job";
                    toast.error(errorMessage);
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[0-9]/g, '');
                        setFormData({ ...formData, category: value });
                      }}
                      placeholder="e.g., wedding"
                      required
                    />
                  </div>

                  {/* Location */}
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g., Ohio State"
                      required
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                  style={{ width: '100%' , borderRadius: '10px', border: '1px solid #e0e0e0', padding: '10px'}}
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="This is the notes on the job"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Customer ID - Searchable Dropdown */}
                  <div className="space-y-2">
                    <Label>Customer (Photographer) *</Label>
                    <Popover open={customerOpen} onOpenChange={setCustomerOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={customerOpen}
                          className="w-full justify-between"
                        >
                          {formData.customer_id
                            ? photographers.find((p) => p.id === formData.customer_id)?.name || "Select customer..."
                            : "Select customer..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="Search photographers..."
                            value={customerSearch}
                            onValueChange={setCustomerSearch}
                          />
                          <CommandList>
                            <CommandEmpty>
                              {loadingPhotographers ? "Loading..." : "No photographers found."}
                            </CommandEmpty>
                            <CommandGroup>
                              {photographers
                                .filter((p) =>
                                  p.name?.toLowerCase().includes(customerSearch.toLowerCase()) ||
                                  p.email?.toLowerCase().includes(customerSearch.toLowerCase())
                                )
                                .map((photographer) => (
                                  <CommandItem
                                    key={photographer.id}
                                    value={photographer.id}
                                    onSelect={() => {
                                      setFormData({ ...formData, customer_id: photographer.id });
                                      setCustomerOpen(false);
                                      setCustomerSearch("");
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.customer_id === photographer.id
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{photographer.name}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {photographer.email}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Icon ID - Searchable Dropdown */}
                  <div className="space-y-2">
                    <Label>Icon (Simple User) *</Label>
                    <Popover open={iconOpen} onOpenChange={setIconOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={iconOpen}
                          className="w-full justify-between"
                        >
                          {formData.icon_id
                            ? simpleUsers.find((u) => u.id === formData.icon_id)?.name || "Select icon..."
                            : "Select icon..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="Search simple users..."
                            value={iconSearch}
                            onValueChange={setIconSearch}
                          />
                          <CommandList>
                            <CommandEmpty>
                              {loadingIcons ? "Loading..." : "No users found."}
                            </CommandEmpty>
                            <CommandGroup>
                              {simpleUsers
                                .filter((u) =>
                                  u.name?.toLowerCase().includes(iconSearch.toLowerCase()) ||
                                  u.email?.toLowerCase().includes(iconSearch.toLowerCase())
                                )
                                .map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={user.id}
                                    onSelect={() => {
                                      setFormData({ ...formData, icon_id: user.id });
                                      setIconOpen(false);
                                      setIconSearch("");
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.icon_id === user.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span>{user.name}</span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.email}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Schedule Date */}
                  <div className="space-y-2">
                    <Label htmlFor="schedule_date">Schedule Date *</Label>
                    <Input
                      id="schedule_date"
                      type="date"
                      value={formData.schedule_date}
                      onChange={(e) => setFormData({ ...formData, schedule_date: e.target.value })}
                      required
                    />
                  </div>

                  {/* Schedule Time */}
                  <div className="space-y-2">
                    <Label htmlFor="schedule_time">Schedule Time (24h) *</Label>
                    <Input
                      id="schedule_time"
                      type="time"
                      value={formData.schedule_time}
                      onChange={(e) => setFormData({ ...formData, schedule_time: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Duration Hours */}
                  <div className="space-y-2">
                    <Label htmlFor="duration_hours">Duration (Hours) *</Label>
                    <Input
                      id="duration_hours"
                      type="number"
                      min="0"
                      step="0.5"
                      value={formData.duration_hours}
                      onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
                      placeholder="7"
                      required
                    />
                  </div>

                  {/* Total Amount Cents */}
                  <div className="space-y-2">
                    <Label htmlFor="total_amount_cents">Total Amount (Cents) *</Label>
                    <Input
                      id="total_amount_cents"
                      type="number"
                      min="0"
                      value={formData.total_amount_cents}
                      onChange={(e) => setFormData({ ...formData, total_amount_cents: e.target.value })}
                      placeholder="800"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Rake Percentage */}
                  <div className="space-y-2">
                    <Label htmlFor="rake_percentage">Rake Percentage *</Label>
                    <Input
                      id="rake_percentage"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.rake_percentage}
                      onChange={(e) => setFormData({ ...formData, rake_percentage: e.target.value })}
                      placeholder="67"
                      required
                    />
                  </div>

                  {/* Currency */}
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency *</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({ ...formData, currency: value })}
                    >
                      <SelectTrigger id="currency">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code}>
                            {currency.code} - {currency.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Priority */}
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority *</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') =>
                        setFormData({ ...formData, priority: value })
                      }
                    >
                      <SelectTrigger id="priority">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Status */}
                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="disputed">Disputed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="space-y-2">
                  <Label htmlFor="payment_status">Payment Status *</Label>
                  <Select
                    value={formData.payment_status}
                    onValueChange={(value) => setFormData({ ...formData, payment_status: value })}
                  >
                    <SelectTrigger id="payment_status">
                      <SelectValue placeholder="Select payment status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                      <SelectItem value="disputed">Disputed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  {/* <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCreateJobOpen(false);
                      setFormData({
                        category: "",
                        location: "",
                        notes: "",
                        customer_id: "",
                        icon_id: "",
                        schedule_date: "",
                        schedule_time: "",
                        duration_hours: "",
                        total_amount_cents: "",
                        rake_percentage: "",
                        currency: "USD",
                        priority: "medium",
                        status: "pending",
                        payment_status: "pending",
                      });
                    }}
                  >
                    Cancel
                  </Button> */}
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Job"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Jobs</p>
                <p className="text-2xl font-bold">{pendingJobs}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Jobs</p>
                <p className="text-2xl font-bold">{activeJobs}</p>
              </div>
              <Camera className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Disputed Jobs</p>
                <p className="text-2xl font-bold">{disputedJobs}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Revenue (Month)</p>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Rake</p>
                <p className="text-2xl font-bold">{avgRake.toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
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
                placeholder="Search by customer, ICON, job ID, category, location, email, notes, status, priority, payment status, or amount..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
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

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Jobs {!isLoadingJobs && paginationMeta ? `(${paginationMeta.total})` : filteredJobs.length > 0 ? `(${filteredJobs.length})` : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingJobs ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
            <div className="overflow-x-auto overflow-y-auto max-h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Details</TableHead>
                    <TableHead>Customer / ICON</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Financial</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                {filteredJobs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No jobs found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredJobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium font-mono text-sm">{job.id}</div>
                      <div className="text-sm">{job.category}</div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <div>
                        <div className="text-sm font-medium">Customer: {job.customerName}</div>
                        <div className="text-xs text-muted-foreground">{job.customerEmail}</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="text-xs">
                              {job.iconName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-sm font-medium">{job.iconName}</div>
                            {job.iconBadge && (
                              <div className="flex items-center gap-1 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {job.iconBadge}
                                </Badge>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3" />
                        {new Date(job.scheduledDate).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(job.scheduledDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Duration: {job.duration}h
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{job.currency || 'USD'} {job.totalAmount}</div>
                      <div className="text-xs text-muted-foreground">
                        Rake: {job.rakePercentage}% ({job.currency || 'USD'} {job.platformFee})
                      </div>
                      <div className="text-xs text-muted-foreground">
                        ICON: {job.currency || 'USD'} {job.iconPayout}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getPriorityBadge(job.priority)}</TableCell>
                  <TableCell>{getStatusBadge(job.status)}</TableCell>
                  <TableCell>{getPaymentStatusBadge(job.paymentStatus)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                          fetchJobDetails(job.id);
                        }}>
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
                        {job.status === 'pending' && (
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(job.id, 'confirmed')}
                            className="text-blue-600"
                            disabled={updatingJobId === job.id}
                          >
                            {updatingJobId === job.id ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-2" />
                            )}
                            Confirm Job
                          </DropdownMenuItem>
                        )}
                        {job.status === 'confirmed' && (
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(job.id, 'in-progress')}
                            className="text-purple-600"
                            disabled={updatingJobId === job.id}
                          >
                            {updatingJobId === job.id ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Camera className="h-4 w-4 mr-2" />
                            )}
                            Mark In Progress
                          </DropdownMenuItem>
                        )}
                        {job.status === 'in-progress' && (
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(job.id, 'completed')}
                            className="text-green-600"
                            disabled={updatingJobId === job.id}
                          >
                            {updatingJobId === job.id ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4 mr-2" />
                            )}
                            Mark Completed
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem 
                          onClick={() => handleStatusChange(job.id, 'cancelled')}
                          className="text-red-600"
                          disabled={updatingJobId === job.id}
                        >
                          {updatingJobId === job.id ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4 mr-2" />
                          )}
                          Cancel Job
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            </div>
            {!isLoadingJobs && paginationMeta && Math.ceil(paginationMeta.total / paginationMeta.limit) > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t mt-4">
                <div className="text-sm text-muted-foreground">
                  Showing {((paginationMeta.page - 1) * paginationMeta.limit) + 1} to {Math.min(paginationMeta.page * paginationMeta.limit, paginationMeta.total)} of {paginationMeta.total} jobs
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={paginationMeta.page === 1 || isLoadingJobs}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const totalPages = Math.ceil(paginationMeta.total / paginationMeta.limit);
                      setCurrentPage(prev => Math.min(totalPages, prev + 1));
                    }}
                    disabled={paginationMeta.page >= Math.ceil(paginationMeta.total / paginationMeta.limit) || isLoadingJobs}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Job Details Dialog */}
      <Dialog open={jobDetailsOpen} onOpenChange={setJobDetailsOpen}>
        <DialogContent className="max-w-6xl max-h-[85vh] overflow-y-auto" style={{ maxWidth: '70rem', height: '79vh' }}>
          <DialogHeader className="pb-4 border-b">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-semibold">Job Details - {selectedJob?.id}</DialogTitle>
            </div>
          </DialogHeader>
          {isLoadingJobDetails ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : selectedJob ? (
            <div className="space-y-6 pt-4">
              {/* Top Section: Two Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Customer Information */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold">Customer Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <div className="font-semibold text-base">{selectedJob.customerName}</div>
                      <div className="text-sm text-muted-foreground">{selectedJob.customerEmail}</div>
                    </CardContent>
                  </Card>

                  {/* ICON Information */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold">ICON Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col items-center gap-3">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="text-2xl font-semibold bg-primary text-primary-foreground">
                            {selectedJob.iconName.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-center">
                          <div className="font-semibold text-base">{selectedJob.iconName}</div>
                          <div className="text-sm text-muted-foreground mt-1">Admin</div>
                          <div className="mt-2">
                            <Badge variant="secondary" className="text-xs">
                              {selectedJob.iconBadge || 'N/A'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Schedule & Location */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold">Schedule & Location</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{new Date(selectedJob.scheduledDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{new Date(selectedJob.scheduledDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{selectedJob.location}</span>
                      </div>
                      <div className="text-sm pt-2 border-t">
                        <span className="font-medium">Duration: </span>
                        <span>{selectedJob.duration} hours</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Financial Breakdown */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-semibold">Financial Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Amount:</span>
                        <span className="font-semibold text-base">{selectedJob.currency || 'USD'} {selectedJob.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Platform Fee ({selectedJob.rakePercentage}%):</span>
                        <span className="font-semibold text-base">{selectedJob.currency || 'USD'} {selectedJob.platformFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-sm font-medium">ICON Payout:</span>
                        <span className="font-semibold text-base text-green-600">{selectedJob.currency || 'USD'} {selectedJob.iconPayout.toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Category, Priority, Status - Horizontal Layout */}
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium text-muted-foreground">Category:</Label>
                  <Badge variant="secondary" className="text-sm">{selectedJob.category}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium text-muted-foreground">Priority:</Label>
                  {getPriorityBadge(selectedJob.priority)}
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium text-muted-foreground">Status:</Label>
                  {getStatusBadge(selectedJob.status)}
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label className="text-base font-semibold mb-2 block">Notes</Label>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <Textarea
                    value={selectedJob.notes || ''}
                    readOnly
                    className="bg-transparent border-0 p-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 min-h-[60px] text-sm"
                    placeholder="This is a test note"
                  />
                </div>
              </div>

              {/* Update Status, Priority, and Payment Status */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Update Job Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Status Update */}
                  <div className="space-y-2">
                    <Label htmlFor="update-status">Status</Label>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Select 
                          onValueChange={(value) => handleStatusChange(selectedJob.id, value as Job['status'])}
                          disabled={updatingJobId === selectedJob.id}
                          value={updatingJobId === selectedJob.id ? undefined : selectedJob.status}
                        >
                          <SelectTrigger id="update-status" className="w-full">
                            {updatingJobId === selectedJob.id ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Updating...</span>
                              </div>
                            ) : (
                              <SelectValue placeholder="Select status" />
                            )}
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                            <SelectItem value="disputed">Disputed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-32">
                        {getStatusBadge(selectedJob.status)}
                      </div>
                    </div>
                  </div>

                  {/* Priority Update */}
                  <div className="space-y-2">
                    <Label htmlFor="update-priority">Priority</Label>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Select 
                          onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => handlePriorityChange(selectedJob.id, value)}
                          disabled={updatingJobId === selectedJob.id}
                          value={updatingJobId === selectedJob.id ? undefined : selectedJob.priority}
                        >
                          <SelectTrigger id="update-priority" className="w-full">
                            {updatingJobId === selectedJob.id ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Updating...</span>
                              </div>
                            ) : (
                              <SelectValue placeholder="Select priority" />
                            )}
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-32">
                        {getPriorityBadge(selectedJob.priority)}
                      </div>
                    </div>
                  </div>

                  {/* Payment Status Update */}
                  <div className="space-y-2">
                    <Label htmlFor="update-payment-status">Payment Status</Label>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Select 
                          onValueChange={(value) => handlePaymentStatusChange(selectedJob.id, value as Job['paymentStatus'])}
                          disabled={updatingJobId === selectedJob.id}
                          value={updatingJobId === selectedJob.id ? undefined : selectedJob.paymentStatus}
                        >
                          <SelectTrigger id="update-payment-status" className="w-full">
                            {updatingJobId === selectedJob.id ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Updating...</span>
                              </div>
                            ) : (
                              <SelectValue placeholder="Select payment status" />
                            )}
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="refunded">Refunded</SelectItem>
                            <SelectItem value="disputed">Disputed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-32">
                        {getPaymentStatusBadge(selectedJob.paymentStatus)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Summary Bar */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Status:</span>
                    {getStatusBadge(selectedJob.status)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Priority:</span>
                    {getPriorityBadge(selectedJob.priority)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Payment:</span>
                    {getPaymentStatusBadge(selectedJob.paymentStatus)}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>

              {/* Adjust Commission Rate */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Adjust Commission Rate</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Slider
                      value={[selectedJob.rakePercentage]}
                      onValueChange={(value) => handleRakeUpdate(selectedJob.id, value[0])}
                      max={50}
                      min={10}
                      step={1}
                      className="w-full"
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-muted-foreground">10%</span>
                      <span className="text-sm font-semibold">{selectedJob.rakePercentage}%</span>
                      <span className="text-sm text-muted-foreground">54%</span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground pt-2 border-t">
                    Platform Fee: {selectedJob.currency || 'USD'} {Math.round(selectedJob.totalAmount * (selectedJob.rakePercentage / 100)).toLocaleString()} | 
                    ICON Payout: {selectedJob.currency || 'USD'} {(selectedJob.totalAmount - Math.round(selectedJob.totalAmount * (selectedJob.rakePercentage / 100))).toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}