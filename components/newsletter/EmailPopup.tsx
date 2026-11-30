"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { X, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const SUBSCRIBED_KEY = "aab_popup_subscribed"
const DISMISSED_AT_KEY = "klass_popup_dismissed_at"
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000 // 14 days
const POPUP_DELAY_MS = 30000 // 30 seconds

const EXCLUDED_PATH_PREFIXES = [
    "/admin",
    "/checkout",
    "/cart",
    "/login",
    "/register",
    "/account",
    "/auth",
]

function hasSubscribedCookie(): boolean {
    if (typeof document === "undefined") return false
    return document.cookie.split(";").some((c) => c.trim().startsWith(`${SUBSCRIBED_KEY}=true`))
}

function setSubscribedPersisted() {
    try {
        localStorage.setItem(SUBSCRIBED_KEY, "true")
    } catch {}
    if (typeof document !== "undefined") {
        document.cookie = `${SUBSCRIBED_KEY}=true; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`
    }
}

export function EmailPopup() {
    const pathname = usePathname()
    const [visible, setVisible] = React.useState(false)
    const [closing, setClosing] = React.useState(false)
    const [email, setEmail] = React.useState("")
    const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle")
    const [errorMsg, setErrorMsg] = React.useState("")

    React.useEffect(() => {
        // Never interrupt checkout, cart, auth, account, or admin flows
        if (EXCLUDED_PATH_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
            return
        }

        // Don't show if user already subscribed (via popup, footer, or cookie)
        if (localStorage.getItem(SUBSCRIBED_KEY) === "true" || hasSubscribedCookie()) {
            return
        }

        // Don't show if user dismissed the popup within the last 14 days
        const dismissedAtRaw = localStorage.getItem(DISMISSED_AT_KEY)
        if (dismissedAtRaw) {
            const dismissedAt = Number(dismissedAtRaw)
            if (Number.isFinite(dismissedAt) && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
                return
            }
        }

        let cancelled = false
        let timer: ReturnType<typeof setTimeout> | undefined

        const schedulePopup = async () => {
            // Check server-side if logged-in user is already in newsletter_subscribers
            try {
                const res = await fetch("/api/newsletter")
                if (res.ok) {
                    const data = await res.json()
                    if (data?.subscribed) {
                        setSubscribedPersisted()
                        return
                    }
                }
            } catch {
                // Ignore network errors and fall back to local checks
            }

            if (cancelled) return

            timer = setTimeout(() => {
                if (!cancelled) {
                    setVisible(true)
                }
            }, POPUP_DELAY_MS)
        }

        schedulePopup()

        return () => {
            cancelled = true
            if (timer) clearTimeout(timer)
        }
    }, [pathname])

    const handleClose = React.useCallback(() => {
        try {
            localStorage.setItem(DISMISSED_AT_KEY, String(Date.now()))
        } catch {}
        setClosing(true)
        setTimeout(() => {
            setVisible(false)
            setClosing(false)
        }, 400)
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email.trim()) return

        setStatus("loading")
        setErrorMsg("")

        try {
            const res = await fetch("/api/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            })

            const data = await res.json().catch(() => ({}))

            if (!res.ok) {
                setStatus("error")
                setErrorMsg(data.error || "Something went wrong. Please try again.")
                return
            }

            setStatus("success")
            setSubscribedPersisted()

            // Auto-close after showing success
            setTimeout(() => {
                setClosing(true)
                setTimeout(() => {
                    setVisible(false)
                    setClosing(false)
                }, 400)
            }, 3000)
        } catch {
            setStatus("error")
            setErrorMsg("Network error. Please try again.")
        }
    }

    if (!visible) return null

    return (
        <div
            className={cn(
                "fixed inset-0 z-[100] flex items-center justify-center p-4",
                "transition-all duration-500",
                closing ? "opacity-0" : "opacity-100"
            )}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={handleClose}
            />

            {/* Modal */}
            <div
                className={cn(
                    "relative w-full max-w-md overflow-hidden rounded-2xl shadow-2xl",
                    "transition-all duration-500",
                    closing
                        ? "scale-90 opacity-0 translate-y-4"
                        : "scale-100 opacity-100 translate-y-0"
                )}
                style={{
                    animation: closing ? undefined : "popupSlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
            >
                {/* Dark gradient background */}
                <div className="relative bg-gradient-to-br from-[#1a1a3e] via-[#1e1e4a] to-[#12122e] px-8 py-10 text-center">
                    {/* Decorative stars */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <Sparkles className="absolute top-4 left-6 h-5 w-5 text-pink-300/40 rotate-12" />
                        <Sparkles className="absolute top-8 right-8 h-7 w-7 text-pink-200/30 -rotate-12" />
                        <Sparkles className="absolute bottom-12 left-10 h-4 w-4 text-white/20 rotate-45" />
                        <Sparkles className="absolute bottom-8 right-6 h-6 w-6 text-pink-300/25 -rotate-6" />
                        <Sparkles className="absolute top-1/2 left-4 h-3 w-3 text-white/15" />
                        <Sparkles className="absolute top-1/3 right-4 h-4 w-4 text-pink-200/20 rotate-90" />
                    </div>

                    {/* Close button */}
                    <button
                        onClick={handleClose}
                        className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
                        aria-label="Close popup"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    {/* Content */}
                    <div className="relative z-[1]">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-300">
                            Exclusive Access
                        </p>

                        <h2 className="mt-3 font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">
                            Join Our Exclusive<br />
                            <span className="text-pink-300">All American Boutique Circle</span>
                        </h2>

                        <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-gray-300">
                            Be the first to access members-only offers, trend alerts, and VIP shopping events.
                        </p>

                        {/* Divider */}
                        <div className="mx-auto my-6 h-px w-3/4 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                        {status === "success" ? (
                            <div className="py-4">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pink-400/20">
                                    <Sparkles className="h-7 w-7 text-pink-300" />
                                </div>
                                <p className="mt-3 text-lg font-semibold text-white">
                                    Welcome to the Circle!
                                </p>
                                <p className="mt-1 text-sm text-gray-400">
                                    You&apos;ll hear from us soon.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-full border-0 bg-white px-5 py-3.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none ring-2 ring-transparent focus:ring-pink-300 transition-shadow"
                                />

                                {status === "error" && errorMsg && (
                                    <p className="text-xs text-red-300">{errorMsg}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={status === "loading"}
                                    className={cn(
                                        "w-full rounded-full py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-all",
                                        "bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600",
                                        "shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40",
                                        "disabled:opacity-60 disabled:cursor-not-allowed"
                                    )}
                                >
                                    {status === "loading" ? "Joining..." : "Join the All American Boutique Circle"}
                                </button>
                            </form>
                        )}

                        <p className="mt-4 text-[10px] text-gray-500">
                            No spam, ever. Unsubscribe anytime.
                        </p>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes popupSlideIn {
                    from {
                        opacity: 0;
                        transform: scale(0.9) translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
            `}</style>
        </div>
    )
}
