import { Check } from "lucide-react"

const DEFAULT_COMPATIBILITY = [
  {
    category: "Full-Frame Mirrorless (RF Mount)",
    models: [
      "Canon EOS R3",
      "Canon EOS R5",
      "Canon EOS R5 C",
      "Canon EOS R6 Mark II",
      "Canon EOS R6",
      "Canon EOS R8",
      "Canon EOS R",
      "Canon EOS RP",
    ],
  },
  {
    category: "APS-C Mirrorless (RF Mount)",
    models: [
      "Canon EOS R7",
      "Canon EOS R10",
      "Canon EOS R50",
      "Canon EOS R100",
    ],
  },
  {
    category: "Via Mount Adapter (EF-EOS R)",
    models: [
      "Canon EOS-1D X Mark III",
      "Canon EOS 5D Mark IV",
      "Canon EOS 90D",
    ],
  },
]

export type CompatibilityGroup = {
  category: string
  models: string[]
}

export type CompatibilitySectionProps = {
  groups?: CompatibilityGroup[]
}

export function CompatibilitySection(props: CompatibilitySectionProps = {}) {
  const { groups } = props
  const compatibilityData = groups && groups.length > 0 ? groups : DEFAULT_COMPATIBILITY
  return (
    <div id="compatibility-full">
      <h2 className="text-xl font-bold text-foreground mb-6">Full Compatibility List</h2>

      <div className="space-y-6">
        {compatibilityData.map((group, gi) => (
          <div key={gi}>
            <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
              {group.category}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {group.models.map((model, mi) => (
                <div
                  key={mi}
                  className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                >
                  <Check className="h-4 w-4 flex-shrink-0 text-primary" />
                  <span className="text-foreground truncate">{model}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
