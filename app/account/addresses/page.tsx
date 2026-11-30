"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Pencil, Trash2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { createClient } from "@/lib/supabase/client";

type AddressRow = {
    id: string;
    first_name: string;
    last_name: string;
    phone: string | null;
    company: string | null;
    address_line_1: string;
    address_line_2: string | null;
    city: string;
    state: string | null;
    postal_code: string;
    country: string;
    label: string | null;
    is_default_shipping: boolean | null;
    is_default_billing: boolean | null;
};

type AddressForm = {
    id?: string;
    label: string;
    first_name: string;
    last_name: string;
    phone: string;
    company: string;
    address_line_1: string;
    address_line_2: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    is_default_shipping: boolean;
    is_default_billing: boolean;
};

const emptyForm: AddressForm = {
    label: "",
    first_name: "",
    last_name: "",
    phone: "",
    company: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
    is_default_shipping: false,
    is_default_billing: false,
};

function toForm(a: AddressRow): AddressForm {
    return {
        id: a.id,
        label: a.label || "",
        first_name: a.first_name || "",
        last_name: a.last_name || "",
        phone: a.phone || "",
        company: a.company || "",
        address_line_1: a.address_line_1 || "",
        address_line_2: a.address_line_2 || "",
        city: a.city || "",
        state: a.state || "",
        postal_code: a.postal_code || "",
        country: a.country || "",
        is_default_shipping: !!a.is_default_shipping,
        is_default_billing: !!a.is_default_billing,
    };
}

export default function AddressesPage() {
    const { toast } = useToast();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [authUser, setAuthUser] = useState<any>(null);
    const [addresses, setAddresses] = useState<AddressRow[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [form, setForm] = useState<AddressForm>(emptyForm);

    const load = async () => {
        setLoading(true);
        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setAuthUser(null);
                setAddresses([]);
                return;
            }

            setAuthUser(user);

            const { data, error } = await (supabase as any)
                .from("addresses")
                .select("id,first_name,last_name,phone,company,address_line_1,address_line_2,city,state,postal_code,country,label,is_default_shipping,is_default_billing")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false });

            if (error) throw error;
            setAddresses((data || []) as AddressRow[]);
        } catch (e: any) {
            toast({
                title: "Failed to load addresses",
                description: e?.message || "Please try again.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const canSave = useMemo(() => {
        if (!authUser) return false;
        if (saving) return false;
        if (!form.first_name.trim()) return false;
        if (!form.last_name.trim()) return false;
        if (!form.address_line_1.trim()) return false;
        if (!form.city.trim()) return false;
        if (!form.postal_code.trim()) return false;
        if (!form.country.trim()) return false;
        return true;
    }, [authUser, form, saving]);

    const openCreate = () => {
        setForm(emptyForm);
        setDialogOpen(true);
    };

    const openEdit = (a: AddressRow) => {
        setForm(toForm(a));
        setDialogOpen(true);
    };

    const enforceDefaults = async (supabase: any, userId: string, addressId: string, ship: boolean, bill: boolean) => {
        if (ship) {
            await supabase
                .from("addresses")
                .update({ is_default_shipping: false })
                .eq("user_id", userId)
                .neq("id", addressId);
        }
        if (bill) {
            await supabase
                .from("addresses")
                .update({ is_default_billing: false })
                .eq("user_id", userId)
                .neq("id", addressId);
        }
    };

    const onSave = async () => {
        if (!authUser) return;

        setSaving(true);
        try {
            const supabase = createClient();
            const payload: any = {
                user_id: authUser.id,
                label: form.label.trim() || null,
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                phone: form.phone.trim() || null,
                company: form.company.trim() || null,
                address_line_1: form.address_line_1.trim(),
                address_line_2: form.address_line_2.trim() || null,
                city: form.city.trim(),
                state: form.state.trim() || null,
                postal_code: form.postal_code.trim(),
                country: form.country.trim(),
                is_default_shipping: form.is_default_shipping,
                is_default_billing: form.is_default_billing,
            };

            if (form.id) {
                const { error } = await (supabase as any)
                    .from("addresses")
                    .update(payload)
                    .eq("id", form.id)
                    .eq("user_id", authUser.id);

                if (error) throw error;
                await enforceDefaults(supabase, authUser.id, form.id, form.is_default_shipping, form.is_default_billing);
            } else {
                const { data, error } = await (supabase as any)
                    .from("addresses")
                    .insert(payload)
                    .select("id")
                    .single();

                if (error) throw error;

                const newId = data?.id as string | undefined;
                if (newId) {
                    await enforceDefaults(supabase, authUser.id, newId, form.is_default_shipping, form.is_default_billing);
                }
            }

            toast({ title: "Saved", description: "Address saved successfully." });
            setDialogOpen(false);
            await load();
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

    const onDelete = async (id: string) => {
        if (!authUser) return;

        try {
            const supabase = createClient();
            const { error } = await (supabase as any)
                .from("addresses")
                .delete()
                .eq("id", id)
                .eq("user_id", authUser.id);

            if (error) throw error;

            toast({ title: "Deleted", description: "Address removed." });
            await load();
        } catch (e: any) {
            toast({
                title: "Delete failed",
                description: e?.message || "Please try again.",
                variant: "destructive",
            });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-muted">
                <div className="container mx-auto px-4 py-12">
                    <div className="max-w-4xl mx-auto">
                        <div className="animate-pulse space-y-4">
                            <div className="h-8 bg-muted rounded w-1/3" />
                            <div className="h-24 bg-muted rounded" />
                            <div className="h-24 bg-muted rounded" />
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
                        <p className="text-muted-foreground mb-6">You need to be signed in to manage your addresses.</p>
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
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between gap-4 mb-8">
                        <div className="flex items-center gap-4">
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/account">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back to Account
                                </Link>
                            </Button>
                            <div>
                                <h1 className="font-serif text-3xl font-semibold">Addresses</h1>
                                <p className="text-muted-foreground">Manage your shipping addresses</p>
                            </div>
                        </div>

                        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="luxury" className="gap-2" onClick={openCreate}>
                                    <Plus className="h-4 w-4" />
                                    Add Address
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>{form.id ? "Edit Address" : "Add Address"}</DialogTitle>
                                </DialogHeader>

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
                                        <Label htmlFor="company">Company</Label>
                                        <Input
                                            id="company"
                                            value={form.company}
                                            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address_line_1">Address line 1</Label>
                                    <Input
                                        id="address_line_1"
                                        value={form.address_line_1}
                                        onChange={(e) => setForm((f) => ({ ...f, address_line_1: e.target.value }))}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address_line_2">Address line 2</Label>
                                    <Input
                                        id="address_line_2"
                                        value={form.address_line_2}
                                        onChange={(e) => setForm((f) => ({ ...f, address_line_2: e.target.value }))}
                                    />
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="city">City</Label>
                                        <Input
                                            id="city"
                                            value={form.city}
                                            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="state">State</Label>
                                        <Input
                                            id="state"
                                            value={form.state}
                                            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="postal_code">Postal code</Label>
                                        <Input
                                            id="postal_code"
                                            value={form.postal_code}
                                            onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="country">Country</Label>
                                        <Input
                                            id="country"
                                            value={form.country}
                                            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="label">Label</Label>
                                    <Input
                                        id="label"
                                        value={form.label}
                                        onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                                        placeholder="Home, Work, etc."
                                    />
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
                                        <span className="text-sm">Default shipping</span>
                                        <Switch
                                            checked={form.is_default_shipping}
                                            onCheckedChange={(v) => setForm((f) => ({ ...f, is_default_shipping: v }))}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between rounded-md border border-input px-3 py-2">
                                        <span className="text-sm">Default billing</span>
                                        <Switch
                                            checked={form.is_default_billing}
                                            onCheckedChange={(v) => setForm((f) => ({ ...f, is_default_billing: v }))}
                                        />
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                                        Cancel
                                    </Button>
                                    <Button variant="luxury" onClick={onSave} disabled={!canSave} className="gap-2">
                                        {saving ? "Saving..." : "Save"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {addresses.length === 0 ? (
                        <div className="bg-card rounded-lg shadow-sm p-10 text-center">
                            <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h2 className="font-serif text-2xl font-semibold mb-2">No addresses yet</h2>
                            <p className="text-muted-foreground mb-6">Add an address to speed up checkout.</p>
                            <Button variant="luxury" onClick={openCreate} className="gap-2">
                                <Plus className="h-4 w-4" />
                                Add Address
                            </Button>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {addresses.map((a) => (
                                <div key={a.id} className="bg-card rounded-lg shadow-sm p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold truncate">
                                                    {a.first_name} {a.last_name}
                                                </h3>
                                                {a.is_default_shipping ? (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted">Default Shipping</span>
                                                ) : null}
                                                {a.is_default_billing ? (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted">Default Billing</span>
                                                ) : null}
                                            </div>
                                            {a.label ? (
                                                <p className="text-sm text-muted-foreground">{a.label}</p>
                                            ) : null}
                                            <div className="text-sm text-muted-foreground mt-3 space-y-1">
                                                <p>{a.address_line_1}</p>
                                                {a.address_line_2 ? <p>{a.address_line_2}</p> : null}
                                                <p>
                                                    {a.city}{a.state ? `, ${a.state}` : ""} {a.postal_code}
                                                </p>
                                                <p>{a.country}</p>
                                                {a.phone ? <p>{a.phone}</p> : null}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="icon" onClick={() => openEdit(a)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => onDelete(a.id)}
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
