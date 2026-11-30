"use client"

import { useEffect, useState } from "react"
import { Plus, Shield, UserCheck, UserX, Building2, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import {
    DEFAULT_ROLE_PERMISSIONS,
    PERMISSION_DEFINITIONS,
    type PermissionKey,
    type PermissionMap,
    type StaffRole,
} from "@/lib/admin/permissions"

interface BranchOption {
    id: string
    name: string
    code: string
}

interface StaffMember {
    id: string
    email: string
    first_name: string | null
    last_name: string | null
    phone: string | null
    role: StaffRole
    branch_id: string | null
    branch: BranchOption | null
    is_active: boolean
    last_login: string | null
    resolved_permissions: PermissionMap
}

export default function AdminStaffPage() {
    const { toast } = useToast()
    const [staff, setStaff] = useState<StaffMember[]>([])
    const [branches, setBranches] = useState<BranchOption[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreate, setShowCreate] = useState(false)
    const [creating, setCreating] = useState(false)

    const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null)
    const [editRole, setEditRole] = useState<StaffRole>("sales")
    const [editBranchId, setEditBranchId] = useState<string>("")
    const [editPermissions, setEditPermissions] = useState<PermissionMap>(
        DEFAULT_ROLE_PERMISSIONS.sales
    )
    const [savingPerms, setSavingPerms] = useState(false)

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        role: "sales" as StaffRole,
        branchId: "",
    })

    const loadData = async () => {
        setLoading(true)
        try {
            const [staffRes, branchRes] = await Promise.all([
                fetch("/api/admin/staff"),
                fetch("/api/admin/branches"),
            ])
            const staffJson = await staffRes.json()
            const branchJson = await branchRes.json()
            if (!staffRes.ok) throw new Error(staffJson.error || "Failed to load staff")

            setStaff(staffJson.staff || [])
            const bList = (branchJson.branches || []).filter((b: any) => b.is_active)
            setBranches(bList)
            if (bList.length > 0 && !form.branchId) {
                setForm((prev) => ({ ...prev, branchId: bList[0].id }))
            }
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const handleCreateStaff = async (e: React.FormEvent) => {
        e.preventDefault()
        setCreating(true)
        try {
            const res = await fetch("/api/admin/staff", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    branchId: form.role === "admin" ? form.branchId || null : form.branchId,
                }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to create staff")

            toast({
                title: "Staff account created",
                description: `${form.email} can now sign in at /login.`,
            })
            setForm({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                password: "",
                role: "sales",
                branchId: branches[0]?.id || "",
            })
            setShowCreate(false)
            loadData()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setCreating(false)
        }
    }

    const openPermissionsModal = (member: StaffMember) => {
        setEditingStaff(member)
        setEditRole(member.role)
        setEditBranchId(member.branch_id || "")
        setEditPermissions({ ...member.resolved_permissions })
    }

    const handleRoleChangeInModal = (newRole: StaffRole) => {
        setEditRole(newRole)
        setEditPermissions({ ...DEFAULT_ROLE_PERMISSIONS[newRole] })
    }

    const togglePerm = (key: PermissionKey) => {
        setEditPermissions((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const saveStaffAccess = async () => {
        if (!editingStaff) return
        setSavingPerms(true)
        try {
            const res = await fetch(`/api/admin/staff/${editingStaff.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    role: editRole,
                    branch_id: editBranchId || null,
                    permissions: editPermissions,
                }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update permissions")

            toast({
                title: "Access & permissions updated",
                description: `Saved changes for ${editingStaff.email} (logged in Audit Logs).`,
            })
            setEditingStaff(null)
            loadData()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        } finally {
            setSavingPerms(false)
        }
    }

    const toggleStaffActive = async (member: StaffMember) => {
        try {
            const res = await fetch(`/api/admin/staff/${member.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_active: !member.is_active }),
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update status")

            toast({
                title: member.is_active ? "Access revoked" : "Access restored",
                description: member.email,
            })
            loadData()
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" })
        }
    }

    const roleLabel = (role: StaffRole) =>
        role === "admin" ? "Admin" : role === "store_keeper" ? "Store Keeper" : "Sales"

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-serif text-3xl font-semibold">Staff &amp; Access Control</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Create Store Keeper and Sales accounts, assign branches, and grant or revoke individual permissions.
                    </p>
                </div>
                <Button variant="luxury" onClick={() => setShowCreate((v) => !v)}>
                    <Plus className="h-4 w-4 mr-2" />
                    {showCreate ? "Cancel" : "Add Staff Member"}
                </Button>
            </div>

            {showCreate && (
                <form
                    onSubmit={handleCreateStaff}
                    className="bg-card border rounded-lg p-6 space-y-4 shadow-sm"
                >
                    <h2 className="font-semibold text-lg">Create Staff Account</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="firstName">First Name *</Label>
                            <Input
                                id="firstName"
                                required
                                value={form.firstName}
                                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="lastName">Last Name *</Label>
                            <Input
                                id="lastName"
                                required
                                value={form.lastName}
                                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="staffEmail">Email Address *</Label>
                            <Input
                                id="staffEmail"
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="staffPassword">Initial Password (min 6 chars) *</Label>
                            <Input
                                id="staffPassword"
                                type="password"
                                minLength={6}
                                required
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="staffRole">Role *</Label>
                            <select
                                id="staffRole"
                                value={form.role}
                                onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="sales">Sales User (Walk-in POS &amp; Branch Orders)</option>
                                <option value="store_keeper">Store Keeper (Products, Stock In/Out, Transfers &amp; POS)</option>
                                <option value="admin">Admin (Full Control Across All Branches)</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="staffBranch">
                                Assigned Branch {form.role !== "admin" ? "*" : "(optional for Admin)"}
                            </Label>
                            <select
                                id="staffBranch"
                                required={form.role !== "admin"}
                                value={form.branchId}
                                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">— All Branches / None —</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} ({b.code})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="luxury" disabled={creating}>
                            {creating ? "Creating..." : "Create Staff Account"}
                        </Button>
                    </div>
                </form>
            )}

            {/* Staff List */}
            {loading ? (
                <div className="p-12 text-center text-muted-foreground">Loading staff...</div>
            ) : (
                <div className="bg-card border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 border-b text-left">
                                <tr>
                                    <th className="p-3 font-medium">Staff Member</th>
                                    <th className="p-3 font-medium">Role</th>
                                    <th className="p-3 font-medium">Assigned Branch</th>
                                    <th className="p-3 font-medium">Status</th>
                                    <th className="p-3 font-medium text-right">Access Control</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {staff.map((m) => (
                                    <tr key={m.id} className={!m.is_active ? "opacity-60" : ""}>
                                        <td className="p-3">
                                            <div className="font-medium">
                                                {[m.first_name, m.last_name].filter(Boolean).join(" ") || "Unnamed"}
                                            </div>
                                            <div className="text-xs text-muted-foreground">{m.email}</div>
                                        </td>
                                        <td className="p-3">
                                            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-muted font-medium">
                                                <Shield className="h-3 w-3" />
                                                {roleLabel(m.role)}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            {m.branch ? (
                                                <span className="inline-flex items-center gap-1 text-xs">
                                                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                    {m.branch.name}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    {m.role === "admin" ? "All Branches" : "Unassigned"}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                                    m.is_active
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-red-100 text-red-800"
                                                }`}
                                            >
                                                {m.is_active ? "Active" : "Suspended"}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openPermissionsModal(m)}
                                            >
                                                <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
                                                Permissions
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => toggleStaffActive(m)}
                                            >
                                                {m.is_active ? (
                                                    <>
                                                        <UserX className="h-3.5 w-3.5 mr-1" />
                                                        Revoke
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserCheck className="h-3.5 w-3.5 mr-1" />
                                                        Restore
                                                    </>
                                                )}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Granular Permissions Modal */}
            {editingStaff && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-background border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
                        <div>
                            <h2 className="font-serif text-2xl font-semibold">
                                Manage Access &amp; Permissions
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {editingStaff.email}
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <Label>Role</Label>
                                <select
                                    value={editRole}
                                    onChange={(e) => handleRoleChangeInModal(e.target.value as StaffRole)}
                                    className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="sales">Sales</option>
                                    <option value="store_keeper">Store Keeper</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <Label>Assigned Branch</Label>
                                <select
                                    value={editBranchId}
                                    onChange={(e) => setEditBranchId(e.target.value)}
                                    className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">— All Branches / None —</option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Granular Permissions (Grant / Revoke)</Label>
                            {editRole === "admin" ? (
                                <p className="text-xs text-muted-foreground p-3 bg-muted rounded-md">
                                    Admins automatically have all permissions across every branch.
                                </p>
                            ) : (
                                <div className="divide-y border rounded-md">
                                    {PERMISSION_DEFINITIONS.map((perm) => (
                                        <label
                                            key={perm.key}
                                            className="flex items-start justify-between gap-4 p-3 cursor-pointer hover:bg-muted/40"
                                        >
                                            <div>
                                                <div className="text-sm font-medium">{perm.label}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {perm.description}
                                                </div>
                                            </div>
                                            <input
                                                type="checkbox"
                                                className="mt-1 h-4 w-4"
                                                checked={Boolean(editPermissions[perm.key])}
                                                onChange={() => togglePerm(perm.key)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t">
                            <Button variant="outline" onClick={() => setEditingStaff(null)}>
                                Cancel
                            </Button>
                            <Button variant="luxury" onClick={saveStaffAccess} disabled={savingPerms}>
                                {savingPerms ? "Saving..." : "Save Permissions"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
