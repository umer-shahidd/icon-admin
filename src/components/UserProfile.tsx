import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  DollarSign, 
  Camera,
  MessageSquare,
  Ban,
  CheckCircle,
  TrendingUp,
  Clock,
  Users,
  AlertTriangle,
  CreditCard,
  Shield,
  Activity
} from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { useUser } from "../hooks/api/useUsers";
import { PreferredPaymentMethod, User as ApiUser } from "../lib/api/users";
import { IconProfile } from "./IconProfile";

interface UserProfileProps {
  userId?: string;
  onBack: () => void;
  prefetchedUser?: ApiUser;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  totalBookings: number;
  totalSpent: number;
  status: 'active' | 'suspended' | 'pending';
  verificationStatus: 'verified' | 'pending' | 'rejected';
  location: string;
  profileImage?: string;
  averageRating: number;
  totalReviews: number;
  preferredCategories: string[];
  lastActive: string;
  accountBalance: number;
  riskLevel: 'low' | 'medium' | 'high';
  lifetimeValue: number;
  preferredPaymentMethod: string;
  disputes: number;
  cancellationRate: number;
  avgBookingValue: number;
  bookingFrequency: string;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  deviceInfo: string;
  ipAddress: string;
  referralSource: string;
  riskFactors: string[];
}

interface Booking {
  id: string;
  date: string;
  iconName: string;
  category: string;
  amount: number;
  status: 'completed' | 'cancelled' | 'pending' | 'in-progress';
  duration: number;
  location: string;
  rating?: number;
  review?: string;
  paymentMethod: string;
  serviceFee: number;
}

interface Review {
  id: string;
  bookingId: string;
  iconName: string;
  rating: number;
  comment: string;
  date: string;
  category: string;
  flagged: boolean;
  adminResponse?: string;
}

const centsToDollars = (value?: number | null) => {
  if (value === null || value === undefined) return 0;
  return Number((value / 100).toFixed(2));
};

const formatLocation = (location?: ApiUser['location'] | null) => {
  if (!location) return "Not available";
  const parts = [location.city, location.state, location.country].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Not available";
};

const mapVerificationStatus = (status?: ApiUser['verification_status']) => {
  switch (status) {
    case "verified":
      return "verified";
    case "rejected":
      return "rejected";
    case "pending":
      return "pending";
    default:
      return "pending";
  }
};

const mapRiskLevel = (risk?: string | null): User['riskLevel'] => {
  if (!risk) return "low";
  const normalized = risk.toLowerCase();
  if (normalized === "high" || normalized === "medium" || normalized === "low") {
    return normalized as User['riskLevel'];
  }
  return "low";
};

const mapLoyaltyTier = (tier?: string | null): User['loyaltyTier'] => {
  if (!tier) return "bronze";
  const normalized = tier.toLowerCase();
  if (normalized === "bronze" || normalized === "silver" || normalized === "gold" || normalized === "platinum") {
    return normalized as User['loyaltyTier'];
  }
  return "bronze";
};

const formatPreferredPaymentMethod = (method?: PreferredPaymentMethod | string | null): string => {
  if (!method) return "Not set";
  if (typeof method === "string") return method;
  const parts: string[] = [];
  if (method.type) parts.push(method.type.replace(/_/g, " "));
  if (method.card_type) parts.push(method.card_type);
  if (method.last4) parts.push(`•••• ${method.last4}`);
  return parts.length > 0 ? parts.join(" • ") : "Not set";
};

const buildUserFromApi = (apiUser: ApiUser): User => {
  const preferredCategories = Array.isArray(apiUser.preferences?.preferred_categories) && apiUser.preferences?.preferred_categories.length
    ? apiUser.preferences?.preferred_categories
    : (Array.isArray(apiUser.tags) && apiUser.tags.length > 0 ? apiUser.tags : ["General"]);

  const riskNotes = apiUser.risk_notes
    ? apiUser.risk_notes
        .split(/[\n;]+/)
        .map(note => note.trim())
        .filter(Boolean)
    : [];

  const nameFromParts = `${apiUser.first_name || ""} ${apiUser.last_name || ""}`.trim();

  return {
    id: apiUser.id,
    name: apiUser.display_name || nameFromParts || apiUser.name || apiUser.email,
    email: apiUser.email,
    phone: apiUser.phone || "Not provided",
    joinDate: apiUser.member_since || apiUser.created_at || new Date().toISOString(),
    totalBookings: apiUser.total_bookings ?? 0,
    totalSpent: centsToDollars(apiUser.total_spent_cents),
    status: (apiUser.status as User['status']) || "pending",
    verificationStatus: mapVerificationStatus(apiUser.verification_status),
    location: formatLocation(apiUser.location),
    profileImage: apiUser.avatar_url || undefined,
    averageRating: apiUser.rating_average ?? 0,
    totalReviews: apiUser.rating_count ?? 0,
    preferredCategories,
    lastActive: apiUser.last_active_at || apiUser.updated_at || new Date().toISOString(),
    accountBalance: centsToDollars(apiUser.balance_cents),
    riskLevel: mapRiskLevel(apiUser.risk_level),
    lifetimeValue: centsToDollars(apiUser.ltv_cents),
    preferredPaymentMethod: formatPreferredPaymentMethod(apiUser.preferences?.preferred_payment_method),
    disputes: apiUser.dispute_count ?? apiUser.jobs_disputes ?? 0,
    cancellationRate: apiUser.cancellation_rate_percent ?? apiUser.cancel_rate_percent ?? 0,
    avgBookingValue: centsToDollars(apiUser.avg_booking_value_cents),
    bookingFrequency: apiUser.performance?.booking_frequency || "N/A",
    loyaltyTier: mapLoyaltyTier(apiUser.tier),
    deviceInfo: apiUser.preferences?.device_info || "N/A",
    ipAddress: apiUser.preferences?.ip_address || "N/A",
    referralSource: apiUser.preferences?.referral_source || "N/A",
    riskFactors: riskNotes,
  };
};

const deriveBookingsFromApi = (_apiUser?: ApiUser | null): Booking[] => {
  return [];
};

const deriveReviewsFromApi = (_apiUser?: ApiUser | null): Review[] => {
  return [];
};

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

const formatCurrency = (value: number) => {
  if (Number.isNaN(value)) return currencyFormatter.format(0);
  return currencyFormatter.format(value);
};

const StatSkeletonGrid = () => (
  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>
    ))}
  </div>
);

const CardSectionSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-5 w-40" />
    </CardHeader>
    <CardContent className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </CardContent>
  </Card>
);

const UserProfileSkeleton = ({ onBack }: { onBack: () => void }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-4">
      <Button variant="ghost" onClick={onBack} className="h-8 w-8 p-0" aria-label="Back">
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <div className="space-y-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
    </div>

    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="flex-1 space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-56" />
              </div>
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-6 w-20" />
                ))}
              </div>
            </div>
            <StatSkeletonGrid />
          </div>
        </div>
      </CardContent>
    </Card>

    <div className="flex gap-3 flex-wrap">
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-9 w-32" />
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {Array.from({ length: 2 }).map((_, index) => (
        <Card key={index}>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 5 }).map((__, row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-3 w-3 rounded-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-10" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>

    <CardSectionSkeleton />

    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-48" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              {Array.from({ length: 5 }).map((__, cell) => (
                <Skeleton key={cell} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export function UserProfile({ userId, onBack, prefetchedUser }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const shouldFetch = !prefetchedUser && Boolean(userId);
  const { user: apiUser, isLoading, error, refetch } = useUser(shouldFetch ? userId ?? null : null);
  const resolvedApiUser = prefetchedUser ?? apiUser ?? null;

  const user = useMemo(() => (resolvedApiUser ? buildUserFromApi(resolvedApiUser) : null), [resolvedApiUser]);
  const bookings = useMemo(() => deriveBookingsFromApi(resolvedApiUser), [resolvedApiUser]);
  const reviews = useMemo(() => deriveReviewsFromApi(resolvedApiUser), [resolvedApiUser]);

  if (resolvedApiUser?.role === 'photographer') {
    return (
      <IconProfile
        iconId={resolvedApiUser.photographer_id ?? resolvedApiUser.id}
        prefetchedUser={resolvedApiUser}
        onBack={onBack}
      />
    );
  }

  if (!resolvedApiUser) {
    if (shouldFetch && isLoading) {
      return <UserProfileSkeleton onBack={onBack} />;
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 py-12">
          <div className="text-red-600">Error loading user: {error}</div>
          {shouldFetch && (
            <Button variant="outline" onClick={() => refetch()}>
              Try Again
            </Button>
          )}
          <Button onClick={onBack}>Back to Users</Button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <div className="text-muted-foreground">User not found.</div>
        <Button onClick={onBack}>Back to Users</Button>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Suspended</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Low Risk</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Medium Risk</Badge>;
      case 'high':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">High Risk</Badge>;
      default:
        return <Badge variant="secondary">{risk}</Badge>;
    }
  };

  const getLoyaltyBadge = (tier: string) => {
    const tierColors = {
      bronze: "bg-amber-100 text-amber-800 hover:bg-amber-100",
      silver: "bg-gray-100 text-gray-800 hover:bg-gray-100", 
      gold: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
      platinum: "bg-purple-100 text-purple-800 hover:bg-purple-100"
    };
    return (
      <Badge className={tierColors[tier as keyof typeof tierColors]}>
        {tier.charAt(0).toUpperCase() + tier.slice(1)} Member
      </Badge>
    );
  };

  const getVerificationBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge variant="outline" className="text-green-600 border-green-600">✓ Verified</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">⏳ Pending</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600">✗ Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getBookingStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelled</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'in-progress':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">In Progress</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const timeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="h-8 w-8 p-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">User Profile</h1>
          <p className="text-muted-foreground">Comprehensive user oversight and management</p>
        </div>
      </div>

      {/* Risk Assessment Alert */}
      {user.riskLevel !== 'low' && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>Risk Assessment:</strong> This user has been flagged as {user.riskLevel} risk. 
            {user.riskLevel === 'high' && ' Consider additional monitoring or account restrictions.'}
          </AlertDescription>
        </Alert>
      )}

      {/* User Info Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.profileImage} />
              <AvatarFallback className="text-lg">
                {user.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{user.name}</h2>
                  <div className="flex items-center gap-4 mt-2 text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {user.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {user.phone}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {user.location}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <Activity className="h-4 w-4" />
                    Last active: {timeAgo(user.lastActive)}
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {getStatusBadge(user.status)}
                  {getVerificationBadge(user.verificationStatus)}
                  {getRiskBadge(user.riskLevel)}
                  {getLoyaltyBadge(user.loyaltyTier)}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Member Since</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Total Bookings</p>
                    <p className="text-sm text-muted-foreground">{user.totalBookings}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Total Spent</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(user.totalSpent)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Avg Rating</p>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">{user.averageRating}</span>
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">({user.totalReviews})</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">LTV</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(user.lifetimeValue)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Balance</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(user.accountBalance)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Booking History</TabsTrigger>
          <TabsTrigger value="reviews">Reviews & Ratings</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="security">Security & Risk</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rating Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Rating Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{user.averageRating}</span>
                  <div className="flex items-center gap-2">
                    {renderStars(Math.round(user.averageRating))}
                    <span className="text-muted-foreground">({user.totalReviews} reviews)</span>
                  </div>
                </div>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = reviews.filter(r => r.rating === rating).length;
                    const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={rating} className="flex items-center gap-2">
                        <span className="text-sm w-2">{rating}</span>
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <Progress value={percentage} className="flex-1" />
                        <span className="text-sm text-muted-foreground w-8">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* User Behavior Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Behavior & Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Preferred Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {user.preferredCategories.length > 0 ? (
                      user.preferredCategories.map((category, index) => (
                        <Badge key={index} variant="outline">{category}</Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">No preferences available</span>
                    )}
                  </div>
                </div>
                <div className="pt-4 border-t space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Booking Value</span>
                    <span className="text-sm font-medium">{formatCurrency(user.avgBookingValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Booking Frequency</span>
                    <span className="text-sm font-medium">{user.bookingFrequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Cancellation Rate</span>
                    <span className="text-sm font-medium text-yellow-600">{user.cancellationRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Payment Method</span>
                    <span className="text-sm font-medium">{user.preferredPaymentMethod}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Admin Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 flex-wrap">
                <Button variant="outline" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Send Message
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Process Refund
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  View Transactions
                </Button>
                {user.status === 'active' ? (
                  <Button variant="outline" className="flex items-center gap-2 text-red-600 border-red-600 hover:bg-red-50">
                    <Ban className="h-4 w-4" />
                    Suspend User
                  </Button>
                ) : (
                  <Button variant="outline" className="flex items-center gap-2 text-green-600 border-green-600 hover:bg-green-50">
                    <CheckCircle className="h-4 w-4" />
                    Activate User
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>Booking History ({bookings.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>ICON</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground">
                        No bookings available for this user.
                      </TableCell>
                    </TableRow>
                  ) : (
                    bookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-mono text-sm">{booking.id}</TableCell>
                        <TableCell>{new Date(booking.date).toLocaleDateString()}</TableCell>
                        <TableCell>{booking.iconName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{booking.category}</Badge>
                        </TableCell>
                        <TableCell>{booking.duration}h</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{formatCurrency(booking.amount)}</div>
                            <div className="text-xs text-muted-foreground">
                              Fee: {formatCurrency(booking.serviceFee)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{booking.paymentMethod}</TableCell>
                        <TableCell>{getBookingStatusBadge(booking.status)}</TableCell>
                        <TableCell>
                          {booking.rating ? (
                            <div className="flex items-center gap-1">
                              {renderStars(booking.rating)}
                              <span className="text-sm">({booking.rating})</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">No rating</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Reviews & Ratings ({reviews.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {reviews.length === 0 ? (
                <div className="text-center text-muted-foreground py-6">
                  No reviews available for this user yet.
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="border-b pb-4 last:border-b-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {renderStars(review.rating)}
                          <span className="font-medium">{review.rating}/5</span>
                          <Badge variant="outline" className="text-xs">{review.category}</Badge>
                          {review.flagged && (
                            <Badge className="bg-red-100 text-red-800 text-xs">Flagged</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Booking with {review.iconName} • {new Date(review.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm">{review.comment}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(user.totalSpent)}</div>
                    <div className="text-sm text-muted-foreground">Total Spent</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{formatCurrency(user.lifetimeValue)}</div>
                    <div className="text-sm text-muted-foreground">Lifetime Value</div>
                  </div>
                </div>
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex justify-between">
                    <span className="text-sm">Account Balance</span>
                    <span className="text-sm font-medium">{formatCurrency(user.accountBalance)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Average Booking Value</span>
                    <span className="text-sm font-medium">{formatCurrency(user.avgBookingValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Preferred Payment</span>
                    <span className="text-sm font-medium">{user.preferredPaymentMethod}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Last Payment</div>
                      <div className="text-xs text-muted-foreground">Aug 20, 2024</div>
                    </div>
                    <div className="text-green-600 font-medium">$450.00</div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Refunds Issued</div>
                      <div className="text-xs text-muted-foreground">Total lifetime</div>
                    </div>
                    <div className="text-gray-600 font-medium">$0.00</div>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium">Disputed Charges</div>
                      <div className="text-xs text-muted-foreground">Active disputes</div>
                    </div>
                    <div className="text-yellow-600 font-medium">{user.disputes}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security & Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Account Security</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Email Verification</span>
                        <Badge className="bg-green-100 text-green-800">✓ Verified</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Phone Verification</span>
                        <Badge className="bg-green-100 text-green-800">✓ Verified</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Two-Factor Auth</span>
                        <Badge className="bg-gray-100 text-gray-800">Not Enabled</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Device & Location</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Device</span>
                        <span className="text-muted-foreground">{user.deviceInfo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>IP Address</span>
                        <span className="text-muted-foreground">{user.ipAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Registration Source</span>
                        <span className="text-muted-foreground">{user.referralSource}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Risk Factors</h4>
                  {user.riskFactors.length > 0 ? (
                    <div className="space-y-2">
                      {user.riskFactors.map((factor, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-red-600">
                          <AlertTriangle className="h-4 w-4" />
                          {factor}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No risk factors identified</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}