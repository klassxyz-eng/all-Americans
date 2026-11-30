import { z } from 'zod'

export const shippingAddressSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    addressLine1: z.string().min(1, 'Street address / landmark is required'),
    addressLine2: z.string().optional(),
    city: z.string().min(1, 'City / Town is required'),
    state: z.string().min(1, 'District / Area is required'),
    postalCode: z.string().optional(),
    country: z.string().min(1, 'Country is required'),
    phone: z.string().min(6, 'Phone number is required for delivery'),
})

export const billingAddressSchema = shippingAddressSchema

export const customerInfoSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
    subscribeNewsletter: z.boolean().optional(),
})

export const shippingMethodSchema = z.object({
    id: z.string().min(1, 'Please select a delivery method'),
    name: z.string(),
    cost: z.number(),
    estimatedDays: z.string(),
})

export const checkoutFormSchema = z.object({
    customerInfo: customerInfoSchema,
    shippingAddress: shippingAddressSchema,
    billingAddress: billingAddressSchema,
    shippingMethod: shippingMethodSchema,
    sameAsBilling: z.boolean().optional(),
})

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>
export type ShippingAddress = z.infer<typeof shippingAddressSchema>
export type BillingAddress = z.infer<typeof billingAddressSchema>
export type CustomerInfo = z.infer<typeof customerInfoSchema>
export type ShippingMethod = z.infer<typeof shippingMethodSchema>

export const STANDARD_SHIPPING_RATE = 50

export const SHIPPING_METHODS = [
    {
        id: 'pickup',
        name: 'In-Store Pickup (Freetown)',
        cost: 0,
        estimatedDays: 'Ready within 24 hours',
        description: 'Pick up your order directly at All American Boutique',
    },
    {
        id: 'freetown_delivery',
        name: 'Freetown Local Delivery',
        cost: STANDARD_SHIPPING_RATE,
        estimatedDays: 'Same day – 1 business day',
        description: 'Direct rider delivery within Freetown',
    },
    {
        id: 'nationwide_delivery',
        name: 'Up-Country / Nationwide Delivery',
        cost: 150,
        estimatedDays: '2–4 business days',
        description: 'Delivery to Bo, Kenema, Makeni, Kono & other districts',
    },
] as const

export const FALLBACK_SHIPPING_METHOD = SHIPPING_METHODS[1]

export const SIERRA_LEONE_DISTRICTS = [
    { value: 'Western Area Urban', label: 'Western Area Urban (Freetown)' },
    { value: 'Western Area Rural', label: 'Western Area Rural' },
    { value: 'Bo', label: 'Bo' },
    { value: 'Bombali', label: 'Bombali (Makeni)' },
    { value: 'Bonthe', label: 'Bonthe' },
    { value: 'Falaba', label: 'Falaba' },
    { value: 'Kailahun', label: 'Kailahun' },
    { value: 'Kambia', label: 'Kambia' },
    { value: 'Karene', label: 'Karene' },
    { value: 'Kenema', label: 'Kenema' },
    { value: 'Koinadugu', label: 'Koinadugu' },
    { value: 'Kono', label: 'Kono' },
    { value: 'Moyamba', label: 'Moyamba' },
    { value: 'Port Loko', label: 'Port Loko' },
    { value: 'Pujehun', label: 'Pujehun' },
    { value: 'Tonkolili', label: 'Tonkolili' },
] as const
