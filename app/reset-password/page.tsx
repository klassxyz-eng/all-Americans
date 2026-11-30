"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/auth-schemas";
import { updatePassword } from "@/app/auth/actions";

export default function ResetPasswordPage() {
    const router = useRouter();
    const [serverError, setServerError] = useState<string | null>(null);
    const [updated, setUpdated] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: { password: "", confirmPassword: "" },
    });

    const onSubmit = async (data: ResetPasswordFormData) => {
        setServerError(null);
        setIsSubmitting(true);
        try {
            const result = await updatePassword(data.password);
            if (result?.error) {
                setServerError(result.error);
                return;
            }
            setUpdated(true);
            setTimeout(() => {
                router.push("/account");
                router.refresh();
            }, 1500);
        } catch (err: any) {
            setServerError(err?.message || "Failed to update password.");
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
                        Set New Password
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Choose a new password for your account.
                    </p>
                </div>

                {updated ? (
                    <div className="p-6 rounded-lg border bg-muted/40 text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <h2 className="font-serif text-xl font-semibold">Password Updated</h2>
                        <p className="text-sm text-muted-foreground">
                            Your password has been updated. Redirecting to your account...
                        </p>
                    </div>
                ) : (
                    <>
                        {serverError && (
                            <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                                <span>{serverError}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <Label htmlFor="password">New Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    autoComplete="new-password"
                                    className="mt-1.5"
                                    {...register("password")}
                                />
                                {errors.password && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    className="mt-1.5"
                                    {...register("confirmPassword")}
                                />
                                {errors.confirmPassword && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.confirmPassword.message}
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
                                        Updating password...
                                    </>
                                ) : (
                                    "Update Password"
                                )}
                            </Button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
