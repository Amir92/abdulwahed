"use client"

import { useState } from "react"
import { ChevronDown, ThumbsUp, MessageSquare, Search } from "lucide-react"
import { Button } from "@/components/ui/button"

const DEFAULT_QUESTIONS = [
  {
    id: 1,
    question: "Does this lens work with Canon EOS R7 in crop mode?",
    answer:
      "Yes, the RF 24-70mm works perfectly on the EOS R7. In APS-C crop mode, the effective focal length becomes approximately 38-112mm, making it an excellent all-purpose zoom for crop-sensor bodies.",
    answeredBy: "Abdulwahed Support Team",
    date: "Jan 20, 2026",
    helpful: 32,
    isOfficial: true,
  },
  {
    id: 2,
    question: "How does the image stabilization compare to the RF 24-105mm?",
    answer:
      "The RF 24-70mm F2.8L offers 5 stops of optical IS on its own, and up to 8 stops when combined with an IBIS-equipped body like the R5 or R6. The RF 24-105mm has similar IS performance but the f/2.8 aperture of this lens gives you an extra advantage in low light.",
    answeredBy: "Omar R. (Verified Buyer)",
    date: "Dec 15, 2025",
    helpful: 18,
    isOfficial: false,
  },
  {
    id: 3,
    question: "Is the lens weather-sealed enough for desert conditions?",
    answer:
      "Absolutely. This L-series lens has comprehensive dust and moisture sealing. I have used mine extensively in the Saudi desert for landscape photography without any issues. The fluorine coating on the front element also makes it very easy to clean sand and dust off.",
    answeredBy: "Ahmed K. (Verified Buyer)",
    date: "Nov 28, 2025",
    helpful: 25,
    isOfficial: false,
  },
  {
    id: 4,
    question: "Does the 3-year warranty cover accidental damage?",
    answer:
      "The 3-year warranty covers manufacturing defects and normal wear. Accidental damage is not covered under the standard warranty, but we offer an extended protection plan that includes accidental damage coverage. Please contact our support team for details.",
    answeredBy: "Abdulwahed Support Team",
    date: "Jan 5, 2026",
    helpful: 14,
    isOfficial: true,
  },
  {
    id: 5,
    question: "What filter size does this lens use?",
    answer:
      "The Canon RF 24-70mm F2.8L uses 82mm filters. We recommend the Canon 82mm Protect Filter or B+W XS-Pro for protection without affecting image quality.",
    answeredBy: "Abdulwahed Support Team",
    date: "Dec 22, 2025",
    helpful: 9,
    isOfficial: true,
  },
]

export type QAItem = {
  id: number
  question: string
  answer: string
  answeredBy: string
  date: string
  helpful: number
  isOfficial: boolean
}

export type QASectionProps = {
  /**
   * When `undefined`, built-in demo Q&A is shown.
   * When an array (possibly empty), that list is used as-is (PDP test API / v2 PDP).
   */
  items?: QAItem[]
  title?: string
  subtitle?: string
}

export function QASection(props: QASectionProps = {}) {
  const { items: itemsProp, title, subtitle } = props
  const useDefaultQuestions = itemsProp === undefined
  const questions = useDefaultQuestions ? DEFAULT_QUESTIONS : itemsProp
  const heading = title ?? "Questions & Answers"
  const sub = subtitle ?? "Have a question? Search below or ask our team."

  const [expandedIds, setExpandedIds] = useState<number[]>(() =>
    questions.length > 0 ? [questions[0].id] : []
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [showAll, setShowAll] = useState(false)

  const toggleQuestion = (id: number) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const filtered = questions.filter(
    (q) =>
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const displayed = showAll ? filtered : filtered.slice(0, 3)

  return (
    <section id="qa" className="mt-12">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {heading}
            <span className="ml-2 text-sm font-normal text-muted-foreground">({questions.length})</span>
          </h2>
          <p className="text-sm text-muted-foreground">{sub}</p>
        </div>
        <Button variant="outline" className="gap-2 rounded-lg">
          <MessageSquare className="h-4 w-4" /> Ask a Question
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No Q&A items in the product payload.</p>
        ) : (
          displayed.map((q) => (
            <div
              key={q.id}
              className="overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:border-primary/20"
            >
              <button
                onClick={() => toggleQuestion(q.id)}
                className="flex w-full items-start gap-3 p-4 text-left"
              >
                <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  Q
                </span>
                <p className="flex-1 text-sm font-medium text-foreground">{q.question}</p>
                <ChevronDown
                  className={`h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200 ${
                    expandedIds.includes(q.id) ? "rotate-180" : ""
                  }`}
                />
              </button>

              {expandedIds.includes(q.id) && (
                <div className="border-t border-border bg-secondary/20 px-4 py-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                      A
                    </span>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed text-muted-foreground">{q.answer}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="text-xs text-muted-foreground">
                          By{" "}
                          <span
                            className={`font-medium ${q.isOfficial ? "text-primary" : "text-foreground"}`}
                          >
                            {q.answeredBy}
                          </span>
                          {q.isOfficial && (
                            <span className="ml-1.5 inline-flex items-center rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                              Official
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-muted-foreground">{q.date}</span>
                        <button className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary">
                          <ThumbsUp className="h-3 w-3" /> Helpful ({q.helpful})
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {filtered.length > 3 && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={() => setShowAll(!showAll)} className="gap-1 rounded-lg">
            {showAll ? "Show Less" : `View All ${filtered.length} Questions`}
            <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} />
          </Button>
        </div>
      )}
    </section>
  )
}
