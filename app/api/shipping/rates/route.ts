import { NextResponse } from "next/server"
import { SHIPPING_METHODS } from "@/lib/checkout-schemas"

export async function POST() {
    return NextResponse.json({ rates: SHIPPING_METHODS })
}

export async function GET() {
    return NextResponse.json({ rates: SHIPPING_METHODS })
}
