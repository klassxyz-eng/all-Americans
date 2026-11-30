"use client"

import * as React from "react"
import { Upload, X, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FileUploadProps {
    onUpload: (url: string) => void
    onError: (error: string) => void
    accept?: string
    maxSize?: number
    className?: string
    disabled?: boolean
    uploadType?: 'banners' | 'products' // Add upload type
}

export function FileUpload({
    onUpload,
    onError,
    accept = "image/*",
    maxSize = 5 * 1024 * 1024, // 5MB
    className,
    disabled = false,
    uploadType = 'products' // Default to products
}: FileUploadProps) {
    const [isDragging, setIsDragging] = React.useState(false)
    const [isUploading, setIsUploading] = React.useState(false)
    const [preview, setPreview] = React.useState<string | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const handleFileSelect = async (file: File) => {
        if (!file) return

        // Validate file type
        if (!file.type.startsWith('image/')) {
            onError("Please select an image file")
            return
        }

        // Validate file size
        if (file.size > maxSize) {
            onError(`File too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`)
            return
        }

        // Show preview
        const reader = new FileReader()
        reader.onload = (e) => {
            setPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)

        // Upload file
        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch(`/api/admin/upload/${uploadType}`, {
                method: 'POST',
                body: formData,
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed')
            }

            // Supabase Storage returns full URLs, use them directly
            onUpload(result.url)
            
        } catch (error: any) {
            onError(error.message || 'Upload failed')
            setPreview(null)
        } finally {
            setIsUploading(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)

        if (disabled || isUploading) return

        const files = Array.from(e.dataTransfer.files)
        if (files.length > 0) {
            handleFileSelect(files[0])
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        if (!disabled && !isUploading) {
            setIsDragging(true)
        }
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            handleFileSelect(files[0])
        }
    }

    const handleClick = () => {
        if (!disabled && !isUploading) {
            fileInputRef.current?.click()
        }
    }

    const clearPreview = () => {
        setPreview(null)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <div className={cn("space-y-4", className)}>
            <div
                className={cn(
                    "relative border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer",
                    isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25",
                    disabled || isUploading ? "opacity-50 cursor-not-allowed" : "hover:border-primary/50",
                    "min-h-[120px] flex flex-col items-center justify-center"
                )}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={handleClick}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileInputChange}
                    className="hidden"
                    disabled={disabled || isUploading}
                />

                {preview ? (
                    <div className="relative">
                        <img
                            src={preview}
                            alt="Preview"
                            className="max-h-32 max-w-full rounded-lg object-cover"
                        />
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={(e) => {
                                e.stopPropagation()
                                clearPreview()
                            }}
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    </div>
                ) : (
                    <div className="text-center">
                        {isUploading ? (
                            <div className="flex flex-col items-center gap-2">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                <p className="text-sm text-muted-foreground">Uploading...</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <div className="rounded-full bg-muted p-3">
                                    <Upload className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">
                                        Drop an image here or click to browse
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        PNG, JPG, WebP up to {Math.round(maxSize / 1024 / 1024)}MB
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}