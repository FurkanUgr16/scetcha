import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Link } from '@tanstack/react-router'

export function FAQs() {
  const faqItems = [
    {
      id: 'item-1',
      question: 'What can I build with Scetcha?',
      answer:
        'From simple image generation to advanced multi-step workflows. Combine image creation, background removal, upscaling, prompt enhancement, video generation, and more into a single visual pipeline.',
    },
    {
      id: 'item-2',
      question: 'Which AI models are supported?',
      answer:
        'Scetcha is built around a modular architecture, allowing multiple image and video models to work together in the same workflow. New models are added continuously as the platform evolves.',
    },
    {
      id: 'item-3',
      question: 'How does credit usage work?',
      answer:
        'Credits are consumed based on the models and processing steps used in your workflow. More advanced pipelines require more credits, while simpler generations cost less.',
    },
    {
      id: 'item-4',
      question: 'Can I combine multiple AI models?',
      answer:
        'Yes. Connect different image, video, enhancement, and utility models into a single workflow and let Scetcha handle the execution from start to finish.',
    },
    {
      id: 'item-5',
      question: 'Who is Scetcha built for?',
      answer:
        'Scetcha is designed for content creators, creative agencies, AI artists, and teams who need repeatable, production-ready AI workflows instead of one-off generations.',
    },
    {
      id: 'item-6',
      question: 'Will more nodes and models be added?',
      answer:
        'Absolutely. Scetcha is built to grow with the AI ecosystem. New nodes, integrations, and model providers will be added regularly.',
    },
  ]

  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 md:grid-cols-2 md:gap-6">
          <h2 className="text-foreground max-w-sm text-balance text-4xl font-medium tracking-tight">
            Frequently Asked Questions
          </h2>

          <div>
            <Accordion type="single" className="w-full">
              {faqItems.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="border-dashed"
                >
                  <AccordionTrigger className="cursor-pointer text-base hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-muted-foreground text-base">
                      {item.answer}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <p className="text-muted-foreground mt-6">
              Can't find what you're looking for? Contact our{' '}
              <Link to="/" className="text-primary font-medium hover:underline">
                customer support team
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
