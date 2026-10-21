import { Link } from '@tanstack/react-router'
import {
  LegalLayout,
  LegalList,
  LegalSectionBlock,
  type LegalSection,
} from './legal-layout'

const sections: LegalSection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'information-we-collect', label: 'Information we collect' },
  { id: 'ai-processing', label: 'How AI processing works' },
  { id: 'how-we-use-information', label: 'How we use information' },
  { id: 'data-storage-retention', label: 'Storage & retention' },
  { id: 'cookies-analytics', label: 'Cookies & analytics' },
  { id: 'third-party-services', label: 'Third-party services' },
  { id: 'data-security', label: 'Data security' },
  { id: 'your-rights', label: 'Your rights' },
  { id: 'childrens-privacy', label: "Children's privacy" },
  { id: 'international-transfers', label: 'International transfers' },
  { id: 'changes', label: 'Changes to this policy' },
  { id: 'contact', label: 'Contact us' },
]

export function PrivacyPolicy() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Privacy Policy"
      effectiveDate="August 6, 2026"
      lastUpdated="August 6, 2026"
      sections={sections}
    >
      <LegalSectionBlock id="overview" number={1} title="Overview">
        <p>
          Scetcha ("Scetcha," "we," "us," or "our") is a node-based platform
          that lets you build, run, and manage AI workflows for image and video
          creation. Scetcha is operated by{' '}
          <span className="text-foreground">[Full Legal Name]</span>, a sole
          proprietorship based in Turkey.
        </p>
        <p>
          This Privacy Policy explains what information we collect when you use
          Scetcha, how we use it, who we share it with, and the choices you
          have. By using Scetcha, you agree to the collection and use of
          information as described here.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="information-we-collect"
        number={2}
        title="Information we collect"
      >
        <p>
          <span className="text-foreground">Account information.</span> When you
          create an account, we collect your email address and any profile
          details you provide.
        </p>
        <p>
          <span className="text-foreground">Workflow content.</span> The
          prompts, images, and other inputs you provide, the workflows you
          build, and the images and videos generated from them.
        </p>
        <p>
          <span className="text-foreground">Payment information.</span> Billing
          details are collected and processed by our payment processor, Polar.
          Scetcha does not directly store your full card details.
        </p>
        <p>
          <span className="text-foreground">Usage data.</span> Information about
          how you interact with Scetcha, such as workflows run, credits
          consumed, and general log data (IP address, browser type, timestamps)
          for security and reliability purposes.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="ai-processing"
        number={3}
        title="How AI processing works"
      >
        <p>
          Scetcha's canvas connects to third-party AI model providers to
          generate images and videos. When you run a workflow, the relevant
          inputs (prompts, images, and parameters) are sent to our AI
          infrastructure provider,{' '}
          <span className="text-foreground">fal.ai</span>, for processing.
        </p>
        <p>
          fal.ai processes this data on our behalf to generate the outputs you
          request. We do not control the underlying AI models hosted by fal.ai,
          and their processing is governed by fal.ai's own terms and privacy
          practices in addition to this policy.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="how-we-use-information"
        number={4}
        title="How we use information"
      >
        <p>We use the information we collect to:</p>
        <LegalList
          items={[
            'Provide, operate, and maintain the Scetcha platform',
            'Run your workflows and generate the outputs you request',
            'Process payments and manage your subscription and credits',
            'Communicate with you about your account, updates, or support requests',
            'Monitor, secure, and improve the reliability of our service',
            'Detect and prevent fraud, abuse, or violations of our Terms of Service',
          ]}
        />
      </LegalSectionBlock>

      <LegalSectionBlock
        id="data-storage-retention"
        number={5}
        title="Storage & retention"
      >
        <p>
          Your uploaded inputs and generated outputs are stored on fal.ai's
          infrastructure as part of processing your workflows, and are also
          stored in our own database and storage infrastructure, provided by{' '}
          <span className="text-foreground">Supabase</span>, so you can access
          your workflow history and generated content.
        </p>
        <p>
          We retain your account and workflow data for as long as your account
          is active. If you delete your account, we delete your personal data
          and stored content within a reasonable period, typically within 30
          days, except where we are required to retain certain records for
          legal, tax, or accounting purposes.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="cookies-analytics"
        number={6}
        title="Cookies & analytics"
      >
        <p>
          Scetcha uses essential cookies required for authentication and core
          functionality (for example, keeping you signed in).
        </p>
        <p>
          We intend to use <span className="text-foreground">PostHog</span> for
          product analytics to understand how Scetcha is used and to improve the
          product. Once this integration is active, it will collect usage and
          interaction data as described in PostHog's own documentation, and this
          section will be updated accordingly.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="third-party-services"
        number={7}
        title="Third-party services"
      >
        <p>
          We rely on the following third-party service providers to operate
          Scetcha. Each processes data on our behalf and is bound by its own
          privacy and security practices:
        </p>
        <LegalList
          items={[
            <>
              <span className="text-foreground">fal.ai</span> — AI model
              processing and inference for image and video generation.
            </>,
            <>
              <span className="text-foreground">Supabase</span> — database and
              storage infrastructure.
            </>,
            <>
              <span className="text-foreground">Polar</span> — payment
              processing and subscription management.
            </>,
            <>
              <span className="text-foreground">Resend</span> — transactional
              email delivery (e.g. account and billing notifications).
            </>,
            <>
              <span className="text-foreground">Sentry</span> — error
              monitoring, to help us detect and fix issues.
            </>,
            <>
              <span className="text-foreground">PostHog</span> — product
              analytics (planned, see above).
            </>,
          ]}
        />
        <p>We do not sell your personal information to third parties.</p>
      </LegalSectionBlock>

      <LegalSectionBlock id="data-security" number={8} title="Data security">
        <p>
          We use industry-standard technical and organizational measures to
          protect your data, including encryption in transit and access controls
          on our infrastructure. No method of transmission or storage is
          completely secure, and we cannot guarantee absolute security.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="your-rights" number={9} title="Your rights">
        <p>
          If you are located in Turkey, you have rights under the Law on the
          Protection of Personal Data (KVKK, Law No. 6698), including the right
          to learn whether your personal data is processed, request correction
          of inaccurate data, and request deletion of your data.
        </p>
        <p>
          Depending on your location, you may have similar rights under other
          applicable data protection laws, such as the right to access, correct,
          delete, or object to the processing of your personal data. To exercise
          any of these rights, contact us at{' '}
          <a
            href="mailto:support@scetcha.ai"
            className="text-primary hover:underline"
          >
            support@scetcha.ai
          </a>
          .
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="childrens-privacy"
        number={10}
        title="Children's privacy"
      >
        <p>
          Scetcha is not directed at individuals under the age of 18. We do not
          knowingly collect personal information from anyone under 18. If you
          believe a child has provided us with personal data, contact us and we
          will delete it.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="international-transfers"
        number={11}
        title="International transfers"
      >
        <p>
          Some of our service providers, including fal.ai, Supabase, Polar,
          Resend, and Sentry, may process and store data outside of Turkey.
          Where we transfer personal data internationally, we take steps to
          ensure it is protected in a manner consistent with this Privacy Policy
          and applicable law.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="changes"
        number={12}
        title="Changes to this policy"
      >
        <p>
          We may update this Privacy Policy from time to time. If we make
          material changes, we will update the "Last updated" date above and,
          where appropriate, notify you directly.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="contact" number={13} title="Contact us">
        <p>
          If you have questions about this Privacy Policy or how we handle your
          data, contact us at{' '}
          <a
            href="mailto:support@scetcha.ai"
            className="text-primary hover:underline"
          >
            support@scetcha.ai
          </a>
          . You can also review our{' '}
          <Link
            to="/legal/terms-of-service"
            className="text-primary hover:underline"
          >
            Terms of Service
          </Link>
          .
        </p>
      </LegalSectionBlock>
    </LegalLayout>
  )
}
