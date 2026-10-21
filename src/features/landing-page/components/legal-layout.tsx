import type { ReactNode } from 'react'

export type LegalSection = {
  id: string
  label: string
}

type LegalLayoutProps = {
  eyebrow: string
  title: string
  effectiveDate: string
  lastUpdated: string
  sections: LegalSection[]
  children: ReactNode
}

export function LegalLayout({
  eyebrow,
  title,
  effectiveDate,
  lastUpdated,
  sections,
  children,
}: LegalLayoutProps) {
  return (
    <main className="overflow-hidden">
      <section className="pb-16 pt-24 md:pb-24 md:pt-36">
        <div className="mx-auto max-w-7xl px-6">
          {/* Header */}
          <div className="max-w-3xl">
            <span className="text-muted-foreground text-sm font-medium">
              {eyebrow}
            </span>
            <h1 className="mt-3 text-balance text-4xl font-medium tracking-tight md:text-5xl">
              {title}
            </h1>
            <div className="text-muted-foreground mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <span>Effective date: {effectiveDate}</span>
              <span>Last updated: {lastUpdated}</span>
            </div>
          </div>

          {/* Mobile TOC — horizontal pill scroller, sidebar takes over on lg */}
          <div className="border-border mt-10 -mx-6 border-y px-6 py-3 lg:hidden">
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 shrink-0 rounded-full border px-3 py-1.5 text-sm duration-150"
                >
                  {section.label}
                </a>
              ))}
            </div>
          </div>

          {/* Content grid */}
          <div className="mt-10 grid gap-12 lg:mt-16 lg:grid-cols-[240px_1fr] lg:gap-16">
            <nav className="sticky top-24 hidden h-fit lg:block">
              <div className="text-muted-foreground text-sm">On this page</div>
              <ul className="mt-4 space-y-1">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="text-muted-foreground hover:text-foreground block py-1.5 text-sm duration-150"
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="min-w-0 max-w-3xl space-y-16">{children}</div>
          </div>
        </div>
      </section>
    </main>
  )
}

type LegalSectionBlockProps = {
  id: string
  number: number
  title: string
  children: ReactNode
}

export function LegalSectionBlock({
  id,
  number,
  title,
  children,
}: LegalSectionBlockProps) {
  return (
    <section id={id} className="scroll-mt-32">
      <h2 className="text-foreground text-2xl font-medium tracking-tight">
        <span className="text-muted-foreground mr-2 tabular-nums">
          {String(number).padStart(2, '0')}
        </span>
        {title}
      </h2>
      <div className="text-muted-foreground mt-4 space-y-4 leading-relaxed">
        {children}
      </div>
    </section>
  )
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-outside list-disc space-y-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}
