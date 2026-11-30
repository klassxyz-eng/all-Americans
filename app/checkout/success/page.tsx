"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { Check, Package, Truck, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils"
import { useCartStore } from "@/store/cart-store"

interface Order {
  id: string
  order_number: string
  email: string
  status: string
  total: number
  created_at: string
  shipping_address: any
  tracking_number?: string
  carrier?: string
  fedex_service_type?: string
  order_items: Array<{
    product_name: string
    quantity: number
    unit_price: number
    product_image: string
    size?: string
    color?: string
  }>
}

function CheckoutSuccessPageInner() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("order")
  const lookupToken = searchParams.get("token")
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const clearCart = useCartStore((s) => s.clearCart)

  useEffect(() => {
    if (orderId) {
      clearCart()
      fetchOrder(orderId, lookupToken)
    } else {
      setLoading(false)
    }
  }, [orderId, lookupToken, clearCart])

  const fetchOrder = async (id: string, token: string | null) => {
    try {
      const tokenQuery = token ? `?token=${encodeURIComponent(token)}` : ""
      const response = await fetch(`/api/orders/${id}${tokenQuery}`)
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-charcoal mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-serif text-3xl font-semibold mb-4">Order Not Found</h1>
          <p className="text-muted-foreground mb-8">
            We couldn't find your order. Please check your email for confirmation.
          </p>
          <Button asChild variant="luxury">
            <Link href="/">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted">
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          {/* Success Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Check className="h-8 w-8 text-white" />
            </motion.div>
            <h1 className="font-serif text-4xl font-semibold mb-2">
              Order Confirmed!
            </h1>
            <p className="text-muted-foreground">
              Thank you for your purchase. Your order has been received and is being processed.
            </p>
          </div>

          {/* Order Details */}
          <div className="bg-background rounded-lg p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold mb-2">Order Number</h3>
                <p className="text-muted-foreground">{order.order_number}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Total</h3>
                <p className="text-2xl font-semibold">{formatCurrency(order.total)}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Email</h3>
                <p className="text-muted-foreground">{order.email}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Order Date</h3>
                <p className="text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-2">Shipping Address</h3>
              <div className="text-muted-foreground">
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

            {/* Tracking Information */}
            {order.tracking_number && (
              <div className="border-t pt-6 mt-6">
                <h3 className="font-semibold mb-2">Delivery Information</h3>
                <div className="text-muted-foreground flex flex-col items-start gap-2">
                  <p>Carrier: <span className="font-medium text-foreground">{order.carrier || 'Local Delivery'}</span></p>
                  <p>Tracking Reference: <span className="font-medium text-foreground">{order.tracking_number}</span></p>
                </div>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-background rounded-lg p-6 mb-6">
            <h3 className="font-semibold mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.order_items.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted">
                    <Image
                      src={item.product_image}
                      alt={item.product_name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{item.product_name}</h4>
                    {item.size && (
                      <p className="text-sm text-muted-foreground">Size: {item.size}</p>
                    )}
                    {item.color && (
                      <p className="text-sm text-muted-foreground">Color: {item.color}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {formatCurrency(item.unit_price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-background rounded-lg p-6 mb-6">
            <h3 className="font-semibold mb-4">What's Next?</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium">Confirmation Email</p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive an email confirmation shortly with your order details.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="font-medium">Processing</p>
                  <p className="text-sm text-muted-foreground">
                    Your order is being prepared for shipment. This usually takes 1-2 business days.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <p className="font-medium">Shipping</p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive tracking information once your order ships.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild variant="luxury" className="flex-1">
              <Link href="/products">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/account/orders">View Order Your History</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-luxury-charcoal mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading Your order details...</p>
          </div>
        </div>
      }
    >
      <CheckoutSuccessPageInner />
    </Suspense>
  )
}