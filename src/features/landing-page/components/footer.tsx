import { ScetchaLogo } from '#/components/logo/scetcha-logo'
import { Link, linkOptions } from '@tanstack/react-router'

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
    links: [
      { to: '#features', label: 'Features' },
      { to: '#pricing', label: 'Pricing' },
    ],
  },
  {
    name: 'Social',
    links: [
      { to: 'https://www.instagram.com/scetcha.ai/', label: 'Instagram' },
      // { to: '/', label: 'X' },
    ],
  },
  {
    name: 'Legal',
    links: linkOptions([
      { to: '/legal/privacy-policy', label: 'Privacy Policy' },
      { to: '/legal/terms-of-service', label: 'Terms of Service' },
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
              <ScetchaLogo width={30} height={34} />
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
            &copy; Scetcha 2026 - Present
          </span>
        </div>
      </div>
    </footer>
  )
}
