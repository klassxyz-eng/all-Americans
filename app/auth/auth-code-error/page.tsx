"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { AlertCircle, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AuthCodeErrorPage() {
    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md text-center"
            >
                <div className="mb-8">
                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                        <AlertCircle className="h-8 w-8 text-red-600" />
                    </div>
                    <h1 className="font-serif text-2xl font-semibold mb-2">
                        Authentication Error
                    </h1>
                    <p className="text-muted-foreground">
                        There was an error signing you in. This could be due to an expired or invalid authentication code.
                    </p>
                </div>

                <div className="space-y-4">
                    <Button asChild variant="luxury" size="lg" className="w-full">
                        <Link href="/login">
                            Try Again
                        </Link>
                    </Button>
                    
                    <Button asChild variant="outline" size="lg" className="w-full">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Home
                        </Link>
                    </Button>
                </div>

                <p className="text-sm text-muted-foreground mt-8">
                    If you continue to experience issues, please{" "}
                    <Link href="/contact" className="underline hover:text-foreground">
                        contact support
                    </Link>
                    .
                </p>
            </motion.div>
        </div>
    )
}