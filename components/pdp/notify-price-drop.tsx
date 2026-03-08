"use client"

import { useState } from "react"
import { Bell, Check, Mail, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"

export function NotifyPriceDrop() {
  const [method, setMethod] = useState<"email" | "sms">("email")
  const [value, setValue] = useState("")
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return
    setSubscribed(true)
  }

  return (
    <section className="py-10 border-t border-border">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-gradient-to-br from-primary/5 via-card to-card p-6 text-center md:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Bell className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Get notified when the price drops</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Not ready to buy now? We will alert you when Canon RF 24-70mm F2.8L drops in price.
        </p>

        {subscribed ? (
          <div className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-green-50 p-4 dark:bg-green-950/30">
            <Check className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              You are all set! We will notify you via {method} when the price drops.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6">
            {/* Toggle */}
            <div className="mx-auto mb-4 flex w-fit gap-1 rounded-lg border border-border bg-secondary/60 p-1">
              <button
                type="button"
                onClick={() => { setMethod("email"); setValue("") }}
                className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  method === "email" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Mail className="h-4 w-4" /> Email
              </button>
              <button
                type="button"
                onClick={() => { setMethod("sms"); setValue("") }}
                className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  method === "sms" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Smartphone className="h-4 w-4" /> SMS
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type={method === "email" ? "email" : "tel"}
                placeholder={method === "email" ? "your@email.com" : "+966 5XX XXX XXXX"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="flex-1 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <Button
                type="submit"
                className="bg-brand-gradient px-6 text-white hover:opacity-90"
              >
                <Bell className="mr-1.5 h-4 w-4" /> Notify Me
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">We will only send price alerts. No spam.</p>
          </form>
        )}
      </div>
    </section>
  )
}
