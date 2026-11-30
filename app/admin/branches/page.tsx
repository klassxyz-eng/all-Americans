"use client"

import { useEffect, useState } from "react"
import { Building2, MapPin, Phone, Plus, Users, Package, AlertTriangle, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"

interface Branch {
    id: string
    name: string
    code: string
    address: string | null
    city: string | null
    district: string | null
    phone: string | null
    is_default: boolean
    is_active: boolean
    stats?: {
        skuCount: number
        totalUnits: number
        lowStockCount: number
        staffCount: number
    }
}

export default function AdminBranchesPage() {
    const { toast } = useToast()
    const [branches, setBranches] = useState<Branch[]>([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [showForm, setShowForm] = useState(false)

    const [form, setForm] = useState({
        name: "",
        code: "",
        address: "",
        city: "Freetown",
        district: "Western Area Urban",
        phone: "",
        is_default: false,
    })

    const fetchBranches = async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/admin/branches")
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to load branches")
            setBranches(data.branches || [])
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBranches()
    }, [])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setCreating(true)
        try {
            const res = await fetch("/api/admin/branches", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to create branch")

            toast({ title: "Branch created", description: `${data.branch.name} is now active.` })
            setForm({
                name: "",
                code: "",
                address: "",
                city: "Freetown",
                district: "Western Area Urban",
                phone: "",
                is_default: false,
            })
            setShowForm(false)
            fetchBranches()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setCreating(false)
        }
    }

    const toggleActive = async (branch: Branch) => {
        try {
            const res = await fetch(`/api/admin/branches/${branch.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_active: !branch.is_active }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update branch")
            toast({
                title: branch.is_active ? "Branch deactivated" : "Branch activated",
                description: branch.name,
            })
            fetchBranches()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        }
    }

    const setAsDefault = async (branch: Branch) => {
        try {
            const res = await fetch(`/api/admin/branches/${branch.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_default: true }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to set default branch")
            toast({ title: "Default branch updated", description: branch.name })
            fetchBranches()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Branches &amp; Stores</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage all All American Boutique store locations. Every product and stock movement is tracked per branch.
                    </p>
                </div>
                <Button variant="luxury" onClick={() => setShowForm((v) => !v)}>
                    <Plus className="h-4 w-4 mr-2" />
                    {showForm ? "Cancel" : "Add Branch"}
                </Button>
            </div>

            {showForm && (
                <form
                    onSubmit={handleCreate}
                    className="bg-card border rounded-lg p-6 space-y-4 shadow-sm"
                >
                    <h2 className="font-semibold text-lg">New Store Branch</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="branchName">Branch Name *</Label>
                            <Input
                                id="branchName"
                                required
                                placeholder="e.g. Lumley Beach Branch"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="branchCode">Branch Code *</Label>
                            <Input
                                id="branchCode"
                                required
                                placeholder="e.g. LUM-02"
                                value={form.code}
                                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="branchAddress">Street Address</Label>
                            <Input
                                id="branchAddress"
                                placeholder="e.g. 24 Wilkinson Road"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="branchPhone">Phone (+232)</Label>
                            <Input
                                id="branchPhone"
                                placeholder="+232 76 000 000"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="branchCity">City / Town</Label>
                            <Input
                                id="branchCity"
                                value={form.city}
                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="branchDistrict">District</Label>
                            <Input
                                id="branchDistrict"
                                value={form.district}
                                onChange={(e) => setForm({ ...form, district: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.is_default}
                            onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                        />
                        Set as default main branch
                    </label>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="luxury" disabled={creating}>
                            {creating ? "Creating..." : "Create Branch"}
                        </Button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="p-12 text-center text-muted-foreground">Loading branches...</div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {branches.map((branch) => (
                        <div
                            key={branch.id}
                            className={`bg-card border rounded-lg p-5 flex flex-col justify-between gap-4 ${
                                !branch.is_active ? "opacity-60" : ""
                            }`}
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-5 w-5 text-muted-foreground shrink-0" />
                                        <div>
                                            <h3 className="font-semibold text-base">{branch.name}</h3>
                                            <span className="text-xs font-mono text-muted-foreground">
                                                {branch.code}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        {branch.is_default && (
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                                                Main
                                            </span>
                                        )}
                                        <span
                                            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                                                branch.is_active
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-neutral-200 text-neutral-700"
                                            }`}
                                        >
                                            {branch.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                                    {(branch.address || branch.city) && (
                                        <p className="flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                                            {[branch.address, branch.city, branch.district]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </p>
                                    )}
                                    {branch.phone && (
                                        <p className="flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 shrink-0" />
                                            {branch.phone}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t text-center">
                                    <div className="p-2 rounded bg-muted/50">
                                        <div className="text-lg font-semibold flex items-center justify-center gap-1">
                                            <Package className="h-3.5 w-3.5 text-muted-foreground" />
                                            {branch.stats?.totalUnits ?? 0}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">Units</div>
                                    </div>
                                    <div className="p-2 rounded bg-muted/50">
                                        <div className="text-lg font-semibold flex items-center justify-center gap-1">
                                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                            {branch.stats?.lowStockCount ?? 0}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">Low Stock</div>
                                    </div>
                                    <div className="p-2 rounded bg-muted/50">
                                        <div className="text-lg font-semibold flex items-center justify-center gap-1">
                                            <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                            {branch.stats?.staffCount ?? 0}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">Staff</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t">
                                {!branch.is_default && branch.is_active && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 text-xs"
                                        onClick={() => setAsDefault(branch)}
                                    >
                                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                        Set Main
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex-1 text-xs"
                                    onClick={() => toggleActive(branch)}
                                >
                                    {branch.is_active ? "Deactivate" : "Activate"}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
