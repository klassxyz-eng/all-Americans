
"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion } from "framer-motion"
import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import {
  checkoutFormSchema,
  FALLBACK_SHIPPING_METHOD,
  SHIPPING_METHODS,
  SIERRA_LEONE_DISTRICTS,
  type CheckoutFormData,
} from "@/lib/checkout-schemas"
import { formatCurrency } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { useCartStore } from "@/store/cart-store"

type OrderCreateResponse = {
  success: boolean
  order: {
    id: string
    orderNumber: string
    lookupToken?: string
    status: string
    total: number
    email: string
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const { toast } = useToast()

  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.getSubtotal())
  const clearCart = useCartStore((s) => s.clearCart)

  const [authUserId, setAuthUserId] = useState<string | undefined>(undefined)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()
        setAuthUserId(user?.id)
      } catch {
        setAuthUserId(undefined)
      }
    }

    fetchUser()
  }, [])

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerInfo: {
        email: "",
        subscribeNewsletter: false,
      },
      shippingAddress: {
        firstName: "",
        lastName: "",
        addressLine1: "",
        addressLine2: "",
        city: "Freetown",
        state: "Western Area Urban",
        postalCode: "",
        country: "Sierra Leone",
        phone: "",
      },
      billingAddress: {
        firstName: "",
        lastName: "",
        addressLine1: "",
        addressLine2: "",
        city: "Freetown",
        state: "Western Area Urban",
        postalCode: "",
        country: "Sierra Leone",
        phone: "",
      },
      shippingMethod: {
        id: FALLBACK_SHIPPING_METHOD.id,
        name: FALLBACK_SHIPPING_METHOD.name,
        cost: FALLBACK_SHIPPING_METHOD.cost,
        estimatedDays: FALLBACK_SHIPPING_METHOD.estimatedDays,
      },
      sameAsBilling: true,
    },
    mode: "onTouched",
  })

  const selectedShippingId = form.watch("shippingMethod.id")
  const sameAsBilling = form.watch("sameAsBilling")

  useEffect(() => {
    if (!sameAsBilling) return

    const subscription = form.watch((value, { name }) => {
      if (!name?.startsWith("shippingAddress.")) return
      form.setValue("billingAddress", value.shippingAddress as any, { shouldValidate: false })
    })

    form.setValue("billingAddress", form.getValues("shippingAddress") as any, { shouldValidate: false })

    return () => subscription.unsubscribe()
  }, [form, sameAsBilling])

  const shippingCost = useMemo(() => {
    const method = SHIPPING_METHODS.find((m) => m.id === selectedShippingId) || FALLBACK_SHIPPING_METHOD
    return method.cost
  }, [selectedShippingId])

  const taxAmount = 0

  const total = useMemo(() => {
    return Math.round((subtotal + shippingCost + taxAmount) * 100) / 100
  }, [subtotal, shippingCost, taxAmount])

  const createOrderAndPayment = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      toast({
        title: "Your cart is empty",
        description: "Add items to your cart before checking out.",
        variant: "destructive",
      })
      return
    }

    setCreating(true)
    try {
      const shippingMethod =
        SHIPPING_METHODS.find((m) => m.id === data.shippingMethod.id) || FALLBACK_SHIPPING_METHOD

      const payload = {
        email: data.customerInfo.email,
        userId: authUserId,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        shippingAddress: data.shippingAddress,
        billingAddress: sameAsBilling ? data.shippingAddress : data.billingAddress,
        shippingMethod: {
          id: shippingMethod.id,
          name: shippingMethod.name,
          estimatedDays: shippingMethod.estimatedDays,
        },
      }

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}))
        throw new Error(err?.error || "Failed to create order")
      }

      const orderJson = (await orderRes.json()) as OrderCreateResponse
      const newOrderId = orderJson.order.id

      const intentRes = await fetch("/api/payments/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: newOrderId,
          lookupToken: orderJson.order.lookupToken || undefined,
        }),
      })

      if (!intentRes.ok) {
        const err = await intentRes.json().catch(() => ({}))
        throw new Error(err?.error || "Failed to initialize Monime payment")
      }

      const intentJson = await intentRes.json()
      if (!intentJson?.redirectUrl) {
        throw new Error("Payment provider did not return a checkout URL")
      }

      window.location.href = intentJson.redirectUrl
    } catch (e: any) {
      toast({
        title: "Checkout failed",
        description: e?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-xl mx-auto bg-background rounded-lg p-8 text-center">
            <h1 className="font-serif text-3xl font-semibold mb-2">Checkout</h1>
            <p className="text-muted-foreground mb-8">Your cart is empty.</p>
            <Button asChild variant="luxury">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted">
      <div className="bg-luxury-charcoal text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl font-semibold mb-2">Checkout</h1>
          <p className="text-gray-300">Secure payment powered by Monime (Mobile Money &amp; Cards)</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-background rounded-lg p-6">
              <form onSubmit={form.handleSubmit(createOrderAndPayment)} className="space-y-8">
                  <div>
                    <h2 className="font-semibold text-lg mb-4">Customer</h2>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" className="mt-1" {...form.register("customerInfo.email")} />
                      {form.formState.errors.customerInfo?.email && (
                        <p className="mt-1 text-sm text-red-600 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {form.formState.errors.customerInfo.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="font-semibold text-lg mb-4">Shipping Address</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="shipFirstName">First Name</Label>
                        <Input id="shipFirstName" className="mt-1" {...form.register("shippingAddress.firstName")} />
                        {form.formState.errors.shippingAddress?.firstName && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.firstName.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="shipLastName">Last Name</Label>
                        <Input id="shipLastName" className="mt-1" {...form.register("shippingAddress.lastName")} />
                        {form.formState.errors.shippingAddress?.lastName && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.lastName.message}
                          </p>
                        )}
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="shipAddr1">Address</Label>
                        <Input id="shipAddr1" className="mt-1" {...form.register("shippingAddress.addressLine1")} />
                        {form.formState.errors.shippingAddress?.addressLine1 && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.addressLine1.message}
                          </p>
                        )}
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="shipAddr2">Address Line 2 (optional)</Label>
                        <Input id="shipAddr2" className="mt-1" {...form.register("shippingAddress.addressLine2")} />
                      </div>
                      <div>
                        <Label htmlFor="shipCity">City</Label>
                        <Input id="shipCity" className="mt-1" {...form.register("shippingAddress.city")} />
                        {form.formState.errors.shippingAddress?.city && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.city.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="shipState">District / Area</Label>
                        <Input id="shipState" list="district-list" className="mt-1" {...form.register("shippingAddress.state")} />
                        {form.formState.errors.shippingAddress?.state && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.state.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="shipPostal">Postal Code (optional)</Label>
                        <Input id="shipPostal" className="mt-1" {...form.register("shippingAddress.postalCode")} />
                      </div>
                      <div>
                        <Label htmlFor="shipCountry">Country</Label>
                        <Input id="shipCountry" className="mt-1" {...form.register("shippingAddress.country")} />
                        {form.formState.errors.shippingAddress?.country && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.country.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="shipPhone">Phone Number (+232)</Label>
                        <Input id="shipPhone" placeholder="+232 76 000 000" className="mt-1" {...form.register("shippingAddress.phone")} />
                        {form.formState.errors.shippingAddress?.phone && (
                          <p className="mt-1 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {form.formState.errors.shippingAddress.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id="sameAsBilling"
                      type="checkbox"
                      className="rounded border-input"
                      checked={!!sameAsBilling}
                      onChange={(e) => form.setValue("sameAsBilling", e.target.checked)}
                    />
                    <Label htmlFor="sameAsBilling" className="text-sm text-muted-foreground">
                      Billing address is the same as shipping
                    </Label>
                  </div>

                  {!sameAsBilling && (
                    <div>
                      <h2 className="font-semibold text-lg mb-4">Billing Address</h2>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="billFirstName">First Name</Label>
                          <Input id="billFirstName" className="mt-1" {...form.register("billingAddress.firstName")} />
                          {form.formState.errors.billingAddress?.firstName && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.firstName.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="billLastName">Last Name</Label>
                          <Input id="billLastName" className="mt-1" {...form.register("billingAddress.lastName")} />
                          {form.formState.errors.billingAddress?.lastName && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.lastName.message}
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-2">
                          <Label htmlFor="billAddr1">Address</Label>
                          <Input id="billAddr1" className="mt-1" {...form.register("billingAddress.addressLine1")} />
                          {form.formState.errors.billingAddress?.addressLine1 && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.addressLine1.message}
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-2">
                          <Label htmlFor="billAddr2">Address Line 2 (optional)</Label>
                          <Input id="billAddr2" className="mt-1" {...form.register("billingAddress.addressLine2")} />
                        </div>
                        <div>
                          <Label htmlFor="billCity">City</Label>
                          <Input id="billCity" className="mt-1" {...form.register("billingAddress.city")} />
                          {form.formState.errors.billingAddress?.city && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.city.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="billState">State</Label>
                          <Input id="billState" list="state-list" className="mt-1" {...form.register("billingAddress.state")} />
                          {form.formState.errors.billingAddress?.state && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.state.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="billPostal">Postal Code</Label>
                          <Input id="billPostal" className="mt-1" {...form.register("billingAddress.postalCode")} />
                          {form.formState.errors.billingAddress?.postalCode && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.postalCode.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="billCountry">Country</Label>
                          <Input id="billCountry" className="mt-1" {...form.register("billingAddress.country")} />
                          {form.formState.errors.billingAddress?.country && (
                            <p className="mt-1 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {form.formState.errors.billingAddress.country.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="billPhone">Phone (optional)</Label>
                          <Input id="billPhone" className="mt-1" {...form.register("billingAddress.phone")} />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <h2 className="font-semibold text-lg mb-4">Delivery Method</h2>
                    <div className="space-y-3">
                      {SHIPPING_METHODS.map((m) => {
                        const cost = m.cost
                        const checked = selectedShippingId === m.id
                        return (
                          <label key={m.id} className="flex items-center justify-between gap-4 p-4 border rounded-lg cursor-pointer">
                            <div className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="shippingMethod"
                                className="mt-1"
                                checked={checked}
                                onChange={() => {
                                  form.setValue("shippingMethod.id", m.id)
                                  form.setValue("shippingMethod.name", m.name)
                                  form.setValue("shippingMethod.cost", cost)
                                  form.setValue("shippingMethod.estimatedDays", m.estimatedDays)
                                }}
                              />
                              <div>
                                <div className="font-medium">{m.name}</div>
                                <div className="text-sm text-muted-foreground">{m.estimatedDays} • {m.description}</div>
                              </div>
                            </div>
                            <div className="font-medium">{cost === 0 ? "Free" : formatCurrency(cost)}</div>
                          </label>
                        )
                      })}
                    </div>
                  </div>

                  <Button type="submit" variant="luxury" size="lg" className="w-full" disabled={creating}>
                    {creating ? "Redirecting to Monime..." : "Proceed to Monime Payment"}
                  </Button>
                </form>
            </motion.div>
            
            <datalist id="district-list">
              {SIERRA_LEONE_DISTRICTS.map(d => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </datalist>
          </div>

          <div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-background rounded-lg p-6 sticky top-6">
              <h2 className="font-semibold text-lg mb-4">Order Summary</h2>

              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                      {item.image ? <Image src={item.image} alt={item.name} fill className="object-cover" /> : null}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium leading-tight">{item.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Qty: {item.quantity}
                        {item.size ? ` • Size: ${item.size}` : ""}
                        {item.color ? ` • Color: ${item.color}` : ""}
                      </div>
                    </div>
                    <div className="font-medium">{formatCurrency(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>

              <div className="border-t mt-6 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="mt-6">
                <Button asChild variant="outline" className="w-full">
                  <Link href="/cart">Back to Cart</Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
