import { Link, linkOptions } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { link } from 'node:fs/promises'

type FooterLinks = {
  name: string
  links: Array<{
    to: string
    label: string
  }>
}

const footerLinks: FooterLinks[] = [
  {
    name: 'Product',
    links: linkOptions([
      { to: '/', label: 'Features' },
      { to: '/', label: 'Solutions' },
      { to: '/', label: 'Agents' },
      { to: '/', label: 'Pricing' },
    ]),
  },
  {
    name: 'Company',
    links: linkOptions([
      { to: '/', label: 'About' },
      { to: '/', label: 'Blog' },
      { to: '/', label: 'Contact' },
      { to: '/', label: 'LinkedIn' },
      { to: '/', label: 'X' },
    ]),
  },
  {
    name: 'Legal',
    links: linkOptions([
      { to: '/', label: 'Licence' },
      { to: '/', label: 'Privacy Policy' },
      { to: '/', label: 'Terms of Service' },
    ]),
  },
]

export function Footer() {
  return (
    <footer>
      <div className="mx-auto max-w-7xl space-y-16 px-6 pb-6 pt-32">
        <div className="grid grid-cols-2 gap-x-3 gap-y-12 sm:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-full lg:col-span-3">
            <Link
              className="flex items-center space-x-2"
              to="/"
              aria-label="go home"
            >
              <img src="/logo.png" alt="logo" width={30} height={34} />
              <h1 className="text-2xl font-semibold">Scetcha</h1>
            </Link>
          </div>

          {footerLinks.map((linksGroup, index) => (
            <div key={index}>
              <span className="text-foreground text-sm">{linksGroup.name}</span>
              <ul className="mt-4 list-inside space-y-4">
                {linksGroup.links.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      className="hover:text-primary text-muted-foreground text-sm duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-24 grid gap-x-3 gap-y-6 border-t pt-6 sm:grid-cols-2">
          <span className="text-muted-foreground block text-sm">
            &copy; Tailark 2025 - Present
          </span>
        </div>
      </div>
    </footer>
  )
}
