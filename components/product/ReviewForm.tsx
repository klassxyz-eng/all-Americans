"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const reviewSchema = z.object({
    rating: z.number().min(1, "Please select a rating").max(5),
    title: z.string().max(200, "Title must be less than 200 characters").optional(),
    comment: z.string().max(2000, "Comment must be less than 2000 characters").optional(),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
    productId: string;
    onSubmit: (review: any) => void;
    onCancel: () => void;
}

export function ReviewForm({ productId, onSubmit, onCancel }: ReviewFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hoveredRating, setHoveredRating] = useState(0);
    const { toast } = useToast();

    const form = useForm<ReviewFormData>({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            rating: 0,
            title: "",
            comment: "",
        },
    });

    const watchedRating = form.watch("rating");

    const handleSubmit = async (data: ReviewFormData) => {
        setIsSubmitting(true);
        
        try {
            const response = await fetch(`/api/products/${productId}/reviews`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to submit review");
            }

            toast({
                title: "Review submitted!",
                description: "Thank you for your feedback.",
            });

            onSubmit(result.review);
        } catch (error: any) {
            toast({
                title: "Failed to submit review",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStarRating = () => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                    const isActive = star <= (hoveredRating || watchedRating);
                    return (
                        <button
                            key={star}
                            type="button"
                            onClick={() => form.setValue("rating", star)}
                            onMouseEnter={() => setHoveredRating(star)}
                            onMouseLeave={() => setHoveredRating(0)}
                            className="p-1 hover:scale-110 transition-transform"
                        >
                            <Star
                                className={`w-8 h-8 transition-colors ${
                                    isActive
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300 hover:text-yellow-400"
                                }`}
                            />
                        </button>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="border rounded-lg p-6 bg-background">
            <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-semibold">Write a Review</h4>
                <Button variant="ghost" size="sm" onClick={onCancel}>
                    <X className="w-4 h-4" />
                </Button>
            </div>

            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                {/* Rating */}
                <div className="space-y-2">
                    <Label>Rating *</Label>
                    {renderStarRating()}
                    {form.formState.errors.rating && (
                        <p className="text-sm text-red-600">
                            {form.formState.errors.rating.message}
                        </p>
                    )}
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <Label htmlFor="title">Review Title (Optional)</Label>
                    <Input
                        id="title"
                        placeholder="Summarize your experience..."
                        {...form.register("title")}
                    />
                    {form.formState.errors.title && (
                        <p className="text-sm text-red-600">
                            {form.formState.errors.title.message}
                        </p>
                    )}
                </div>

                {/* Comment */}
                <div className="space-y-2">
                    <Label htmlFor="comment">Your Review (Optional)</Label>
                    <Textarea
                        id="comment"
                        placeholder="Tell others about your experience with this product..."
                        rows={4}
                        {...form.register("comment")}
                    />
                    {form.formState.errors.comment && (
                        <p className="text-sm text-red-600">
                            {form.formState.errors.comment.message}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Submitting..." : "Submit Review"}
                    </Button>
                </div>
            </form>
        </div>
    );
}