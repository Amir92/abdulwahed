import { ChevronRight, Home } from "lucide-react"

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  /** Root link for the home icon (e.g. `/en` when using locale-prefixed routes). Defaults to `/`. */
  homeHref?: string
}

export function Breadcrumbs({ items, homeHref = "/" }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
      <a href={homeHref} className="text-muted-foreground transition-colors hover:text-primary">
        <Home className="h-4 w-4" />
        <span className="sr-only">Home</span>
      </a>
      {items.slice(1).map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
          {item.href ? (
            <a
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ) : (
            <span className="font-medium text-foreground truncate max-w-[200px] sm:max-w-none">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}
