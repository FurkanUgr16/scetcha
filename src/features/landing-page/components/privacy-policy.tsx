import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ShieldCheck,
  Lock,
  Database,
  Cookie,
  UserCheck,
  Mail,
  ChevronRight,
  Server,
  Cpu,
  CreditCard,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const sections = [
  { id: 'information-collect', label: '1. Information We Collect' },
  { id: 'ai-content', label: '2. AI Content & Processing' },
  { id: 'payment-info', label: '3. Payment Information' },
  { id: 'third-party', label: '4. Third-Party Services' },
  { id: 'cookies-data', label: '5. Cookies & Data Retention' },
  { id: 'security-rights', label: '6. Security & Your Rights' },
  { id: 'contact', label: '7. Contact Us' },
] as const

type SectionId = (typeof sections)[number]['id']

const thirdPartyServices = [
  { name: 'Polar', role: 'Payments & Subscriptions', icon: CreditCard },
  { name: 'Supabase', role: 'Authentication & Database', icon: Database },
  { name: 'Fal AI', role: 'AI Generation & Inference', icon: Cpu },
  { name: 'Resend', role: 'Transactional Emails', icon: Mail },
  { name: 'Sentry', role: 'Error Monitoring & Performance', icon: Server },
]

export function PrivacyPolicy() {
  const [activeId, setActiveId] = useState<SectionId>('information-collect')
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
            <ShieldCheck className="size-3.5 text-emerald-500" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl lg:text-6xl">
            Privacy Policy
          </h1>
          <p className="text-muted-foreground mt-4 text-sm md:text-base">
            Last updated:{' '}
            <span className="text-foreground font-medium">August 5, 2026</span>
          </p>
          <p className="text-muted-foreground mt-2 max-w-3xl text-balance text-base">
            Welcome to Scetcha (&quot;Scetcha&quot;, &quot;we&quot;,
            &quot;our&quot;, or &quot;us&quot;). This Privacy Policy explains
            how we collect, use, and protect your information when you use our
            visual AI workflow engine.
          </p>
        </div>

        {/* Main Content Layout */}
        <div className="mt-12 grid gap-12 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Navigation */}
          <aside className="sticky top-28 hidden h-fit lg:block">
            <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
              On this page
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
              id="information-collect"
              ref={(el) => {
                sectionRefs.current['information-collect'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                1. Information We Collect
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                We collect information necessary to provide, optimize, and
                secure our multi-model AI workflow services.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="border-border/50 bg-foreground/2 rounded-2xl border p-5">
                  <div className="flex items-center gap-2 font-medium">
                    <UserCheck className="size-4 text-indigo-400" />
                    <span>Account Information</span>
                  </div>
                  <ul className="text-muted-foreground mt-3 space-y-1.5 text-sm list-disc pl-4">
                    <li>Name & email address</li>
                    <li>Authentication provider details</li>
                    <li>Profile image (if provided)</li>
                  </ul>
                </div>

                <div className="border-border/50 bg-foreground/2 rounded-2xl border p-5">
                  <div className="flex items-center gap-2 font-medium">
                    <Database className="size-4 text-emerald-400" />
                    <span>Usage Information</span>
                  </div>
                  <ul className="text-muted-foreground mt-3 space-y-1.5 text-sm list-disc pl-4">
                    <li>Canvas workflows & node configurations</li>
                    <li>AI generation logs & credits consumed</li>
                    <li>Subscription status & device details</li>
                    <li>IP address, error logs & analytics</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section
              id="ai-content"
              ref={(el) => {
                sectionRefs.current['ai-content'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                2. AI Content & Processing
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                When you submit prompts, reference images, audio, or video files
                to Scetcha:
              </p>
              <ul className="text-muted-foreground mt-3 space-y-2 leading-relaxed list-disc pl-5">
                <li>
                  We process this content strictly to execute your visual
                  workflow steps.
                </li>
                <li>
                  Your content may be securely transmitted to specialized
                  third-party AI model providers to fulfill inference requests.
                </li>
                <li>
                  <strong className="text-foreground">
                    We do not claim ownership
                  </strong>{' '}
                  of your input prompts, uploaded media, or generated outputs.
                </li>
              </ul>
            </section>

            {/* Section 3 */}
            <section
              id="payment-info"
              ref={(el) => {
                sectionRefs.current['payment-info'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                3. Payment Information
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                All payment processing, billing, credit purchases, and
                subscription management are securely handled by{' '}
                <strong>Polar</strong>. Scetcha never stores or directly
                accesses your credit card details or sensitive payment tokens on
                our own servers.
              </p>
            </section>

            {/* Section 4 */}
            <section
              id="third-party"
              ref={(el) => {
                sectionRefs.current['third-party'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                4. Third-Party Services
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                Scetcha integrates with trusted infrastructure and AI providers.
                These services only receive data necessary to execute their
                respective functions:
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {thirdPartyServices.map((svc) => {
                  const Icon = svc.icon
                  return (
                    <div
                      key={svc.name}
                      className="border-border/50 bg-foreground/2 flex items-start gap-3 rounded-xl border p-4"
                    >
                      <div className="bg-foreground/10 flex size-9 shrink-0 items-center justify-center rounded-lg">
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{svc.name}</div>
                        <div className="text-muted-foreground text-xs">
                          {svc.role}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Section 5 */}
            <section
              id="cookies-data"
              ref={(el) => {
                sectionRefs.current['cookies-data'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                5. Cookies & Data Retention
              </h2>
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <Cookie className="size-5 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-medium">Cookies</h3>
                    <p className="text-muted-foreground text-sm mt-1">
                      We use functional session cookies and local storage to
                      keep you authenticated, retain your node editor workspace
                      preferences, and measure performance diagnostics.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Lock className="size-5 text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-medium">Data Retention</h3>
                    <p className="text-muted-foreground text-sm mt-1">
                      We retain personal and workflow data for as long as your
                      account remains active. You can delete your account or
                      specific canvas workflows at any time via settings.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 6 */}
            <section
              id="security-rights"
              ref={(el) => {
                sectionRefs.current['security-rights'] = el
              }}
              className="scroll-mt-28"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                6. Security, Rights & Children Privacy
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed">
                We apply industry-standard encryption in transit (HTTPS/TLS) and
                at rest. However, no internet-connected platform can guarantee
                100% absolute security.
              </p>
              <div className="border-border/50 bg-foreground/2 mt-4 rounded-2xl border p-5 space-y-3">
                <h3 className="font-medium text-sm">Your Data Rights:</h3>
                <ul className="text-muted-foreground text-sm space-y-1 list-disc pl-4">
                  <li>Request access to or export of your account data.</li>
                  <li>
                    Correct inaccurate information or request full data
                    deletion.
                  </li>
                  <li>Object to non-essential processing activities.</li>
                </ul>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                Scetcha is strictly not intended for children under 13 years of
                age.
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
                <Mail className="size-5 text-indigo-400" />
                <h2 className="text-xl font-semibold">
                  Contact & Privacy Inquiries
                </h2>
              </div>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                If you have any questions regarding this Privacy Policy or your
                personal data, feel free to reach out to our privacy officer.
              </p>
              <div className="mt-6">
                <Button asChild variant="secondary" size="sm">
                  <a href="mailto:privacy@scetcha.com">
                    privacy@scetcha.com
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
