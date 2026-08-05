import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  FileText,
  AlertTriangle,
  Zap,
  CreditCard,
  Ban,
  Sparkles,
  ShieldAlert,
  HelpCircle,
  ChevronRight,
  Scale,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const sections = [
  { id: 'eligibility-account', label: '1. Eligibility & Account' },
  { id: 'credits-subscriptions', label: '2. Credits & Subscriptions' },
  { id: 'acceptable-use', label: '3. Acceptable Use & Abuse Policy' },
  { id: 'ai-generated-content', label: '4. AI Content & Third-Party Models' },
  { id: 'intellectual-property', label: '5. Intellectual Property' },
  { id: 'liability-termination', label: '6. Availability & Liability' },
  { id: 'contact', label: '7. Contact Us' },
] as const

type SectionId = (typeof sections)[number]['id']

export function TermsOfService() {
  const [activeId, setActiveId] = useState<SectionId>('eligibility-account')
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({})

  const scrollToSection = (id: SectionId) => {
    sectionRefs.current[id]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
    setActiveId(id)
  }

  useEffect(() => {
    const elements = sections
      .map((sec) => sectionRefs.current[sec.id])
      .filter((el): el is HTMLDivElement => el != null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        const nextId = visible[0]?.target.id as SectionId | undefined
        if (nextId) setActiveId(nextId)
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.5] },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="border-border/50 border-b pb-12">
          <div className="bg-foreground/5 text-foreground mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
            <Scale className="size-3.5 text-amber-500" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl lg:text-6xl">
            Terms of Service
          </h1>
          <p className="text-muted-foreground mt-4 text-sm md:text-base">
            Last updated:{' '}
            <span className="text-foreground font-medium">August 5, 2026</span>
          </p>
          <p className="text-muted-foreground mt-2 max-w-3xl text-balance text-base">
            These Terms govern your access to and use of Scetcha. By accessing
            or using our visual workflow platform, you agree to be bound by
            these Terms.
          </p>
        </div>

        {/* Main Content Layout */}
        <div className="mt-12 grid gap-12 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Navigation */}
          <aside className="sticky top-28 hidden h-fit lg:block">
            <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
              Sections
            </div>
            <nav className="mt-4 flex flex-col space-y-1">
              {sections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  className={`text-left text-sm transition-colors py-1.5 px-3 rounded-lg ${
                    activeId === sec.id
                      ? 'bg-foreground/10 text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content Sections */}
          <div className="flex flex-col gap-16">
            {/* Section 1 */}
            <section
              id="eligibility-account"
              ref={(el) => {
                sectionRefs.current['eligibility-account'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                1. Eligibility & Your Account
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                You must be at least 18 years old to use Scetcha. You are
                responsible for maintaining the security of your account
                credentials, ensuring accurate details, and all activity
                occurring under your account.
              </p>
            </section>

            {/* Section 2 */}
            <section
              id="credits-subscriptions"
              ref={(el) => {
                sectionRefs.current['credits-subscriptions'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                2. Credits System & Subscriptions
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Scetcha operates on a credit-based visual node execution system.
              </p>

              {/* Special Feature Callout */}
              <div className="border-amber-500/20 bg-amber-500/5 mt-4 rounded-2xl border p-5 text-sm">
                <div className="flex items-center gap-2 font-medium text-amber-500">
                  <Zap className="size-4" />
                  <span>Credit Usage & Model Variance</span>
                </div>
                <ul className="text-muted-foreground mt-2 space-y-1.5 list-disc pl-4">
                  <li>
                    AI generations consume credits depending on the complexity
                    of the workflow and the specific third-party AI models
                    selected (e.g., upscaling, Flux, video generation).
                  </li>
                  <li>
                    Credits are generally non-refundable unless required by
                    applicable law.
                  </li>
                  <li>
                    If a workflow fails due to third-party provider downtime,
                    credits may be refunded at Scetcha&apos;s sole discretion.
                  </li>
                </ul>
              </div>

              <div className="mt-4 space-y-2 text-muted-foreground leading-relaxed text-sm">
                <p>
                  <strong className="text-foreground">Subscriptions:</strong>{' '}
                  Paid subscriptions auto-renew automatically unless cancelled
                  prior to the billing date via Polar dashboard. Cancellation
                  stops future renewals but does not refund past billing
                  periods.
                </p>
              </div>
            </section>

            {/* Section 3 */}
            <section
              id="acceptable-use"
              ref={(el) => {
                sectionRefs.current['acceptable-use'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                3. Acceptable Use & Anti-Abuse
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                You agree not to misuse Scetcha or assist others in doing so.
              </p>

              <div className="border-red-500/20 bg-red-500/5 mt-4 rounded-2xl border p-5">
                <div className="flex items-center gap-2 font-medium text-red-400">
                  <Ban className="size-4" />
                  <span>Strictly Prohibited Activities</span>
                </div>
                <ul className="text-muted-foreground mt-3 space-y-2 text-sm list-disc pl-4">
                  <li>
                    Generating unlawful, defamatory, infringing, CSAM, or
                    abusive content.
                  </li>
                  <li>
                    Abuse of platform resources (botting, unauthorized API
                    scraping, reverse engineering, or exploiting billing
                    loopholes).
                  </li>
                  <li>
                    Distributing malware or attempting unauthorized access to
                    Scetcha networks.
                  </li>
                  <li>
                    Uploading input content (images/videos/prompts) for which
                    you do not possess legal rights or licenses.
                  </li>
                </ul>
                <p className="text-xs text-red-400/80 mt-3 font-medium">
                  Violations will result in immediate account suspension without
                  refund.
                </p>
              </div>
            </section>

            {/* Section 4 */}
            <section
              id="ai-generated-content"
              ref={(el) => {
                sectionRefs.current['ai-generated-content'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                4. AI Content & Third-Party Models
              </h2>

              <div className="border-border/50 bg-foreground/2 mt-4 rounded-2xl border p-5 space-y-3">
                <div className="flex items-center gap-2 font-medium">
                  <Sparkles className="size-4 text-indigo-400" />
                  <span>AI Disclaimer & Provider Terms</span>
                </div>
                <ul className="text-muted-foreground text-sm space-y-2 list-disc pl-4">
                  <li>
                    <strong>Third-Party Model Providers:</strong> AI outputs are
                    generated by external AI providers (such as Fal AI and
                    connected model endpoints).
                  </li>
                  <li>
                    <strong>&quot;As Is&quot; Disclaimer:</strong> AI-generated
                    outputs are provided on an &quot;AS IS&quot; basis without
                    warranties. Outputs may occasionally produce unexpected,
                    inaccurate, or duplicate results.
                  </li>
                  <li>
                    <strong>Feature Changes:</strong> Scetcha reserves the right
                    to introduce, modify, update, or discontinue specific AI
                    models or node tools at any time.
                  </li>
                </ul>
              </div>
            </section>

            {/* Section 5 */}
            <section
              id="intellectual-property"
              ref={(el) => {
                sectionRefs.current['intellectual-property'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                5. Intellectual Property
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Scetcha retains all ownership of the platform software, canvas
                architecture, brand assets, and related intellectual property.
                You retain ownership of content you upload or construct, subject
                to the limited rights necessary for us to render and operate the
                Service.
              </p>
            </section>

            {/* Section 6 */}
            <section
              id="liability-termination"
              ref={(el) => {
                sectionRefs.current['liability-termination'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                6. Availability & Limitation of Liability
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                While we strive for high uptime, maintenance or third-party
                provider outages may temporarily affect availability. To the
                maximum extent permitted by law, Scetcha shall not be liable for
                indirect, incidental, or consequential damages resulting from
                platform use.
              </p>
            </section>

            {/* Section 7 - Contact */}
            <section
              id="contact"
              ref={(el) => {
                sectionRefs.current['contact'] = el
              }}
              className="border-border/50 scroll-mt-28 rounded-3xl border bg-gradient-to-b from-foreground/5 to-transparent p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="size-5 text-indigo-400" />
                <h2 className="text-xl font-semibold">
                  Questions about Terms?
                </h2>
              </div>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                If you have questions regarding these Terms or need support with
                your account, please reach out to our team.
              </p>
              <div className="mt-6">
                <Button asChild variant="secondary" size="sm">
                  <a href="mailto:support@scetcha.com">
                    support@scetcha.com
                    <ChevronRight className="ml-1 size-3.5" />
                  </a>
                </Button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
