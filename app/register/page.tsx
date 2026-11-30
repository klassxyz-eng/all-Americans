"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { AlertCircle, Check, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";

import { AuthImageCarousel } from "@/components/auth/AuthImageCarousel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerSchema, type RegisterFormData } from "@/lib/auth-schemas";
import { signUpWithEmail } from "@/app/auth/actions";

const benefits = [
    "Track your orders easily",
    "Save items to your wishlist",
    "Faster checkout experience",
    "Exclusive member offers",
];

export default function RegisterPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [emailSent, setEmailSent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const onSubmit = async (data: RegisterFormData) => {
        setServerError(null);
        setIsSubmitting(true);
        try {
            const result = await signUpWithEmail({
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                password: data.password,
            });

            if (result?.error) {
                setServerError(result.error);
                return;
            }

            if (result?.requiresEmailConfirmation) {
                setEmailSent(true);
                return;
            }

            if (result?.redirectTo) {
                router.push(result.redirectTo);
                router.refresh();
            }
        } catch (err: any) {
            setServerError(err?.message || "Failed to create account. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left side - Rotating images with benefits overlay */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden">
                <AuthImageCarousel standalone={false} />
                <div className="absolute inset-0 bg-black/60 z-10" />
                <div className="absolute inset-0 z-20 flex flex-col justify-center p-16 text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 className="font-serif text-4xl font-semibold mb-6">
                            Join the All American Boutique Family
                        </h2>
                        <p className="text-gray-300 mb-8 text-lg">
                            Create an account and unlock a world of exclusive benefits and
                            personalized experiences.
                        </p>
                        <ul className="space-y-4">
                            {benefits.map((benefit, index) => (
                                <motion.li
                                    key={benefit}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + index * 0.1 }}
                                    className="flex items-center gap-3"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    {benefit}
                                </motion.li>
                            ))}
                        </ul>
                    </motion.div>
                </div>
            </div>

            {/* Right side - Auth */}
            <div className="flex-1 flex items-center justify-center py-12 px-4">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="text-center mb-8">
                        <Link
                            href="/"
                            className="font-serif text-3xl tracking-[0.2em] font-semibold"
                        >
                            All American Boutique
                        </Link>
                        <h1 className="font-serif text-2xl font-semibold mt-6 mb-2">
                            Create Account
                        </h1>
                        <p className="text-muted-foreground">
                            Join us for an exclusive experience
                        </p>
                    </div>

                    {emailSent ? (
                        <div className="p-6 rounded-lg border bg-muted/40 text-center space-y-4">
                            <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                                <MailCheck className="h-6 w-6" />
                            </div>
                            <h2 className="font-serif text-xl font-semibold">Check Your Email</h2>
                            <p className="text-sm text-muted-foreground">
                                We&apos;ve sent a confirmation link to your email address. Please
                                click the link to activate your account and sign in.
                            </p>
                            <Button asChild variant="luxury" className="w-full">
                                <Link href="/login">Go to Sign In</Link>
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

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input
                                            id="firstName"
                                            autoComplete="given-name"
                                            className="mt-1.5"
                                            {...register("firstName")}
                                        />
                                        {errors.firstName && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.firstName.message}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input
                                            id="lastName"
                                            autoComplete="family-name"
                                            className="mt-1.5"
                                            {...register("lastName")}
                                        />
                                        {errors.lastName && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.lastName.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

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
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="password">Password</Label>
                                    <div className="relative mt-1.5">
                                        <Input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Minimum 6 characters"
                                            className="pr-10"
                                            {...register("password")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.password.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                                    <Input
                                        id="confirmPassword"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="new-password"
                                        placeholder="Re-enter your password"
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
                                    className="w-full mt-2"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Creating account...
                                        </>
                                    ) : (
                                        "Create Account"
                                    )}
                                </Button>
                            </form>
                        </>
                    )}

                    <p className="text-center mt-6 text-xs text-muted-foreground">
                        By signing up, you agree to our{" "}
                        <Link href="/terms" className="underline hover:text-foreground">
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="/privacy" className="underline hover:text-foreground">
                            Privacy Policy
                        </Link>
                        .
                    </p>

                    <p className="text-center mt-4 text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-foreground hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
