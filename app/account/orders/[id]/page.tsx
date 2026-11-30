"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ArrowLeft, Package, Truck, Check, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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

const getOrderTimeline = (order: Order) => {
  const timeline = [
    {
      status: 'Order Placed',
      date: order.created_at,
      completed: true,
      icon: Check,
    },
    {
      status: 'Payment Confirmed',
      date: order.status !== 'pending' ? order.created_at : null,
      completed: order.status !== 'pending',
      icon: Check,
    },
    {
      status: 'Processing',
      date: ['processing', 'shipped', 'delivered'].includes(order.status) ? order.created_at : null,
      completed: ['processing', 'shipped', 'delivered'].includes(order.status),
      icon: Package,
    },
    {
      status: 'Shipped',
      date: order.shipped_at,
      completed: ['shipped', 'delivered'].includes(order.status),
      icon: Truck,
    },
    {
      status: 'Delivered',
      date: order.delivered_at,
      completed: order.status === 'delivered',
      icon: Check,
    },
  ]

  return timeline
}

export default function OrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId)
    }
  }, [orderId])

  const fetchOrder = async (id: string) => {
    try {
      const response = await fetch(`/api/orders/${id}`)
      if (response.ok) {
        const { order } = await response.json()
        setOrder(order)
      }
    } catch (error) {
      console.error("Error fetching order:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-charcoal mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading order details...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <h1 className="font-serif text-3xl font-semibold mb-4">Order Not Found</h1>
              <p className="text-muted-foreground mb-8">
                The order you're looking for doesn't exist or you don't have permission to view it.
              </p>
              <Button asChild variant="luxury">
                <Link href="/account/orders">Back to Orders</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const timeline = getOrderTimeline(order)

  return (
    <div className="min-h-screen bg-muted">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" size="sm" asChild>
              <Link href="/account/orders">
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

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Status Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-background rounded-lg p-6"
              >
                <h2 className="font-semibold text-lg mb-6">Order Status</h2>
                <div className="space-y-4">
                  {timeline.map((step, index) => {
                    const Icon = step.icon
                    return (
                      <div key={index} className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step.completed
                              ? 'bg-green-500 text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${
                            step.completed ? 'text-foreground' : 'text-muted-foreground'
                          }`}>
                            {step.status}
                          </p>
                          {step.date && (
                            <p className="text-sm text-muted-foreground">
                              {new Date(step.date).toLocaleDateString()} at{' '}
                              {new Date(step.date).toLocaleTimeString()}
                            </p>
                          )}
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {index === timeline.findIndex(t => !t.completed) && getStatusText(order.status)}
                        </Badge>
                      </div>
                    )
                  })}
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
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Order Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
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
                transition={{ delay: 0.3 }}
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
                  </div>
                </div>
              </motion.div>

              {/* Payment Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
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
      </div>
    </div>
  )
}