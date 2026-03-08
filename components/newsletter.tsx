"use client"

import React from "react"

import { useState } from "react"
import { Mail, Check, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [subscribed, setSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setTimeout(() => {
      setSubscribed(true)
      setLoading(false)
    }, 1000)
  }
  
  return (
    <section className="py-8">
      <div className="rounded-2xl bg-brand-gradient p-[2px]">
        <div className="rounded-2xl bg-card p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary">Newsletter</span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-foreground mb-1">
                Get 10% off your first order
              </h3>
              <p className="text-muted-foreground text-sm">
                Subscribe for exclusive deals, new arrivals, and more.
              </p>
            </div>
            
            <div className="flex-1 max-w-md">
              {subscribed ? (
                <div className="flex items-center gap-3 text-green-600 bg-green-50 rounded-xl p-4 animate-scale-in">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <Check className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">You're subscribed!</p>
                    <p className="text-sm text-green-600/80">Check your email for your discount code.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 py-5 px-4 rounded-xl border-2 border-border focus:border-primary transition-colors"
                    required
                  />
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="bg-brand-gradient text-white px-6 hover:opacity-90 py-5 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <ArrowRight className="h-5 w-5" />
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
