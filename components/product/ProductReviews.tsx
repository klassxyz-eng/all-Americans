"use client";

import { useState, useEffect } from "react";
import { Star, ThumbsUp, ThumbsDown, MessageSquare, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ReviewForm } from "@/components/product/ReviewForm";
import { ReviewItem } from "@/components/product/ReviewItem";

interface Review {
    id: string;
    rating: number;
    title?: string;
    comment?: string;
    is_verified_purchase: boolean;
    helpful_count: number;
    created_at: string;
    user: {
        first_name: string;
        last_name: string;
    };
}

interface RatingDistribution {
    rating: number;
    count: number;
}

interface ProductReviewsProps {
    productId: string;
    averageRating: number;
    totalReviews: number;
}

export function ProductReviews({ productId, averageRating, totalReviews }: ProductReviewsProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [sortBy, setSortBy] = useState("newest");
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [statsAverageRating, setStatsAverageRating] = useState(averageRating);
    const [statsTotalReviews, setStatsTotalReviews] = useState(totalReviews);

    useEffect(() => {
        fetchReviews(1, sortBy);
    }, [productId, sortBy]);

    const fetchReviews = async (pageNum: number, sort: string) => {
        try {
            setIsLoading(pageNum === 1);
            const response = await fetch(
                `/api/products/${productId}/reviews?page=${pageNum}&sort=${sort}&limit=10`
            );
            const data = await response.json();

            if (pageNum === 1) {
                setReviews(data.reviews);
                setRatingDistribution(data.ratingDistribution);
                if (typeof data.averageRating === 'number') setStatsAverageRating(data.averageRating);
                if (typeof data.totalReviews === 'number') setStatsTotalReviews(data.totalReviews);
            } else {
                setReviews(prev => [...prev, ...data.reviews]);
            }

            setHasMore(data.pagination.page < data.pagination.totalPages);
            setPage(pageNum);
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReviewSubmitted = (newReview: Review) => {
        setReviews(prev => [newReview, ...prev]);
        setShowReviewForm(false);
        // Refresh to get updated stats
        fetchReviews(1, sortBy);
    };

    const loadMore = () => {
        if (!isLoading && hasMore) {
            fetchReviews(page + 1, sortBy);
        }
    };

    const renderStars = (rating: number, size = "w-4 h-4") => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`${size} ${
                            star <= rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                        }`}
                    />
                ))}
            </div>
        );
    };

    const renderRatingDistribution = () => {
        if (!ratingDistribution || ratingDistribution.length === 0) {
            return (
                <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center gap-2 text-sm">
                            <span className="w-8">{rating}</span>
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div className="bg-yellow-400 h-2 rounded-full w-0" />
                            </div>
                            <span className="w-8 text-right text-muted-foreground">0</span>
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => {
                    const data = ratingDistribution.find(r => r.rating === rating);

                    const count = data?.count || 0;
                    const percentage = statsTotalReviews > 0 ? (count / statsTotalReviews) * 100 : 0;
                    
                    return (
                        <div key={rating} className="flex items-center gap-2 text-sm">
                            <span className="w-8">{rating}</span>
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                            <span className="w-8 text-right text-muted-foreground">
                                {count}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {/* Reviews Summary */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="text-2xl font-semibold">Customer Reviews</h3>
                    <div className="flex items-center gap-4">
                        <div className="text-4xl font-bold">{statsAverageRating.toFixed(1)}</div>
                        <div className="space-y-1">
                            {renderStars(statsAverageRating, "w-5 h-5")}
                            <p className="text-sm text-muted-foreground">
                                Based on {statsTotalReviews} review{statsTotalReviews !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <h4 className="font-semibold">Rating Distribution</h4>
                    {renderRatingDistribution()}
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <Button
                    onClick={() => setShowReviewForm(true)}
                    className="flex items-center gap-2"
                >
                    <MessageSquare className="w-4 h-4" />
                    Write a Review
                </Button>
                
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest First</SelectItem>
                            <SelectItem value="oldest">Oldest First</SelectItem>
                            <SelectItem value="rating_high">Highest Rating</SelectItem>
                            <SelectItem value="rating_low">Lowest Rating</SelectItem>
                            <SelectItem value="helpful">Most Helpful</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Review Form */}
            {showReviewForm && (
                <ReviewForm
                    productId={productId}
                    onSubmit={handleReviewSubmitted}
                    onCancel={() => setShowReviewForm(false)}
                />
            )}

            {/* Reviews List */}
            <div className="space-y-6">
                {isLoading && page === 1 ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                ) : reviews && reviews.length > 0 ? (
                    <>
                        {reviews.map((review) => (
                            <ReviewItem key={review.id} review={review} />
                        ))}
                        
                        {hasMore && (
                            <div className="text-center">
                                <Button
                                    variant="outline"
                                    onClick={loadMore}
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Loading..." : "Load More Reviews"}
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-12">
                        <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h4 className="text-lg font-semibold mb-2">No reviews yet</h4>
                        <p className="text-muted-foreground mb-4">
                            Be the first to share your thoughts about this product.
                        </p>
                        <Button onClick={() => setShowReviewForm(true)}>
                            Write the First Review
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}