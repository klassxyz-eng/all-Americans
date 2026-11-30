import { Metadata } from "next";
import Link from "next/link";
import { Package, Truck, MapPin, Clock } from "lucide-react";

export const metadata: Metadata = {
    title: "Delivery & Pickup Policy",
    description:
        "Learn about All American Boutique delivery options, in-store pickup in Freetown, and nationwide delivery across Sierra Leone.",
};

export default function ShippingPage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-neutral-50">
            <div className="container mx-auto px-4 py-12 lg:py-16">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-12">
                    <h1 className="font-serif text-4xl lg:text-5xl mb-4 text-luxury-charcoal">
                        Delivery &amp; Pickup Policy
                    </h1>
                    <p className="text-lg text-neutral-600">
                        Fast, reliable delivery across Freetown and Sierra Leone
                    </p>
                </div>

                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Free Pickup Banner */}
                    <div className="bg-gradient-to-r from-luxury-gold/10 to-luxury-gold/5 border-l-4 border-luxury-gold p-6 rounded-r-lg">
                        <div className="flex items-start gap-4">
                            <Package className="h-8 w-8 text-luxury-gold flex-shrink-0 mt-1" />
                            <div>
                                <h2 className="text-2xl font-bold text-luxury-charcoal mb-2">
                                    FREE IN-STORE PICKUP
                                </h2>
                                <p className="text-lg text-neutral-700 mb-2">
                                    Pick up your order directly at All American Boutique in Freetown at no extra cost.
                                </p>
                                <p className="text-sm text-neutral-600">
                                    Select <strong>In-Store Pickup (Freetown)</strong> at checkout and we will notify you as soon as your order is ready (typically within 24 hours).
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Options */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <Truck className="h-6 w-6 text-luxury-charcoal" />
                            <h2 className="text-2xl font-bold text-luxury-charcoal">
                                DELIVERY OPTIONS (NLe)
                            </h2>
                        </div>
                        <div className="space-y-4 text-neutral-700">
                            <div className="flex justify-between items-start border-b pb-4">
                                <div>
                                    <h3 className="font-semibold text-luxury-charcoal">In-Store Pickup (Freetown)</h3>
                                    <p className="text-sm text-neutral-600">Ready within 24 hours</p>
                                </div>
                                <span className="font-semibold text-luxury-charcoal">Free</span>
                            </div>
                            <div className="flex justify-between items-start border-b pb-4">
                                <div>
                                    <h3 className="font-semibold text-luxury-charcoal">Freetown Local Delivery</h3>
                                    <p className="text-sm text-neutral-600">Same day – 1 business day via local rider</p>
                                </div>
                                <span className="font-semibold text-luxury-charcoal">NLe 50.00</span>
                            </div>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-luxury-charcoal">Up-Country / Nationwide Delivery</h3>
                                    <p className="text-sm text-neutral-600">2–4 business days to Bo, Kenema, Makeni, Kono &amp; other districts</p>
                                </div>
                                <span className="font-semibold text-luxury-charcoal">NLe 150.00</span>
                            </div>
                        </div>
                    </div>

                    {/* Processing & Contact */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <Clock className="h-6 w-6 text-luxury-charcoal" />
                            <h2 className="text-2xl font-bold text-luxury-charcoal">
                                ORDER PROCESSING &amp; PHONE CONFIRMATION
                            </h2>
                        </div>
                        <div className="space-y-3 text-neutral-700">
                            <p>
                                Please provide an active Sierra Leone phone number (<strong>+232</strong>) at checkout so our delivery team can coordinate drop-off directly with you.
                            </p>
                            <p>
                                Orders placed before 2:00 PM in Freetown typically qualify for same-day delivery.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <MapPin className="h-6 w-6 text-luxury-charcoal" />
                            <h2 className="text-2xl font-bold text-luxury-charcoal">
                                QUESTIONS ABOUT YOUR DELIVERY?
                            </h2>
                        </div>
                        <p className="text-neutral-700 mb-4">
                            Have a question about an order or delivery zone? Visit our{" "}
                            <Link href="/returns" className="underline font-medium text-luxury-charcoal">
                                Returns Policy
                            </Link>{" "}
                            or reach out to our team.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
