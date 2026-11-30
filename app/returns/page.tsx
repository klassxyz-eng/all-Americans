import { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react";

export const metadata: Metadata = {
    title: "Return Policy",
    description: "Learn about All American Boutique return policy, store credit process, and return requirements.",
    alternates: {
        canonical: "https://allamericanboutique.com/returns",
    },
    openGraph: {
        title: "Return Policy | All American Boutique",
        description: "Learn about All American Boutique return policy, store credit process, and return requirements.",
        url: "https://allamericanboutique.com/returns",
    },
};

export default function ReturnsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-neutral-50">
            <div className="container mx-auto px-4 py-12 lg:py-16">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-12">
                    <h1 className="font-serif text-4xl lg:text-5xl mb-4 text-luxury-charcoal">
                        Return Policy
                    </h1>
                    <p className="text-lg text-neutral-600">
                        Please review our return requirements carefully
                    </p>
                </div>

                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Critical Policy Banner */}
                    <div className="bg-red-50 border-2 border-red-400 rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <AlertTriangle className="h-8 w-8 text-red-600 flex-shrink-0 mt-1" />
                            <div>
                                <h2 className="text-2xl font-bold text-red-900 mb-3">
                                    RETURN POLICY
                                </h2>
                                <div className="space-y-2 text-red-900 font-semibold">
                                    <p className="text-lg">• NO REFUNDS - NO EXCEPTIONS</p>
                                    <p className="text-lg">• WE WILL ONLY ISSUE STORE CREDIT</p>
                                    <p className="text-lg">• WE CANNOT CANCEL ORDERS</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* How to Return */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <RotateCcw className="h-6 w-6 text-luxury-charcoal" />
                            <h2 className="text-2xl font-bold text-luxury-charcoal">
                                Do you want to return an item?
                            </h2>
                        </div>
                        <p className="text-neutral-700 mb-4">
                            Please review our requirements below!
                        </p>
                        <div className="bg-luxury-gold/10 border-l-4 border-luxury-gold p-4 rounded-r">
                            <p className="text-neutral-800">
                                <strong>Log in to start your return:</strong>{" "}
                                <Link href="/account/orders" className="text-luxury-gold hover:underline font-semibold">
                                    Click here to access your orders
                                </Link>
                            </p>
                        </div>
                    </div>

                    {/* Return Requirements */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <h2 className="text-2xl font-bold text-luxury-charcoal mb-6">
                            RETURNS FOR STORE CREDITS MUST MEET THESE REQUIREMENTS:
                        </h2>
                        
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    Merchandise must be returned within <strong>14 business days of receipt</strong>.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    Merchandise must be <strong>unworn and unwashed</strong>. We cannot accept returns of items that have been damaged, worn, or soiled, and clothing tags must still be intact. Items must be in a condition suitable for resale.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    Merchandise must have <strong>all tags</strong>, including any hangtags attached.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    Any merchandise marked <strong>"Final Sale"</strong> cannot be returned.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    <strong>Non-returnable merchandise</strong> includes final sale products, champagne collection, formal gowns, swimwear, and bodysuits.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    Shoes must be repacked in their <strong>shoebox(es)</strong> and placed in a protective box.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    We reserve the right to <strong>refuse any exchange</strong> that does not meet our requirements including any signs of wear.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    The customer is responsible for <strong>shipping fees</strong> to send the order back to All American Boutique.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">
                                    <strong>Shipping fees are non-refundable.</strong>
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
                            <p className="text-sm text-neutral-700">
                                All American Boutique diligently inspects all items before shipping; therefore, damaged merchandise is extremely unlikely. 
                                Any returned items will be inspected for signs of wear or smoke, and in the event that the item does not 
                                match the original condition, the buyer will not receive a store credit.
                            </p>
                            <p className="text-sm text-neutral-700 mt-2">
                                <strong>Store credit is valid only at www.klassboutique.com.</strong>
                            </p>
                        </div>
                    </div>

                    {/* Processing Time */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <Clock className="h-6 w-6 text-luxury-charcoal" />
                            <h2 className="text-2xl font-bold text-luxury-charcoal">
                                RETURN PROCESSING TIME
                            </h2>
                        </div>
                        <p className="text-neutral-700">
                            Upon receipt of your package, your return for store credit will be processed within <strong>5-10 business days</strong>. 
                            You will be notified via email once your return has been processed.
                        </p>
                    </div>

                    {/* How to Make a Return */}
                    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-8">
                        <h2 className="text-2xl font-bold text-luxury-charcoal mb-6">
                            WHEN MAKING A RETURN:
                        </h2>
                        
                        <div className="space-y-4 text-neutral-700">
                            <div className="flex items-start gap-3">
                                <span className="text-luxury-gold font-bold mt-1">1.</span>
                                <p>
                                    Pack your merchandise securely in the <strong>original product packaging</strong>, if possible. 
                                    Please note that all items must be returned in original condition (including all paperwork, parts & accessories) with tags attached.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <span className="text-luxury-gold font-bold mt-1">2.</span>
                                <p>
                                    Be sure to include your <strong>original invoice</strong> with your return. You may want to keep a copy for your records. 
                                    If you can't send the invoice, just include your order number, billing name & address, and reason on a piece of paper with your return.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <span className="text-luxury-gold font-bold mt-1">3.</span>
                                <p>
                                    Write <strong>"Reason for Return"</strong> on the back of your invoice.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <span className="text-luxury-gold font-bold mt-1">4.</span>
                                <p>
                                    Keep the <strong>return tracking number</strong> for your return package to monitor delivery status. 
                                    We are not responsible for lost or stolen packages.
                                </p>
                            </div>
                            
                            <div className="flex items-start gap-3">
                                <span className="text-luxury-gold font-bold mt-1">5.</span>
                                <p>
                                    <strong>All returns must be processed via our return portal.</strong>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Important Reminders */}
                    <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-r-lg">
                        <h3 className="text-lg font-bold text-amber-900 mb-3">
                            Important Reminders
                        </h3>
                        <ul className="space-y-2 text-sm text-amber-900">
                            <li>• Returns must be initiated within 14 business days of receipt</li>
                            <li>• All items must be unworn, unwashed, and have all original tags attached</li>
                            <li>• Customer is responsible for return shipping costs</li>
                            <li>• Store credit only - no cash refunds</li>
                            <li>• Final sale items cannot be returned</li>
                            <li>• Keep your tracking number for your records</li>
                        </ul>
                    </div>

                    {/* CTA */}
                    <div className="text-center pt-8">
                        <p className="text-neutral-600 mb-4">
                            Ready to start a return?
                        </p>
                        <Link
                            href="/account/orders"
                            className="inline-block bg-luxury-charcoal text-white px-8 py-3 rounded-md hover:bg-luxury-charcoal/90 transition-colors"
                        >
                            View My Orders
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
