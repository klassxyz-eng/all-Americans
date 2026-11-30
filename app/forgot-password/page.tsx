"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Loader2, MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/lib/auth-schemas";
import { requestPasswordReset } from "@/app/auth/actions";

export default function ForgotPasswordPage() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    });

    const onSubmit = async (data: ForgotPasswordFormData) => {
        setServerError(null);
        setIsSubmitting(true);
        try {
            const result = await requestPasswordReset(data.email);
            if (result?.error) {
                setServerError(result.error);
                return;
            }
            setSent(true);
        } catch (err: any) {
            setServerError(err?.message || "Could not send reset email.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link
                        href="/"
                        className="font-serif text-3xl tracking-[0.2em] font-semibold"
                    >
                        All American Boutique
                    </Link>
                    <h1 className="font-serif text-2xl font-semibold mt-6 mb-2">
                        Reset Password
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Enter your email and we&apos;ll send you a link to reset your password.
                    </p>
                </div>

                {sent ? (
                    <div className="p-6 rounded-lg border bg-muted/40 text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                            <MailCheck className="h-6 w-6" />
                        </div>
                        <h2 className="font-serif text-xl font-semibold">Reset Link Sent</h2>
                        <p className="text-sm text-muted-foreground">
                            If an account exists with that email, you will receive a password
                            reset link shortly.
                        </p>
                        <Button asChild variant="luxury" className="w-full">
                            <Link href="/login">Back to Sign In</Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        {serverError && (
                            <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                                <span>{serverError}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <div>
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    className="mt-1.5"
                                    {...register("email")}
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                variant="luxury"
                                size="lg"
                                className="w-full"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending reset link...
                                    </>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </Button>
                        </form>
                    </>
                )}

                <div className="text-center mt-6">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
