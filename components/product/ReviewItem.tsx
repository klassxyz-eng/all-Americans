"use client";

import { useState } from "react";
import { Star, ThumbsUp, ThumbsDown, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";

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

interface ReviewItemProps {
    review: Review;
}

export function ReviewItem({ review }: ReviewItemProps) {
    const [userVote, setUserVote] = useState<boolean | null>(null);
    const [helpfulCount, setHelpfulCount] = useState(review.helpful_count);
    const [isVoting, setIsVoting] = useState(false);
    const { toast } = useToast();

    const firstName = review.user?.first_name || 'User'
    const lastName = review.user?.last_name || ''

    const handleHelpfulVote = async (isHelpful: boolean) => {
        setIsVoting(true);
        
        try {
            const response = await fetch(`/api/reviews/${review.id}/helpful`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ isHelpful }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "Failed to vote");
            }

            // Update local state
            if (userVote === isHelpful) {
                // Removing vote
                setUserVote(null);
                setHelpfulCount(prev => isHelpful ? prev - 1 : prev);
            } else if (userVote === null) {
                // New vote
                setUserVote(isHelpful);
                setHelpfulCount(prev => isHelpful ? prev + 1 : prev);
            } else {
                // Changing vote
                setUserVote(isHelpful);
                setHelpfulCount(prev => isHelpful ? prev + 1 : prev - 1);
            }

        } catch (error: any) {
            toast({
                title: "Failed to vote",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsVoting(false);
        }
    };

    const renderStars = (rating: number) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${
                            star <= rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                        }`}
                    />
                ))}
            </div>
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const getInitials = (firstName: string, lastName: string) => {
        const first = firstName.charAt(0) || 'U'
        const last = lastName.charAt(0) || ''
        return `${first}${last}`.toUpperCase();
    };

    return (
        <div className="border-b border-border pb-6 last:border-b-0">
            <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-sm font-semibold">
                    {getInitials(firstName, lastName)}
                </div>

                <div className="flex-1 space-y-3">
                    {/* Header */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-semibold">
                            {firstName} {lastName ? `${lastName.charAt(0)}.` : ''}
                        </span>
                        {review.is_verified_purchase && (
                            <Badge variant="secondary" className="text-xs">
                                <ShieldCheck className="w-3 h-3 mr-1" />
                                Verified Purchase
                            </Badge>
                        )}
                        <span className="text-sm text-muted-foreground">
                            {formatDate(review.created_at)}
                        </span>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-2">
                        {renderStars(review.rating)}
                        <span className="text-sm text-muted-foreground">
                            {review.rating} out of 5 stars
                        </span>
                    </div>

                    {/* Title */}
                    {review.title && (
                        <h5 className="font-semibold text-foreground">
                            {review.title}
                        </h5>
                    )}

                    {/* Comment */}
                    {review.comment && (
                        <p className="text-muted-foreground leading-relaxed">
                            {review.comment}
                        </p>
                    )}

                    {/* Helpful Actions */}
                    <div className="flex items-center gap-4 pt-2">
                        <span className="text-sm text-muted-foreground">
                            Was this review helpful?
                        </span>
                        
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleHelpfulVote(true)}
                                disabled={isVoting}
                                className={`h-8 px-3 ${
                                    userVote === true ? "bg-green-100 text-green-700" : ""
                                }`}
                            >
                                <ThumbsUp className="w-4 h-4 mr-1" />
                                Yes
                                {helpfulCount > 0 && userVote === true && (
                                    <span className="ml-1">({helpfulCount})</span>
                                )}
                            </Button>
                            
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleHelpfulVote(false)}
                                disabled={isVoting}
                                className={`h-8 px-3 ${
                                    userVote === false ? "bg-red-100 text-red-700" : ""
                                }`}
                            >
                                <ThumbsDown className="w-4 h-4 mr-1" />
                                No
                            </Button>
                        </div>
                        
                        {helpfulCount > 0 && userVote !== true && (
                            <span className="text-sm text-muted-foreground">
                                {helpfulCount} people found this helpful
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}