"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SafeImage } from "@/components/ui/safe-image";
import { MoreHorizontal, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { HeroBanner } from "@/lib/types";

interface BannersTableProps {
    banners: HeroBanner[];
    onDelete: (id: string) => void;
    onToggleStatus: (id: string, isActive: boolean) => void;
}

export function BannersTable({ banners, onDelete, onToggleStatus }: BannersTableProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this banner?")) return;
        
        setDeletingId(id);
        try {
            await onDelete(id);
        } finally {
            setDeletingId(null);
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        await onToggleStatus(id, !currentStatus);
    };

    if (banners.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No banners found</p>
                <Link href="/admin/banners/new">
                    <Button>Create Your First Banner</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-20">Image</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Subtitle</TableHead>
                        <TableHead>CTA</TableHead>
                        <TableHead>Order</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-20">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {banners.map((banner) => (
                        <TableRow key={banner.id}>
                            <TableCell>
                                <div className="w-16 h-10 relative rounded overflow-hidden bg-muted">
                                    <SafeImage
                                        src={banner.imageUrl}
                                        alt={banner.title}
                                        fill
                                        className="object-cover"
                                        sizes="64px"
                                    />
                                </div>
                            </TableCell>
                            <TableCell className="font-medium">
                                {banner.title}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                                {banner.subtitle}
                            </TableCell>
                            <TableCell>
                                <span className="text-sm bg-muted px-2 py-1 rounded">
                                    {banner.ctaText}
                                </span>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">
                                    {banner.displayOrder}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={banner.isActive ? "default" : "secondary"}>
                                    {banner.isActive ? "Active" : "Inactive"}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <Link href={`/admin/banners/${banner.id}/edit`}>
                                                <Edit className="h-4 w-4 mr-2" />
                                                Edit
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => handleToggleStatus(banner.id, banner.isActive)}
                                        >
                                            {banner.isActive ? (
                                                <>
                                                    <EyeOff className="h-4 w-4 mr-2" />
                                                    Deactivate
                                                </>
                                            ) : (
                                                <>
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Activate
                                                </>
                                            )}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() => handleDelete(banner.id)}
                                            className="text-red-600"
                                            disabled={deletingId === banner.id}
                                        >
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            {deletingId === banner.id ? "Deleting..." : "Delete"}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}