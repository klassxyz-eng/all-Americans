"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BannersTable } from "./_components/BannersTable";
import { HeroBanner } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

export default function BannersPage() {
    const [banners, setBanners] = useState<HeroBanner[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchBanners();
    }, []);

    const fetchBanners = async () => {
        try {
            const response = await fetch('/api/admin/banners');
            const data = await response.json();
            
            if (response.ok) {
                setBanners(data.banners || []);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch banners",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error fetching banners:', error);
            toast({
                title: "Error",
                description: "Failed to fetch banners",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/banners/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setBanners(banners.filter(banner => banner.id !== id));
                toast({
                    title: "Success",
                    description: "Banner deleted successfully",
                });
            } else {
                toast({
                    title: "Error",
                    description: "Failed to delete banner",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error deleting banner:', error);
            toast({
                title: "Error",
                description: "Failed to delete banner",
                variant: "destructive",
            });
        }
    };

    const handleToggleStatus = async (id: string, isActive: boolean) => {
        try {
            const banner = banners.find(b => b.id === id);
            if (!banner) return;

            const response = await fetch(`/api/admin/banners/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...banner,
                    imageUrl: banner.imageUrl,
                    ctaText: banner.ctaText,
                    ctaLink: banner.ctaLink,
                    displayOrder: banner.displayOrder,
                    isActive,
                }),
            });

            if (response.ok) {
                setBanners(banners.map(b => 
                    b.id === id ? { ...b, isActive } : b
                ));
                toast({
                    title: "Success",
                    description: `Banner ${isActive ? 'activated' : 'deactivated'} successfully`,
                });
            } else {
                toast({
                    title: "Error",
                    description: "Failed to update banner status",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('Error updating banner status:', error);
            toast({
                title: "Error",
                description: "Failed to update banner status",
                variant: "destructive",
            });
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Hero Banners</h1>
                        <p className="text-muted-foreground">
                            Manage the hero carousel images on your homepage
                        </p>
                    </div>
                </div>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Loading banners...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Hero Banners</h1>
                    <p className="text-muted-foreground">
                        Manage the hero carousel images on your homepage
                    </p>
                </div>
                <Link href="/admin/banners/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Banner
                    </Button>
                </Link>
            </div>

            <BannersTable 
                banners={banners}
                onDelete={handleDelete}
                onToggleStatus={handleToggleStatus}
            />
        </div>
    );
}