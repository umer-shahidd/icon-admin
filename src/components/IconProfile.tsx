import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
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
  Award,
  Eye
} from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { useUser } from "../hooks/api/useUsers";
import { User as ApiUser } from "../lib/api/users";

interface IconProfileProps {
  iconId?: string;
  onBack: () => void;
  prefetchedUser?: ApiUser;
}

interface Icon {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  joinDate: string;
  tier: 'rising' | 'trusted' | 'elite';
  rating: number;
  totalJobs: number;
  completionRate: number;
  totalEarnings: number;
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  specialties: string[];
  profileImage?: string;
  totalReviews: number;
  responseRate: number;
  averageResponseTime: string;
  bio: string;
  portfolio: string[];
  verificationStatus: 'verified' | 'pending' | 'rejected';
}

interface Job {
  id: string;
  date: string;
  customerName: string;
  category: string;
  amount: number;
  status: 'completed' | 'cancelled' | 'pending' | 'in-progress';
  duration: number;
  location: string;
  rating?: number;
  review?: string;
}

interface Review {
  id: string;
  jobId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  category: string;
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

const mapIconTier = (tier?: string | null): Icon['tier'] => {
  if (!tier) return "rising";
  const normalized = tier.toLowerCase();
  if (normalized === "rising" || normalized === "trusted" || normalized === "elite") {
    return normalized as Icon['tier'];
  }
  return "rising";
};

const mapVerificationStatus = (status?: ApiUser['verification_status']): Icon['verificationStatus'] => {
  switch (status) {
    case "verified":
      return "verified";
    case "rejected":
      return "rejected";
    default:
      return "pending";
  }
};

const buildIconFromApi = (apiUser: ApiUser): Icon => {
  const nameFromParts = `${apiUser.first_name || ""} ${apiUser.last_name || ""}`.trim();
  return {
    id: apiUser.id,
    name: apiUser.display_name || nameFromParts || apiUser.name || apiUser.email,
    email: apiUser.email,
    phone: apiUser.phone || "Not provided",
    location: formatLocation(apiUser.location),
    joinDate: apiUser.member_since || apiUser.created_at || new Date().toISOString(),
    tier: mapIconTier(apiUser.tier),
    rating: apiUser.rating_average ?? 0,
    totalJobs: apiUser.jobs_total ?? apiUser.total_bookings ?? 0,
    completionRate: apiUser.completion_rate_percent ?? apiUser.performance?.completion_rate ?? 0,
    totalEarnings: centsToDollars(apiUser.total_earnings_cents),
    status: (apiUser.status as Icon['status']) || "pending",
    specialties: apiUser.specialties?.length ? apiUser.specialties : ["General"],
    profileImage: apiUser.avatar_url || undefined,
    totalReviews: apiUser.rating_count ?? 0,
    responseRate: apiUser.response_rate_percent ?? apiUser.performance?.response_rate ?? 0,
    averageResponseTime: apiUser.performance?.average_response_time || "N/A",
    bio: apiUser.preferences?.bio || "No bio provided.",
    portfolio: apiUser.portfolio_urls ?? [],
    verificationStatus: mapVerificationStatus(apiUser.verification_status),
  };
};

const deriveJobsFromApi = (_apiUser?: ApiUser | null): Job[] => {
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
  if (Number.isNaN(value)) {
    return currencyFormatter.format(0);
  }
  return currencyFormatter.format(value);
};

const IconStatsSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-16" />
      </div>
    ))}
  </div>
);

const IconProfileSkeleton = ({ onBack }: { onBack: () => void }) => (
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
                <Skeleton className="h-4 w-72" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
            <IconStatsSkeleton />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-6 w-24" />
              ))}
            </div>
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
              <div key={row} className="flex items-center justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>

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

export function IconProfile({ iconId, onBack, prefetchedUser }: IconProfileProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const shouldFetch = !prefetchedUser && Boolean(iconId);
  const { user: apiUser, isLoading, error, refetch } = useUser(shouldFetch ? iconId ?? null : null);
  const resolvedApiUser = prefetchedUser ?? apiUser ?? null;

  const icon = useMemo(() => (resolvedApiUser ? buildIconFromApi(resolvedApiUser) : null), [resolvedApiUser]);
  const jobs = useMemo(() => deriveJobsFromApi(resolvedApiUser), [resolvedApiUser]);
  const reviews = useMemo(() => deriveReviewsFromApi(resolvedApiUser), [resolvedApiUser]);

  if (!resolvedApiUser) {
    if (shouldFetch && isLoading) {
      return <IconProfileSkeleton onBack={onBack} />;
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 py-12">
          <div className="text-red-600">Error loading ICON: {error}</div>
          {shouldFetch && (
            <Button variant="outline" onClick={() => refetch()}>
              Try Again
            </Button>
          )}
          <Button onClick={onBack}>Back to ICONs</Button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-4 py-12">
        <div className="text-muted-foreground">ICON not found.</div>
        <Button onClick={onBack}>Back to ICONs</Button>
      </div>
    );
  }

  if (!icon) {
    return null;
  }

  const monthlyEarnings = centsToDollars(resolvedApiUser.monthly_earnings_cents);
  const averagePerJob = icon.totalJobs > 0 ? icon.totalEarnings / icon.totalJobs : 0;

  const getTierBadge = (tier: string) => {
    const tierColors = {
      rising: "bg-blue-100 text-blue-800 hover:bg-blue-100",
      trusted: "bg-green-100 text-green-800 hover:bg-green-100", 
      elite: "bg-purple-100 text-purple-800 hover:bg-purple-100"
    };
    const tierLabels = {
      rising: "Rising ICON",
      trusted: "Trusted ICON",
      elite: "Elite ICON"
    };
    return (
      <Badge className={tierColors[tier as keyof typeof tierColors]}>
        <Award className="h-3 w-3 mr-1" />
        {tierLabels[tier as keyof typeof tierLabels]}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Inactive</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Suspended</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getJobStatusBadge = (status: string) => {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="h-8 w-8 p-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">ICON Profile</h1>
          <p className="text-muted-foreground">Detailed photographer information and performance</p>
        </div>
      </div>

      {/* ICON Info Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={icon.profileImage} />
              <AvatarFallback className="text-lg">
                {icon.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{icon.name}</h2>
                  <div className="flex items-center gap-4 mt-2 text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {icon.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      {icon.phone}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {icon.location}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{icon.bio}</p>
                </div>
                <div className="flex gap-2">
                  {getStatusBadge(icon.status)}
                  {getTierBadge(icon.tier)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">ICON Since</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(icon.joinDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Total Jobs</p>
                    <p className="text-sm text-muted-foreground">{icon.totalJobs}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Total Earned</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(icon.totalEarnings)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Rating</p>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">{icon.rating}</span>
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">({icon.totalReviews})</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Completion</p>
                    <p className="text-sm text-muted-foreground">{icon.completionRate}%</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {icon.specialties.length > 0 ? (
                  icon.specialties.map((specialty, index) => (
                    <Badge key={index} variant="outline">{specialty}</Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No specialties listed</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="jobs">Job History</TabsTrigger>
          <TabsTrigger value="reviews">Reviews & Ratings</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Completion Rate</span>
                    <span className="text-sm font-medium">{icon.completionRate}%</span>
                  </div>
                  <Progress value={icon.completionRate} className="h-2" />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Response Rate</span>
                    <span className="text-sm font-medium">{icon.responseRate}%</span>
                  </div>
                  <Progress value={icon.responseRate} className="h-2" />
                </div>
                <div className="pt-4 border-t space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Response Time</span>
                    <span className="text-sm font-medium">{icon.averageResponseTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Jobs This Month</span>
                    <span className="text-sm font-medium">23</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Repeat Customers</span>
                    <span className="text-sm font-medium">67%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rating Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Rating Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{icon.rating}</span>
                  <div className="flex items-center gap-2">
                    {renderStars(Math.round(icon.rating))}
                    <span className="text-muted-foreground">({icon.totalReviews} reviews)</span>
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
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Admin Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Button variant="outline" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Send Message
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Process Payout
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  Update Tier
                </Button>
                {icon.status === 'active' ? (
                  <Button variant="outline" className="flex items-center gap-2 text-red-600 border-red-600 hover:bg-red-50">
                    <Ban className="h-4 w-4" />
                    Suspend ICON
                  </Button>
                ) : (
                  <Button variant="outline" className="flex items-center gap-2 text-green-600 border-green-600 hover:bg-green-50">
                    <CheckCircle className="h-4 w-4" />
                    Activate ICON
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs">
          <Card>
            <CardHeader>
              <CardTitle>Job History ({jobs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No job history available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    jobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell>{new Date(job.date).toLocaleDateString()}</TableCell>
                        <TableCell>{job.customerName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{job.category}</Badge>
                        </TableCell>
                        <TableCell>{job.duration}h</TableCell>
                        <TableCell>{formatCurrency(job.amount)}</TableCell>
                        <TableCell>{getJobStatusBadge(job.status)}</TableCell>
                        <TableCell>
                          {job.rating ? (
                            <div className="flex items-center gap-1">
                              {renderStars(job.rating)}
                              <span className="text-sm">({job.rating})</span>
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
                  No reviews submitted for this ICON yet.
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
                        </div>
                        <p className="text-sm text-muted-foreground">
                          By {review.customerName} • {new Date(review.date).toLocaleDateString()}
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

        <TabsContent value="earnings">
          <Card>
            <CardHeader>
              <CardTitle>Earnings Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(icon.totalEarnings)}</div>
                  <div className="text-sm text-muted-foreground">Total Earnings</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{formatCurrency(monthlyEarnings)}</div>
                  <div className="text-sm text-muted-foreground">This Month</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{formatCurrency(averagePerJob)}</div>
                  <div className="text-sm text-muted-foreground">Avg per Job</div>
                </div>
              </div>
              <div className="pt-4">
                <p className="text-muted-foreground">Detailed earnings analytics coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="portfolio">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              {icon.portfolio.length === 0 ? (
                <div className="text-center text-muted-foreground py-6">
                  No portfolio items uploaded yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {icon.portfolio.map((image, index) => (
                    <div key={index} className="aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      <img
                        src={image}
                        alt={`Portfolio ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}