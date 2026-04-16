"use client"

import { useState } from "react"
import { Plus, Check, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"

const bundleItems = [
  {
    id: 1,
    name: "Canon RF 24-70mm F2.8L IS USM",
    price: 8499,
    image: "https://images.unsplash.com/photo-1606986628192-e0ec4e6a1319?w=200&h=200&fit=crop",
    current: true,
  },
  {
    id: 2,
    name: "Canon EOS R6 Mark II Body",
    price: 9499,
    originalPrice: 10999,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop",
  },
  {
    id: 3,
    name: "SanDisk 128GB Extreme PRO CFexpress",
    price: 599,
    originalPrice: 749,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=200&h=200&fit=crop",
  },
]

export function FrequentlyBought() {
  const [selected, setSelected] = useState<number[]>(bundleItems.map((i) => i.id))
  const [addedAll, setAddedAll] = useState(false)

  const toggleItem = (id: number) => {
    const item = bundleItems.find((i) => i.id === id)
    if (item?.current) return
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const selectedItems = bundleItems.filter((i) => selected.includes(i.id))
  const totalPrice = selectedItems.reduce((sum, i) => sum + i.price, 0)
  const totalOriginal = selectedItems.reduce(
    (sum, i) => sum + (i.originalPrice || i.price),
    0
  )
  const savings = totalOriginal - totalPrice + 350

  const handleAddAll = () => {
    setAddedAll(true)
    setTimeout(() => setAddedAll(false), 2500)
  }

  return (
    <section className="mt-12">
      <h2 className="mb-6 text-xl font-bold text-foreground">Frequently Bought Together</h2>
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          {/* Product Cards */}
          <div className="flex flex-1 items-center gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
            {bundleItems.map((item, i) => (
              <div key={item.id} className="flex items-center gap-3">
                <button
                  onClick={() => toggleItem(item.id)}
                  className={`group relative flex w-[160px] flex-shrink-0 flex-col items-center rounded-xl border-2 p-4 transition-all duration-200 ${
                    selected.includes(item.id)
                      ? "border-primary bg-primary/5"
                      : "border-border opacity-50"
                  }`}
                >
                  {/* Checkbox */}
                  <div
                    className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded border-2 transition-all ${
                      selected.includes(item.id)
                        ? "border-primary bg-primary"
                        : "border-muted-foreground/40"
                    } ${item.current ? "cursor-default" : "cursor-pointer"}`}
                  >
                    {selected.includes(item.id) && (
                      <Check className="h-3 w-3 text-white" />
                    )}
                  </div>
                  {item.current && (
                    <span className="absolute right-2 top-2 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      This item
                    </span>
                  )}
                  <div className="mb-3 h-20 w-20 overflow-hidden rounded-lg bg-white">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain p-1"
                      crossOrigin="anonymous"
                    />
                  </div>
                  <p className="line-clamp-2 text-center text-xs font-medium leading-relaxed text-foreground">
                    {item.name}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-foreground">
                      &#x20C1; {item.price.toLocaleString()}
                    </span>
                    {item.originalPrice && (
                      <span className="text-xs text-muted-foreground line-through">
                        {item.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </button>
                {i < bundleItems.length - 1 && (
                  <Plus className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          {/* Bundle Total */}
          <div className="flex flex-col items-center rounded-xl border border-dashed border-primary/40 bg-primary/5 p-5 lg:min-w-[220px]">
            <p className="text-xs font-medium text-muted-foreground">
              Bundle Price ({selectedItems.length} items)
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              &#x20C1; {totalPrice.toLocaleString()}
            </p>
            {savings > 0 && (
              <p className="mt-1 text-sm font-semibold text-green-600">
                Save &#x20C1; {savings.toLocaleString()}
              </p>
            )}
            <Button
              onClick={handleAddAll}
              disabled={selectedItems.length < 2}
              className={`mt-4 w-full transition-all duration-300 ${
                addedAll
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-brand-gradient hover:opacity-90"
              }`}
            >
              {addedAll ? (
                <span className="flex items-center gap-2">
                  <Check className="h-4 w-4" /> Added All
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" /> Add {selectedItems.length} to Cart
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
