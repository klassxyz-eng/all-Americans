import crypto from 'crypto'

const MONIME_API_BASE = process.env.MONIME_API_URL || 'https://api.monime.io'

export interface MonimeCheckoutSessionInput {
    orderId: string
    orderNumber?: string
    amount: number
    currency?: string
    customerEmail?: string
    description?: string
    successUrl: string
    cancelUrl: string
}

export interface MonimeCheckoutSessionResult {
    sessionId: string
    redirectUrl: string
    raw: unknown
}

export async function createMonimeCheckoutSession(
    input: MonimeCheckoutSessionInput
): Promise<MonimeCheckoutSessionResult> {
    const accessToken = process.env.MONIME_ACCESS_TOKEN
    const spaceId = process.env.MONIME_SPACE_ID

    if (!accessToken) {
        throw new Error(
            'Missing MONIME_ACCESS_TOKEN environment variable. Add your Monime API token to .env.local.'
        )
    }

    const currency = (input.currency || 'SLE').toUpperCase()
    // Monime expects minor units (e.g. cents / sub-units) as an integer
    const minorUnitAmount = Math.round(input.amount * 100)

    const headers: Record<string, string> = {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `order_${input.orderId}`,
    }

    if (spaceId) {
        headers['Monime-Space-Id'] = spaceId
    }

    const payload = {
        name: input.orderNumber ? `Order ${input.orderNumber}` : `Order ${input.orderId}`,
        description: input.description || 'Storefront checkout payment',
        amount: {
            value: minorUnitAmount,
            currency,
        },
        successUrl: input.successUrl,
        cancelUrl: input.cancelUrl,
        metadata: {
            orderId: input.orderId,
            orderNumber: input.orderNumber || '',
            email: input.customerEmail || '',
        },
    }

    const response = await fetch(`${MONIME_API_BASE}/v1/checkout-sessions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        const errorMessage =
            data?.error?.message ||
            data?.message ||
            `Monime API error (${response.status})`
        throw new Error(errorMessage)
    }

    const result = data?.result || data
    const sessionId = result?.id
    const redirectUrl = result?.redirectUrl || result?.url

    if (!sessionId || !redirectUrl) {
        throw new Error('Monime did not return a valid checkout session redirect URL')
    }

    return {
        sessionId: String(sessionId),
        redirectUrl: String(redirectUrl),
        raw: data,
    }
}

export function verifyMonimeWebhookSignature(
    rawBody: string,
    signatureHeader: string | null
): boolean {
    const webhookSecret = process.env.MONIME_WEBHOOK_SECRET
    if (!webhookSecret) {
        throw new Error('Missing MONIME_WEBHOOK_SECRET environment variable')
    }

    if (!signatureHeader) {
        return false
    }

    // Support raw hex signature or "sha256=<hex>" format
    const provided = signatureHeader.replace(/^sha256=/i, '').trim()
    const expected = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody, 'utf8')
        .digest('hex')

    const providedBuf = Buffer.from(provided, 'utf8')
    const expectedBuf = Buffer.from(expected, 'utf8')

    if (providedBuf.length !== expectedBuf.length) {
        return false
    }

    return crypto.timingSafeEqual(providedBuf, expectedBuf)
}
