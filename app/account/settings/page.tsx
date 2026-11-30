"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { createClient } from "@/lib/supabase/client";

type ProfileForm = {
    first_name: string;
    last_name: string;
    phone: string;
    date_of_birth: string;
};

export default function AccountSettingsPage() {
    const { toast } = useToast();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [authUser, setAuthUser] = useState<any>(null);
    const [email, setEmail] = useState<string>("");
    const [form, setForm] = useState<ProfileForm>({
        first_name: "",
        last_name: "",
        phone: "",
        date_of_birth: "",
    });

    useEffect(() => {
        const load = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (!user) {
                    setAuthUser(null);
                    return;
                }

                setAuthUser(user);
                setEmail(user.email || "");

                const { data: profile } = await (supabase as any)
                    .from("user_profiles")
                    .select("first_name,last_name,phone,date_of_birth,email")
                    .eq("id", user.id)
                    .maybeSingle();

                setForm({
                    first_name: profile?.first_name || user.user_metadata?.first_name || "",
                    last_name: profile?.last_name || user.user_metadata?.last_name || "",
                    phone: profile?.phone || "",
                    date_of_birth: profile?.date_of_birth || "",
                });

                if (profile?.email) setEmail(profile.email);
            } catch (e: any) {
                toast({
                    title: "Failed to load settings",
                    description: e?.message || "Please try again.",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [toast]);

    const canSave = useMemo(() => {
        return !!authUser && !saving;
    }, [authUser, saving]);

    const onSave = async () => {
        if (!authUser) return;

        setSaving(true);
        try {
            const supabase = createClient();

            const updates: any = {
                first_name: form.first_name.trim() || null,
                last_name: form.last_name.trim() || null,
                phone: form.phone.trim() || null,
                date_of_birth: form.date_of_birth || null,
            };

            const { error } = await (supabase as any)
                .from("user_profiles")
                .update(updates)
                .eq("id", authUser.id);

            if (error) {
                throw error;
            }

            toast({
                title: "Saved",
                description: "Your profile settings have been updated.",
            });
        } catch (e: any) {
            toast({
                title: "Save failed",
                description: e?.message || "Please try again.",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-muted">
                <div className="container mx-auto px-4 py-12">
                    <div className="max-w-2xl mx-auto bg-card rounded-lg shadow-sm p-8">
                        <div className="animate-pulse space-y-4">
                            <div className="h-6 bg-muted rounded w-1/3" />
                            <div className="h-4 bg-muted rounded w-2/3" />
                            <div className="h-10 bg-muted rounded" />
                            <div className="h-10 bg-muted rounded" />
                            <div className="h-10 bg-muted rounded" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!authUser) {
        return (
            <div className="min-h-screen bg-muted">
                <div className="container mx-auto px-4 py-12">
                    <div className="max-w-2xl mx-auto bg-card rounded-lg shadow-sm p-8 text-center">
                        <h1 className="font-serif text-3xl font-semibold mb-3">Please Sign In</h1>
                        <p className="text-muted-foreground mb-6">You need to be signed in to edit your account settings.</p>
                        <Button asChild variant="luxury">
                            <Link href="/login">Sign In</Link>
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted">
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    <div className="flex items-center gap-4 mb-8">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/account">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Account
                            </Link>
                        </Button>
                        <div>
                            <h1 className="font-serif text-3xl font-semibold">Settings</h1>
                            <p className="text-muted-foreground">Update your profile information</p>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm p-8 space-y-6">
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input value={email} disabled />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="first_name">First name</Label>
                                <Input
                                    id="first_name"
                                    value={form.first_name}
                                    onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="last_name">Last name</Label>
                                <Input
                                    id="last_name"
                                    value={form.last_name}
                                    onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={form.phone}
                                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dob">Date of birth</Label>
                                <Input
                                    id="dob"
                                    type="date"
                                    value={form.date_of_birth || ""}
                                    onChange={(e) => setForm((f) => ({ ...f, date_of_birth: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                            <Button variant="luxury" onClick={onSave} disabled={!canSave} className="gap-2">
                                <Save className="h-4 w-4" />
                                {saving ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
