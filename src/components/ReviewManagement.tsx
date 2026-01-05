import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  Flag, 
  Eye,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter
} from "lucide-react";
import { 
  useReviewSummary, 
  useReviews, 
  useFlaggedReviews, 
  useReview,
  useApproveReview,
  useFlagReview,
  useRejectReview
} from "../hooks/api/useReviews";
import { Review as ApiReview } from "../lib/api/reviews";
import { Skeleton } from "./ui/skeleton";

interface Review {
  id: string;
  bookingId: string;
  clientName: string;
  iconName: string;
  rating: number;
  comment: string;
  date: string;
  status: 'approved' | 'pending' | 'flagged' | 'rejected';
  category: string;
  response?: string;
  responseDate?: string;
  helpfulVotes: number;
  reportCount: number;
}

// Helper function to convert API review to component review
const mapApiReviewToComponent = (apiReview: ApiReview): Review => {
  return {
    id: apiReview.id,
    bookingId: apiReview.bookingId,
    clientName: apiReview.client.name,
    iconName: apiReview.icon.name,
    rating: apiReview.rating,
    comment: apiReview.comment,
    date: apiReview.createdAt,
    status: apiReview.status,
    category: apiReview.category,
    response: apiReview.iconResponse?.text,
    responseDate: apiReview.iconResponse?.respondedAt,
    helpfulVotes: apiReview.helpfulCount,
    reportCount: apiReview.reportsCount,
  };
};

export function ReviewManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('reviews');

  // Memoize params to prevent unnecessary re-renders
  const reviewsParams = useMemo(() => {
    if (activeTab === 'analytics') {
      return {}; // No filters for analytics
    }
    return {
      status: statusFilter !== 'all' ? statusFilter as any : undefined,
      search: searchTerm || undefined,
    };
  }, [activeTab, statusFilter, searchTerm]);

  // API Hooks
  const { summary, isLoading: summaryLoading, refetch: refetchSummary } = useReviewSummary();
  const { reviews: apiReviews, isLoading: reviewsLoading, refetch: refetchReviews } = useReviews(
    reviewsParams,
    activeTab === 'reviews' || activeTab === 'analytics'
  );
  const { reviews: flaggedApiReviews, isLoading: flaggedLoading, refetch: refetchFlagged } = useFlaggedReviews(
    undefined,
    activeTab === 'flagged'
  );
  const { review: selectedApiReview, isLoading: selectedLoading, refetch: refetchSelected } = useReview(
    selectedReviewId,
    !!selectedReviewId
  );
  
  const { approveReview, isLoading: approving } = useApproveReview();
  const { flagReview, isLoading: flagging } = useFlagReview();
  const { rejectReview, isLoading: rejecting } = useRejectReview();

  // Convert API reviews to component format
  const reviews = useMemo(() => {
    if (activeTab === 'flagged') {
      return flaggedApiReviews.map(mapApiReviewToComponent);
    }
    return apiReviews.map(mapApiReviewToComponent);
  }, [apiReviews, flaggedApiReviews, activeTab]);

  // All reviews for analytics (unfiltered)
  const allReviewsForAnalytics = useMemo(() => {
    return apiReviews.map(mapApiReviewToComponent);
  }, [apiReviews]);

  const selectedReview = useMemo(() => {
    if (!selectedApiReview) return null;
    return mapApiReviewToComponent(selectedApiReview);
  }, [selectedApiReview]);

  const handleStatusUpdate = async (reviewId: string, newStatus: 'approved' | 'flagged' | 'rejected') => {
    try {
      if (newStatus === 'approved') {
        await approveReview(reviewId);
      } else if (newStatus === 'flagged') {
        await flagReview(reviewId);
      } else if (newStatus === 'rejected') {
        await rejectReview(reviewId);
      }
      
      // Refetch data after status update
      refetchReviews();
      refetchFlagged();
      refetchSummary();
      
      // If the selected review was updated, refetch it
      if (selectedReviewId === reviewId) {
        refetchSelected();
      }
    } catch (error) {
      // Error is already handled by the hooks with toast
    }
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      flagged: { color: 'bg-red-100 text-red-800', icon: Flag },
      rejected: { color: 'bg-gray-100 text-gray-800', icon: ThumbsDown }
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

  const filteredReviews = useMemo(() => {
    return reviews.filter(review => {
      const matchesSearch = 
        review.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.iconName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.comment.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || review.status === statusFilter;
      const matchesRating = ratingFilter === 'all' || 
        (ratingFilter === 'high' && review.rating >= 4) ||
        (ratingFilter === 'medium' && review.rating === 3) ||
        (ratingFilter === 'low' && review.rating <= 2);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [reviews, searchTerm, statusFilter, ratingFilter]);

  return (
    <div className="overflow-y-auto -mx-6 -my-6 px-6 py-6" style={{ height: 'calc(100vh - 5rem)', maxHeight: 'calc(100vh - 5rem)' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Reviews & Ratings Management</h1>
          <p className="text-muted-foreground">Monitor and moderate customer feedback</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Average Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-9 w-20" />
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {summary?.averageRating.value.toFixed(1) || '0.0'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {summary?.averageRating.delta && summary.averageRating.delta >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={summary?.averageRating.delta && summary.averageRating.delta >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {summary?.averageRating.delta && summary.averageRating.delta >= 0 ? '+' : ''}
                    {summary?.averageRating.delta.toFixed(1) || '0.0'}
                  </span>
                  <span className="text-muted-foreground">vs last month</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-9 w-20" />
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {summary?.totalReviews.value.toLocaleString() || '0'}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {summary?.totalReviews.delta && summary.totalReviews.delta >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={summary?.totalReviews.delta && summary.totalReviews.delta >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {summary?.totalReviews.delta && summary.totalReviews.delta >= 0 ? '+' : ''}
                    {summary?.totalReviews.delta.toLocaleString() || '0'}
                  </span>
                  <span className="text-muted-foreground">this month</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-red-600" />
              Flagged Reviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-9 w-20" />
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {summary?.flaggedReviews.value.toLocaleString() || '0'}
                </div>
                <p className="text-muted-foreground">Require moderation</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <Skeleton className="h-9 w-20" />
            ) : (
              <>
                <div className="text-3xl font-bold">
                  {summary?.responseRate.value.toFixed(0) || '0'}%
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {summary?.responseRate.delta && summary.responseRate.delta >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={summary?.responseRate.delta && summary.responseRate.delta >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {summary?.responseRate.delta && summary.responseRate.delta >= 0 ? '+' : ''}
                    {summary?.responseRate.delta.toFixed(0) || '0'}%
                  </span>
                  <span className="text-muted-foreground">vs last month</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="reviews">All Reviews</TabsTrigger>
          <TabsTrigger value="flagged">Flagged Reviews</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search reviews, clients, or photographers..."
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
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="flagged">Flagged</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="high">4-5 Stars</SelectItem>
                    <SelectItem value="medium">3 Stars</SelectItem>
                    <SelectItem value="low">1-2 Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Reviews Table */}
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Review</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>ICON</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reports</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviewsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex items-center justify-center">
                          <div className="text-muted-foreground">Loading reviews...</div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredReviews.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="text-muted-foreground">No reviews found</div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReviews.map((review) => (
                      <TableRow key={review.id}>
                        <TableCell className="max-w-md">
                          <div>
                            <div className="font-medium">{review.clientName}</div>
                            <div className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {review.comment}
                            </div>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {review.category}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getRatingStars(review.rating)}
                            <span className="ml-1 text-sm font-medium">{review.rating}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>
                                {review.iconName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{review.iconName}</span>
                          </div>
                        </TableCell>
                        <TableCell>{new Date(review.date).toLocaleDateString()}</TableCell>
                        <TableCell>{getStatusBadge(review.status)}</TableCell>
                        <TableCell>
                          {review.reportCount > 0 && (
                            <Badge variant="destructive">{review.reportCount}</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedReviewId(review.id)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Review Details</DialogTitle>
                                </DialogHeader>
                                {selectedLoading ? (
                                  <div className="py-8 text-center text-muted-foreground">Loading review details...</div>
                                ) : selectedReview ? (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium">Client</label>
                                        <p>{selectedReview.clientName}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">ICON</label>
                                        <p>{selectedReview.iconName}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Booking ID</label>
                                        <p>{selectedReview.bookingId}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Category</label>
                                        <p>{selectedReview.category}</p>
                                      </div>
                                    </div>
                                    
                                    <div>
                                      <label className="text-sm font-medium">Rating</label>
                                      <div className="flex items-center gap-1 mt-1">
                                        {getRatingStars(selectedReview.rating)}
                                        <span className="ml-2">{selectedReview.rating}/5</span>
                                      </div>
                                    </div>

                                    <div>
                                      <label className="text-sm font-medium">Review Comment</label>
                                      <p className="mt-1 p-3 bg-gray-50 rounded-lg">{selectedReview.comment}</p>
                                    </div>

                                    {selectedReview.response && (
                                      <div>
                                        <label className="text-sm font-medium">ICON Response</label>
                                        <p className="mt-1 p-3 bg-blue-50 rounded-lg">{selectedReview.response}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                          Responded on {new Date(selectedReview.responseDate!).toLocaleDateString()}
                                        </p>
                                      </div>
                                    )}

                                    <div className="flex items-center gap-4">
                                      <div className="flex items-center gap-1">
                                        <ThumbsUp className="h-4 w-4 text-green-600" />
                                        <span>{selectedReview.helpfulVotes} helpful</span>
                                      </div>
                                      {selectedReview.reportCount > 0 && (
                                        <div className="flex items-center gap-1">
                                          <Flag className="h-4 w-4 text-red-600" />
                                          <span>{selectedReview.reportCount} reports</span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex gap-2 pt-4 border-t">
                                      <Button 
                                        size="sm"
                                        disabled={approving || flagging || rejecting}
                                        onClick={() => handleStatusUpdate(selectedReview.id, 'approved')}
                                      >
                                        Approve
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        disabled={approving || flagging || rejecting}
                                        onClick={() => handleStatusUpdate(selectedReview.id, 'flagged')}
                                      >
                                        Flag
                                      </Button>
                                      <Button 
                                        variant="destructive" 
                                        size="sm"
                                        disabled={approving || flagging || rejecting}
                                        onClick={() => handleStatusUpdate(selectedReview.id, 'rejected')}
                                      >
                                        Reject
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="py-8 text-center text-muted-foreground">Review not found</div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flagged" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reviews Requiring Immediate Attention</CardTitle>
            </CardHeader>
            <CardContent>
              {flaggedLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading flagged reviews...</div>
              ) : reviews.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">No flagged reviews found</div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium">{review.clientName}</span>
                            <span className="text-muted-foreground">→</span>
                            <span className="font-medium">{review.iconName}</span>
                            <div className="flex items-center gap-1">
                              {getRatingStars(review.rating)}
                            </div>
                          </div>
                          <p className="text-sm mb-2">{review.comment}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Booking: {review.bookingId}</span>
                            <span>Date: {new Date(review.date).toLocaleDateString()}</span>
                            {review.reportCount > 0 && (
                              <span className="text-red-600 font-medium">
                                {review.reportCount} reports
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm"
                            disabled={approving || rejecting}
                            onClick={() => handleStatusUpdate(review.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            disabled={approving || rejecting}
                            onClick={() => handleStatusUpdate(review.id, 'rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Rating Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {reviewsLoading ? (
                  <div className="py-8 text-center text-muted-foreground">Loading analytics...</div>
                ) : (
                  <div className="space-y-3">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = allReviewsForAnalytics.filter(r => r.rating === rating).length;
                      const percentage = allReviewsForAnalytics.length > 0 
                        ? (count / allReviewsForAnalytics.length) * 100 
                        : 0;
                      
                      return (
                        <div key={rating} className="flex items-center gap-3">
                          <div className="flex items-center gap-1 w-20">
                            <span>{rating}</span>
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          </div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm text-muted-foreground w-12">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Review Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Average Response Time</span>
                    <span className="font-medium">18 hours</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Reviews with Photos</span>
                    <span className="font-medium">34%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Repeat Customers</span>
                    <span className="font-medium">67%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Review Helpfulness Rate</span>
                    <span className="font-medium">78%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {reviewsLoading ? (
                <div className="py-8 text-center text-muted-foreground">Loading analytics...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(() => {
                    // Get unique categories from all reviews
                    const categories = Array.from(new Set(allReviewsForAnalytics.map(r => r.category)));
                    
                    return categories.length > 0 ? (
                      categories.map((category) => {
                        const categoryReviews = allReviewsForAnalytics.filter(r => r.category === category);
                        const avgRating = categoryReviews.length > 0
                          ? categoryReviews.reduce((sum, r) => sum + r.rating, 0) / categoryReviews.length
                          : 0;
                        
                        return (
                          <div key={category} className="border rounded-lg p-4">
                            <h3 className="font-medium mb-2">{category}</h3>
                            <div className="space-y-2">
                              <div className="flex items-center gap-1">
                                {getRatingStars(Math.round(avgRating))}
                                <span className="text-sm">{avgRating.toFixed(1)}</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {categoryReviews.length} reviews
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-full text-center text-muted-foreground py-4">
                        No category data available
                      </div>
                    );
                  })()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}