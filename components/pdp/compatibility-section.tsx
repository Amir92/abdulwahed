"use client"

import { useState } from "react"
import { Check, ChevronDown, ChevronUp } from "lucide-react"

const compatibilityData = [
  {
    category: "Full-Frame Mirrorless (RF Mount)",
    models: [
      { name: "Canon EOS R3", status: "Full", note: "Flagship - Full AF support, 8-stop IS" },
      { name: "Canon EOS R5", status: "Full", note: "8K video, 8-stop combined IS" },
      { name: "Canon EOS R5 C", status: "Full", note: "Cinema model, full AF + IS" },
      { name: "Canon EOS R6 Mark II", status: "Full", note: "6K video, 8-stop combined IS" },
      { name: "Canon EOS R6", status: "Full", note: "4K 60p, 8-stop combined IS" },
      { name: "Canon EOS R8", status: "Full", note: "Lightweight body, full AF support" },
      { name: "Canon EOS R", status: "Full", note: "1st gen RF, 5-stop lens IS" },
      { name: "Canon EOS RP", status: "Full", note: "Entry full-frame, 5-stop lens IS" },
    ],
  },
  {
    category: "APS-C Mirrorless (RF Mount)",
    models: [
      { name: "Canon EOS R7", status: "Full", note: "1.6x crop, 7-stop combined IS" },
      { name: "Canon EOS R10", status: "Full", note: "1.6x crop, effective 38-112mm" },
      { name: "Canon EOS R50", status: "Full", note: "Entry APS-C, effective 38-112mm" },
      { name: "Canon EOS R100", status: "Partial", note: "No IBIS, lens IS only (5-stop)" },
    ],
  },
  {
    category: "Via Mount Adapter (EF-EOS R)",
    models: [
      { name: "Canon EOS-1D X Mark III", status: "Adapter", note: "With EF-EOS R adapter, full AF" },
      { name: "Canon EOS 5D Mark IV", status: "Adapter", note: "With EF-EOS R adapter" },
      { name: "Canon EOS 90D", status: "Adapter", note: "With EF-EOS R adapter, 1.6x crop" },
    ],
  },
]

export function CompatibilitySection() {
  const [expanded, setExpanded] = useState(true)

  return (
    <div id="compatibility-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground">Full Compatibility List</h2>
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {expanded ? "Collapse" : "Expand"}
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="space-y-6">
          {compatibilityData.map((group, gi) => (
            <div key={gi}>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                {group.category}
              </h3>
              <div className="overflow-hidden rounded-lg border border-border">
                {group.models.map((model, mi) => (
                  <div
                    key={mi}
                    className={`flex items-center gap-3 px-4 py-3 text-sm ${
                      mi % 2 === 0 ? "bg-secondary/40" : "bg-card"
                    }`}
                  >
                    <Check className={`h-4 w-4 flex-shrink-0 ${
                      model.status === "Full" ? "text-green-600" : model.status === "Partial" ? "text-amber-500" : "text-blue-500"
                    }`} />
                    <span className="font-medium text-foreground min-w-[180px]">{model.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      model.status === "Full"
                        ? "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400"
                        : model.status === "Partial"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400"
                    }`}>
                      {model.status}
                    </span>
                    <span className="text-muted-foreground">{model.note}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <p className="text-xs text-muted-foreground">
            This lens uses the Canon RF mount. It is natively compatible with all Canon RF-mount cameras. EF/EF-S mount cameras require the Canon EF-EOS R mount adapter (sold separately).
          </p>
        </div>
      )}
    </div>
  )
}
