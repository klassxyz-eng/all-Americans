"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  Check, 
  Clock,
  Edit,
  Save,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCurrency } from "@/lib/utils"

interface Order {
  id: string
  order_number: string
  status: string
  total: number
  subtotal: number
  shipping_cost: number
  tax_amount: number
  created_at: string
  shipped_at?: string
  delivered_at?: string
  email: string
  shipping_address: any
  billing_address: any
  shipping_method: string
  payment_method: string
  payment_intent_id?: string
  tracking_number?: string
  carrier?: string
  shipping_label_url?: string
  fedex_service_type?: string
  estimated_delivery_date?: string
  notes?: string
  order_items: Array<{
    product_name: string
    quantity: number
    unit_price: number
    total_price: number
    product_image: string
    size?: string
    color?: string
  }>
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'paid':
      return 'bg-blue-100 text-blue-800'
    case 'processing':
      return 'bg-purple-100 text-purple-800'
    case 'shipped':
      return 'bg-green-100 text-green-800'
    case 'delivered':
      return 'bg-green-100 text-green-800'
    case 'canceled':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Pending Payment'
    case 'paid':
      return 'Payment Confirmed'
    case 'processing':
      return 'Processing'
    case 'shipped':
      return 'Shipped'
    case 'delivered':
      return 'Delivered'
    case 'canceled':
      return 'Canceled'
    default:
      return status.charAt(0).toUpperCase() + status.slice(1)
  }
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending Payment' },
  { value: 'paid', label: 'Payment Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'canceled', label: 'Canceled' },
]

export default function AdminOrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editedStatus, setEditedStatus] = useState("")
  const [editedTrackingNumber, setEditedTrackingNumber] = useState("")
  const [editedCarrier, setEditedCarrier] = useState("FedEx")
  const [editedNotes, setEditedNotes] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId)
    }
  }, [orderId])

  const fetchOrder = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/orders/${id}`)
      if (response.ok) {
        const { order } = await response.json()
        setOrder(order)
        setEditedStatus(order.status)
        setEditedTrackingNumber(order.tracking_number || "")
        setEditedCarrier(order.carrier || "FedEx")
        setEditedNotes(order.notes || "")
      }
    } catch (error) {
      console.error("Error fetching order:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!order) return

    setSaving(true)
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: editedStatus,
          tracking_number: editedTrackingNumber,
          carrier: editedCarrier,
          notes: editedNotes,
        }),
      })

      if (response.ok) {
        setOrder(prev => prev ? {
          ...prev,
          status: editedStatus,
          tracking_number: editedTrackingNumber,
          carrier: editedCarrier,
          notes: editedNotes,
        } : null)
        setIsEditing(false)
      }
    } catch (error) {
      console.error("Error updating order:", error)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (order) {
      setEditedStatus(order.status)
      setEditedTrackingNumber(order.tracking_number || "")
      setEditedCarrier(order.carrier || "FedEx")
      setEditedNotes(order.notes || "")
    }
    setIsEditing(false)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Link>
          </Button>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-charcoal mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading order details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Link>
          </Button>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <h1 className="font-serif text-3xl font-semibold mb-4">Order Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The order you're looking for doesn't exist.
            </p>
            <Button asChild variant="luxury">
              <Link href="/admin/orders">Back to Orders</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Link>
          </Button>
          <div>
            <h1 className="font-serif text-3xl font-semibold">
              Order #{order.order_number}
            </h1>
            <p className="text-muted-foreground">
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCancel}
                disabled={saving}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button 
                size="sm" 
                onClick={handleSave}
                disabled={saving}
                variant="luxury"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-background rounded-lg p-6"
          >
            <h2 className="font-semibold text-lg mb-4">Order Status</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isEditing ? (
                  <Select value={editedStatus} onValueChange={setEditedStatus}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusColor(order.status)}>
                    {getStatusText(order.status)}
                  </Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                Last updated: {new Date(order.created_at).toLocaleDateString()}
              </div>
            </div>
          </motion.div>

          {/* Order Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-background rounded-lg p-6"
          >
            <h2 className="font-semibold text-lg mb-6">Order Items</h2>
            <div className="space-y-4">
              {order.order_items.map((item, index) => (
                <div key={index} className="flex gap-4 pb-4 border-b last:border-b-0">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted">
                    <Image
                      src={item.product_image}
                      alt={item.product_name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{item.product_name}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span>Qty: {item.quantity}</span>
                      {item.size && <span>Size: {item.size}</span>}
                      {item.color && <span>Color: {item.color}</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatCurrency(item.unit_price)} each
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency(item.total_price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Admin Notes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-background rounded-lg p-6"
          >
            <h2 className="font-semibold text-lg mb-4">Admin Notes</h2>
            {isEditing ? (
              <div className="space-y-2">
                <Label htmlFor="notes">Internal notes (not visible to customer)</Label>
                <Input
                  id="notes"
                  value={editedNotes}
                  onChange={(e) => setEditedNotes(e.target.value)}
                  placeholder="Add internal notes about this order..."
                />
              </div>
            ) : (
              <p className="text-muted-foreground">
                {order.notes || "No notes added yet."}
              </p>
            )}
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-background rounded-lg p-6"
          >
            <h3 className="font-semibold text-lg mb-4">Customer Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium">Email</p>
                <p className="text-muted-foreground">{order.email}</p>
              </div>
              <div>
                <p className="font-medium">Customer Name</p>
                <p className="text-muted-foreground">
                  {order.shipping_address.firstName} {order.shipping_address.lastName}
                </p>
              </div>
              {order.payment_intent_id && (
                <div>
                  <p className="font-medium">Payment Intent ID</p>
                  <p className="text-muted-foreground text-xs font-mono">
                    {order.payment_intent_id}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-background rounded-lg p-6"
          >
            <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {order.shipping_cost === 0 ? 'Free' : formatCurrency(order.shipping_cost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatCurrency(order.tax_amount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t pt-2">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </motion.div>

          {/* Shipping Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-background rounded-lg p-6"
          >
            <h3 className="font-semibold text-lg mb-4">Shipping Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium">Shipping Address</p>
                <div className="text-muted-foreground mt-1">
                  <p>{order.shipping_address.firstName} {order.shipping_address.lastName}</p>
                  <p>{order.shipping_address.addressLine1}</p>
                  {order.shipping_address.addressLine2 && (
                    <p>{order.shipping_address.addressLine2}</p>
                  )}
                  <p>
                    {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postalCode}
                  </p>
                  <p>{order.shipping_address.country}</p>
                </div>
              </div>
              <div>
                <p className="font-medium">Shipping Method</p>
                <p className="text-muted-foreground">{order.shipping_method}</p>
                {order.fedex_service_type && (
                  <p className="text-xs text-muted-foreground mt-1">Service: {order.fedex_service_type}</p>
                )}
              </div>
              <div className="pt-2 border-t mt-2">
                <p className="font-medium mb-2">Tracking Information</p>
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="carrier">Carrier</Label>
                      <Input
                        id="carrier"
                        value={editedCarrier}
                        onChange={(e) => setEditedCarrier(e.target.value)}
                        placeholder="e.g. FedEx"
                      />
                    </div>
                    <div>
                      <Label htmlFor="tracking">Tracking Number</Label>
                      <Input
                        id="tracking"
                        value={editedTrackingNumber}
                        onChange={(e) => setEditedTrackingNumber(e.target.value)}
                        placeholder="Enter tracking number"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Carrier: <span className="text-foreground">{order.carrier || "Not specified"}</span></p>
                    <p className="text-muted-foreground">Tracking: <span className="text-foreground">{order.tracking_number || "Not assigned"}</span></p>
                    {order.tracking_number && order.carrier?.toLowerCase().includes("fedex") && (
                      <Button variant="link" size="sm" className="px-0 h-auto" asChild>
                        <a href={`https://www.fedex.com/fedextrack/?trknbr=${order.tracking_number}`} target="_blank" rel="noopener noreferrer">
                          Track on FedEx
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Payment Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-background rounded-lg p-6"
          >
            <h3 className="font-semibold text-lg mb-4">Payment Information</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium">Payment Method</p>
                <p className="text-muted-foreground capitalize">{order.payment_method}</p>
              </div>
              <div>
                <p className="font-medium">Billing Address</p>
                <div className="text-muted-foreground mt-1">
                  <p>{order.billing_address.firstName} {order.billing_address.lastName}</p>
                  <p>{order.billing_address.addressLine1}</p>
                  {order.billing_address.addressLine2 && (
                    <p>{order.billing_address.addressLine2}</p>
                  )}
                  <p>
                    {order.billing_address.city}, {order.billing_address.state} {order.billing_address.postalCode}
                  </p>
                  <p>{order.billing_address.country}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}