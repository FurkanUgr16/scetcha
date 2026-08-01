import type { User } from 'better-auth'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Tailwind,
  Font,
} from 'react-email'

type ResetPasswordEmailProp = {
  token: string
  user: User
}

export const ForgotPasswordEmail = ({
  token,
  user,
}: ResetPasswordEmailProp) => {
  const baseUrl = 'http://localhost:3000'
  const userName = user?.name || user?.email?.split('@')[0] || 'there'
  const resetUrl = `${baseUrl}/reset-password?token=${token}`

  return (
    <Html lang="en">
      <Head>
        <Font
          fontFamily="Syne"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: 'https://fonts.gstatic.com/s/syne/v22/8vIJ7w4qM2o38uXAE051eg.woff2',
            format: 'woff2',
          }}
          fontWeight={700}
          fontStyle="normal"
        />
        <Font
          fontFamily="DM Sans"
          fallbackFontFamily="sans-serif"
          webFont={{
            url: 'https://fonts.gstatic.com/s/dmsans/v15/r42Bu2pA8sC305E35zF2yA.woff2',
            format: 'woff2',
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>Reset your Scetcha password</Preview>
      <Tailwind
        config={{
          theme: {
            extend: {
              colors: {
                background: '#fafafa',
                card: '#ffffff',
                border: '#e4e4e7',
                foreground: '#18181b',
                muted: '#71717a',
                primary: '#c2410c',
                'primary-foreground': '#fff7ed',
                'primary-tint': '#fff1e6',
              },
              fontFamily: {
                heading: ['Syne', 'sans-serif'],
                sans: ['DM Sans', 'sans-serif'],
              },
            },
          },
        }}
      >
        <Body className="bg-background my-auto mx-auto font-sans text-foreground">
          <Container className="my-10 mx-auto max-w-[480px] p-4">
            {/* Header / Logo Section */}
            <Section className="mt-4 mb-8 text-center">
              <table align="center" border={0} cellPadding={0} cellSpacing={0}>
                <tr>
                  <td align="center" style={{ verticalAlign: 'middle' }}>
                    <Img
                      src="https://scetcha.com/logo.png"
                      width="28"
                      height="32"
                      alt="Scetcha Logo"
                      className="inline-block"
                    />
                  </td>
                  <td
                    align="center"
                    style={{ verticalAlign: 'middle', paddingLeft: '8px' }}
                  >
                    <Text className="font-heading text-xl font-bold tracking-tight text-foreground m-0">
                      Scetcha
                    </Text>
                  </td>
                </tr>
              </table>
            </Section>

            {/* Main Email Card */}
            <Section className="bg-card border-border rounded-3xl border p-8 shadow-sm">
              <Heading className="font-heading text-[26px] font-bold text-foreground tracking-tight m-0 mb-3">
                Reset your password
              </Heading>

              <Text className="text-muted text-[15px] leading-relaxed m-0 mb-6">
                Hey{' '}
                <span className="text-foreground font-medium">{userName}</span>,
                we received a request to reset your Scetcha password. Click the
                button below to choose a new one.
              </Text>

              {/* Call to Action Button */}
              <Section className="text-center my-8">
                <Button
                  className="bg-primary text-primary-foreground font-sans font-semibold text-[15px] rounded-md px-7 py-3 inline-block text-center no-underline"
                  href={resetUrl}
                >
                  Reset password
                </Button>
              </Section>

              <Hr className="border-border my-6" />

              <Text className="text-muted text-xs leading-relaxed m-0">
                This link will expire in 10 minutes. If you didn&apos;t request
                a password reset, you can safely ignore this email — your
                password won&apos;t be changed.
              </Text>
            </Section>

            {/* Footer */}
            <Section className="mt-8 text-center px-4">
              <Text className="text-muted text-xs m-0 mb-1">
                Scetcha Inc. · Node-based AI image &amp; video canvas
              </Text>
              <Text className="text-muted/70 text-[11px] m-0">
                © {new Date().getFullYear()} Scetcha. All rights reserved.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
