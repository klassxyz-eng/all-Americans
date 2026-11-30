"use client";

import { useEffect, useState } from "react";
import { CampaignSection, CAMPAIGN_SECTION_POSITIONS } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";
import { CampaignSectionCard } from "./_components/CampaignSectionCard";

export default function CampaignSectionsPage() {
    const [sections, setSections] = useState<CampaignSection[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchSections();
    }, []);

    const fetchSections = async () => {
        try {
            const response = await fetch("/api/admin/campaign-sections");
            const data = await response.json();

            if (response.ok) {
                setSections(data.sections || []);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch campaign sections",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error fetching campaign sections:", error);
            toast({
                title: "Error",
                description: "Failed to fetch campaign sections",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (sectionData: Partial<CampaignSection>) => {
        const response = await fetch("/api/admin/campaign-sections", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sectionData),
        });

        if (!response.ok) {
            throw new Error("Failed to save campaign section");
        }

        const data = await response.json();

        setSections((prev) => {
            const existingIndex = prev.findIndex(
                (section) => section.positionKey === sectionData.positionKey
            );
            if (existingIndex >= 0) {
                const updated = [...prev];
                updated[existingIndex] = data.section;
                return updated;
            }
            return [...prev, data.section];
        });
    };

    const getSectionForPosition = (positionKey: string) => {
        return sections.find((section) => section.positionKey === positionKey);
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Campaign Sections</h1>
                    <p className="text-muted-foreground">Loading campaign sections...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Campaign Sections</h1>
                <p className="text-muted-foreground">
                    Manage the three homepage campaign sections. Each can use an image or video.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {Object.entries(CAMPAIGN_SECTION_POSITIONS).map(([key, { label, description }]) => (
                    <CampaignSectionCard
                        key={key}
                        positionKey={key}
                        label={label}
                        description={description}
                        currentSection={getSectionForPosition(key)}
                        onSave={handleSave}
                    />
                ))}
            </div>
        </div>
    );
}
