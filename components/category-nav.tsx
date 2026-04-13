'use client'

import { Camera, Wind, Scissors, Lamp, UtensilsCrossed, Gamepad2, Shirt, Coffee, Blender } from 'lucide-react'

const categories = [
  { name: 'Cameras', icon: Camera, href: '#' },
  { name: 'Hand Blender', icon: Blender, href: '#' },
  { name: 'Coffee Machines', icon: Coffee, href: '#' },
  { name: 'Vacuum Cleaners', icon: Wind, href: '#' },
  { name: 'Personal Care', icon: Scissors, href: '#' },
  { name: 'Home Lighting', icon: Lamp, href: '#' },
  { name: 'Garment Care', icon: Shirt, href: '#' },
  { name: 'Air Fryer', icon: UtensilsCrossed, href: '#' },
  { name: 'Kitchen Machine', icon: UtensilsCrossed, href: '#' },
  { name: 'Gaming & Acc', icon: Gamepad2, href: '#' },
]

export function CategoryNav() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6">
        <div className="scrollbar-hide flex gap-6 overflow-x-auto py-3">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <a
                key={cat.name}
                href={cat.href}
                className="flex items-center gap-2 whitespace-nowrap px-2 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {cat.name}
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}
