"use client"

import { useState } from "react"
import { ShoppingCart, Check, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

const accessories = [
  {
    id: 1,
    name: "Canon Lens Hood EW-88E",
    category: "Protection",
    price: 249,
    image: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=200&h=200&fit=crop",
    reason: "Reduces lens flare & protects front element",
  },
  {
    id: 2,
    name: "B+W 82mm UV Filter MRC",
    category: "Filter",
    price: 349,
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=200&h=200&fit=crop",
    reason: "Essential protection for your 82mm lens",
  },
  {
    id: 3,
    name: "Manfrotto 190X Tripod with Head",
    category: "Tripod",
    price: 1299,
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&h=200&fit=crop",
    reason: "Sturdy support for landscape & studio work",
  },
  {
    id: 4,
    name: "Peak Design Camera Strap",
    category: "Strap",
    price: 279,
    image: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?w=200&h=200&fit=crop",
    reason: "Quick-release system for easy carrying",
  },
  {
    id: 5,
    name: "Lowepro ProTactic 450 AW II",
    category: "Camera Bag",
    price: 899,
    image: "https://images.unsplash.com/photo-1581591524425-c7e0978865fc?w=200&h=200&fit=crop",
    reason: "Fits body + 2-3 lenses + accessories",
  },
  {
    id: 6,
    name: "Canon Lens Cap E-82 II",
    category: "Protection",
    price: 49,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop",
    reason: "Replacement lens cap for 82mm lenses",
  },
]

export function CompleteYourKit() {
  const [addedItems, setAddedItems] = useState<Set<number>>(new Set())

  const toggleItem = (id: number) => {
    setAddedItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section id="complete-kit" className="py-10 border-t border-border">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Complete Your Kit</h2>
          <p className="mt-1 text-sm text-muted-foreground">Essential accessories for your Canon RF 24-70mm</p>
        </div>
        {addedItems.size > 0 && (
          <Button size="sm" className="bg-brand-gradient text-white">
            <ShoppingCart className="mr-1.5 h-4 w-4" />
            Add {addedItems.size} items to cart
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {accessories.map((item) => {
          const added = addedItems.has(item.id)
          return (
            <div
              key={item.id}
              className={`group relative overflow-hidden rounded-xl border-2 bg-card p-3 transition-all duration-200 ${
                added ? "border-primary shadow-md" : "border-border hover:border-primary/30 hover:shadow-sm"
              }`}
            >
              <div className="mb-2 aspect-square overflow-hidden rounded-lg bg-secondary/40">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  crossOrigin="anonymous"
                />
              </div>
              <span className="mb-1 inline-block rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {item.category}
              </span>
              <h3 className="text-xs font-semibold text-foreground leading-tight line-clamp-2">{item.name}</h3>
              <p className="mt-1 text-[10px] text-muted-foreground leading-tight">{item.reason}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">&#x20C1; {item.price}</span>
                <button
                  onClick={() => toggleItem(item.id)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
                    added
                      ? "bg-primary text-white"
                      : "border border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
                  }`}
                >
                  {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
