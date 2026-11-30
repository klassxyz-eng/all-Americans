"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { BannerForm } from "../../_components/BannerForm";
import { HeroBanner } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

export default function EditBannerPage() {
    const params = useParams();
    const { toast } = useToast();
    const [banner, setBanner] = useState<HeroBanner | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchBanner(params.id as string);
        }
    }, [params.id]);

    const fetchBanner = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/banners/${id}`);
            const data = await response.json();
            
            if (response.ok) {
                setBanner(data.banner);
            } else {
                toast({
                    title: "Error",
                    description: "Banner not found",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error fetching banner:', error);
            toast({
                title: "Error",
                description: "Failed to fetch banner",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Edit Banner</h1>
                    <p className="text-muted-foreground">Loading banner...</p>
                </div>
            </div>
        );
    }

    if (!banner) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Edit Banner</h1>
                    <p className="text-muted-foreground text-red-600">Banner not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Edit Banner</h1>
                <p className="text-muted-foreground">
                    Update your hero banner settings
                </p>
            </div>

            <div className="bg-card rounded-lg border p-6">
                <BannerForm banner={banner} mode="edit" />
            </div>
        </div>
    );
}