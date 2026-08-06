import { Link } from '@tanstack/react-router'
import {
  LegalLayout,
  LegalList,
  LegalSectionBlock,
  type LegalSection,
} from './legal-layout'

const sections: LegalSection[] = [
  { id: 'acceptance', label: 'Acceptance of terms' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'the-service', label: 'The service' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'plans-credits', label: 'Plans & credits' },
  { id: 'billing-payment', label: 'Billing & payment' },
  { id: 'refunds', label: 'Refund policy' },
  { id: 'acceptable-use', label: 'Acceptable use' },
  { id: 'your-content', label: 'Your content' },
  { id: 'ai-generated-content', label: 'AI-generated content' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'termination', label: 'Termination' },
  { id: 'disclaimers-liability', label: 'Disclaimers & liability' },
  { id: 'governing-law', label: 'Governing law' },
  { id: 'changes', label: 'Changes to these terms' },
  { id: 'contact', label: 'Contact us' },
]

export function TermsOfService() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Terms of Service"
      effectiveDate="August 6, 2026"
      lastUpdated="August 6, 2026"
      sections={sections}
    >
      <LegalSectionBlock id="acceptance" number={1} title="Acceptance of terms">
        <p>
          These Terms of Service ("Terms") govern your access to and use of
          Scetcha, operated by{' '}
          <span className="text-foreground">[Full Legal Name]</span>, a sole
          proprietorship based in Turkey ("Scetcha," "we," "us," or "our"). By
          creating an account or using Scetcha, you agree to be bound by these
          Terms. If you do not agree, do not use Scetcha.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="eligibility" number={2} title="Eligibility">
        <p>
          You must be at least 18 years old to create an account or use Scetcha.
          By using Scetcha, you confirm that you meet this requirement.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="the-service" number={3} title="The service">
        <p>
          Scetcha is a node-based canvas that lets you connect AI models, image
          processing steps, and prompt-based tools into workflows to generate
          images and videos. Some of this processing is performed by third-party
          AI model providers, including fal.ai. Features, available models, and
          pricing may change over time as the platform evolves.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="accounts" number={4} title="Accounts">
        <p>
          You are responsible for maintaining the confidentiality of your
          account credentials and for all activity that occurs under your
          account. Notify us immediately at{' '}
          <a
            href="mailto:support@scetcha.ai"
            className="text-primary hover:underline"
          >
            support@scetcha.ai
          </a>{' '}
          if you suspect unauthorized use of your account.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="plans-credits" number={5} title="Plans & credits">
        <p>
          Scetcha offers Free, Starter, and Pro plans, each including a monthly
          allotment of credits. Credits are consumed based on the AI models and
          processing steps used in a workflow — more advanced pipelines consume
          more credits than simple generations.
        </p>
        <p>
          Paid plans may offer additional credit top-ups and, where noted, a
          free trial period. Unused credits do not roll over between billing
          periods unless explicitly stated at the time of purchase.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="billing-payment"
        number={6}
        title="Billing & payment"
      >
        <p>
          Paid subscriptions are billed on a recurring monthly basis and
          processed through our payment processor, Polar. By subscribing, you
          authorize us to charge your chosen payment method on each billing
          cycle until you cancel.
        </p>
        <p>
          You can cancel your subscription at any time from your account
          settings. Cancellation takes effect at the end of your current billing
          period, and you will retain access to your plan's features until then.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="refunds" number={7} title="Refund policy">
        <p>
          You may request a refund within{' '}
          <span className="text-foreground">30 days</span> of a charge by
          contacting{' '}
          <a
            href="mailto:support@scetcha.ai"
            className="text-primary hover:underline"
          >
            support@scetcha.ai
          </a>
          . We review refund requests on a case-by-case basis. Requests made
          after significant credit usage on a billing cycle may be granted a
          partial refund or declined at our discretion.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="acceptable-use" number={8} title="Acceptable use">
        <p>You agree not to use Scetcha to:</p>
        <LegalList
          items={[
            'Generate content that is illegal, that depicts or sexualizes minors, or that facilitates the abuse or exploitation of any person',
            'Generate content that infringes on the intellectual property, privacy, or publicity rights of others',
            'Create non-consensual intimate imagery or content that impersonates real individuals in misleading or harmful ways',
            'Generate content intended to harass, defame, or incite violence or hatred against any individual or group',
            'Attempt to disrupt, reverse-engineer, or gain unauthorized access to Scetcha or its underlying AI infrastructure',
            'Use the platform to violate any applicable law or regulation',
          ]}
        />
        <p>
          We may suspend or terminate accounts that violate this Acceptable Use
          section without notice, and may report unlawful content, such as
          content involving the sexual exploitation of minors, to the relevant
          authorities.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="your-content" number={9} title="Your content">
        <p>
          You retain ownership of the inputs you upload (such as prompts and
          images) and, subject to the "AI-generated content" section below, the
          outputs generated from your workflows.
        </p>
        <p>
          By uploading content to Scetcha, you grant us a limited license to
          store, process, and transmit that content, including to third-party AI
          providers such as fal.ai, solely for the purpose of operating and
          providing the service to you.
        </p>
        <p>
          You are responsible for the content you upload and generate, and you
          confirm that you have the necessary rights to upload and process it
          through Scetcha.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="ai-generated-content"
        number={10}
        title="AI-generated content"
      >
        <p>
          Outputs are generated by third-party AI models and may be inaccurate,
          unexpected, or occasionally similar to existing works, given the
          nature of generative AI. We do not guarantee the accuracy,
          originality, or fitness for any particular purpose of any generated
          content.
        </p>
        <p>
          You are responsible for reviewing generated outputs before using them,
          including for any commercial purpose, and for ensuring your use
          complies with applicable law and third-party rights.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="intellectual-property"
        number={11}
        title="Intellectual property"
      >
        <p>
          Scetcha, including its platform, canvas, node system, branding, and
          underlying software, is owned by us and protected by applicable
          intellectual property laws. These Terms do not grant you any rights to
          our trademarks, logos, or platform code beyond what is necessary to
          use the service as intended.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="termination" number={12} title="Termination">
        <p>
          You may stop using Scetcha and delete your account at any time. We may
          suspend or terminate your access if you violate these Terms, misuse
          the platform, or if required to do so by law.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="disclaimers-liability"
        number={13}
        title="Disclaimers & limitation of liability"
      >
        <p>
          Scetcha is provided "as is" and "as available," without warranties of
          any kind, whether express or implied. We do not warrant that the
          service will be uninterrupted, error-free, or that AI-generated
          outputs will meet your expectations.
        </p>
        <p>
          To the fullest extent permitted by law, Scetcha and its operator shall
          not be liable for any indirect, incidental, or consequential damages
          arising from your use of the platform, including any loss of data,
          revenue, or generated content.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="governing-law" number={14} title="Governing law">
        <p>
          These Terms are governed by the laws of the Republic of Turkey,
          without regard to conflict-of-law principles. Any disputes arising
          from these Terms or your use of Scetcha will be subject to the
          exclusive jurisdiction of the courts of Turkey.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock
        id="changes"
        number={15}
        title="Changes to these terms"
      >
        <p>
          We may update these Terms from time to time. If we make material
          changes, we will update the "Last updated" date above and, where
          appropriate, notify you directly. Continued use of Scetcha after
          changes take effect constitutes acceptance of the updated Terms.
        </p>
      </LegalSectionBlock>

      <LegalSectionBlock id="contact" number={16} title="Contact us">
        <p>
          If you have questions about these Terms, contact us at{' '}
          <a
            href="mailto:support@scetcha.ai"
            className="text-primary hover:underline"
          >
            support@scetcha.ai
          </a>
          . You can also review our{' '}
          <Link
            to="/legal/privacy-policy"
            className="text-primary hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSectionBlock>
    </LegalLayout>
  )
}
