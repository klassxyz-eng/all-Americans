"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, Heart, MapPin, Settings, LogOut, ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/client";

const menuItems = [
    {
        icon: Package,
        label: "Orders",
        description: "View your order history",
        href: "/account/orders",
    },
    {
        icon: Heart,
        label: "Wishlist",
        description: "Items you've saved",
        href: "/account/wishlist",
    },
    {
        icon: MapPin,
        label: "Addresses",
        description: "Manage shipping addresses",
        href: "/account/addresses",
    },
    {
        icon: Settings,
        label: "Settings",
        description: "Account preferences",
        href: "/account/settings",
    },
];

export default function AccountPage() {
    // Mock user data
    const [loading, setLoading] = useState(true);
    const [authUser, setAuthUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (!user) {
                    setAuthUser(null);
                    setProfile(null);
                    return;
                }

                setAuthUser(user);

                const { data: p } = await (supabase as any)
                    .from('user_profiles')
                    .select('id, email, first_name, last_name, role')
                    .eq('id', user.id)
                    .maybeSingle();

                setProfile(p || null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const firstName =
        profile?.first_name ||
        authUser?.user_metadata?.first_name ||
        authUser?.user_metadata?.full_name?.split(' ')?.[0] ||
        'Customer';
    const lastName =
        profile?.last_name ||
        authUser?.user_metadata?.last_name ||
        authUser?.user_metadata?.full_name?.split(' ')?.slice(1).join(' ') ||
        '';
    const email = profile?.email || authUser?.email || '';

    return (
        <div className="min-h-screen bg-muted">
            <div className="bg-luxury-charcoal text-white py-16">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="font-serif text-4xl font-semibold mb-4">My Account</h1>
                    <p className="text-gray-300">
                        {loading ? 'Loading...' : authUser ? `Welcome back, ${firstName}!` : 'Please sign in to continue.'}
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    {!loading && !authUser ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-card p-8 rounded-lg shadow-sm text-center"
                        >
                            <h2 className="font-serif text-2xl font-semibold mb-2">You're not signed in</h2>
                            <p className="text-muted-foreground mb-6">
                                Sign in to view your account details, orders, wishlist, and addresses.
                            </p>
                            <Button asChild variant="luxury">
                                <Link href="/login">Sign In</Link>
                            </Button>
                        </motion.div>
                    ) : (
                        <>
                            {/* Account overview */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-card p-6 rounded-lg shadow-sm mb-8"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="font-semibold text-lg">
                                            {firstName} {lastName}
                                        </h2>
                                        <p className="text-muted-foreground text-sm">{email}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {(profile?.role === 'admin' || profile?.role === 'store_keeper' || profile?.role === 'sales') && (
                                            <Button asChild variant="luxury" size="sm">
                                                <Link
                                                    href={
                                                        profile.role === 'sales'
                                                            ? '/admin/pos'
                                                            : profile.role === 'store_keeper'
                                                            ? '/admin/inventory'
                                                            : '/admin/dashboard'
                                                    }
                                                    className="inline-flex items-center gap-2"
                                                >
                                                    <ShieldCheck className="h-4 w-4" />
                                                    {profile.role === 'admin' ? 'Admin Dashboard' : 'Staff Portal'}
                                                </Link>
                                            </Button>
                                        )}
                                        <Link
                                            href="/account/settings"
                                            className="text-sm text-muted-foreground hover:text-foreground underline"
                                        >
                                            Edit Profile
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Menu items */}
                            <div className="grid md:grid-cols-2 gap-4">
                                {menuItems.map((item, index) => (
                                    <motion.div
                                        key={item.label}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <Link
                                            href={item.href}
                                            className="flex items-center gap-4 bg-card p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow group"
                                        >
                                            <div className="p-3 bg-muted rounded-lg group-hover:bg-luxury-charcoal group-hover:text-white transition-colors">
                                                <item.icon className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{item.label}</h3>
                                                <p className="text-sm text-muted-foreground">{item.description}</p>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Sign out */}
                            <div className="mt-8 text-center">
                                <form action={signOut}>
                                    <Button type="submit" variant="outline" className="gap-2">
                                        <LogOut className="h-4 w-4" />
                                        Sign Out
                                    </Button>
                                </form>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
