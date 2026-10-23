import { describe, expect, it } from 'vitest'

// `download.functions` reaches the session helper, and through it the drizzle
// client, which reads `DATABASE_URL` at import time — so it is set to a well-formed
// url (nothing connects) before the module below is loaded. Same reason
// `#/lib/polar.test.ts` imports dynamically.
process.env.DATABASE_URL =
  'postgresql://user:pass@ep-test.us-east-2.aws.neon.tech/db'

const { assertOutputUrl, filenameOf } = await import('./download.functions')

describe('assertOutputUrl', () => {
  it('takes the url generated content lives on', () => {
    expect(
      assertOutputUrl('https://replicate.delivery/xezq/x/output.png').pathname,
    ).toBe('/xezq/x/output.png')
    expect(
      assertOutputUrl('https://peary.replicate.delivery/a/output.mp4').hostname,
    ).toBe('peary.replicate.delivery')
  })

  it('refuses anything else', () => {
    // The whole of what stops this endpoint from fetching an address the caller
    // chose — including one only the server's own network answers.
    expect(() => assertOutputUrl('http://replicate.delivery/a.png')).toThrow()
    expect(() => assertOutputUrl('https://localhost:3000/a.png')).toThrow()
    expect(() =>
      assertOutputUrl('https://169.254.169.254/latest/meta-data'),
    ).toThrow()
    // A host that only ends with the allowlisted one, rather than sitting under it.
    expect(() =>
      assertOutputUrl('https://replicate.delivery.evil.test/a'),
    ).toThrow()
    expect(() => assertOutputUrl('not a url')).toThrow()
  })
})

describe('filenameOf', () => {
  it('keeps the name the output url carries', () => {
    expect(
      filenameOf(
        new URL('https://replicate.delivery/a/b/output.mp4'),
        'video/mp4',
      ),
    ).toBe('output.mp4')
  })

  it('falls back to the content type when the url names nothing', () => {
    expect(
      filenameOf(new URL('https://replicate.delivery/a/b'), 'image/png'),
    ).toBe('generated.png')
  })

  it('replaces what a filesystem would reject', () => {
    expect(
      filenameOf(
        new URL('https://replicate.delivery/a/b%22c.png'),
        'image/png',
      ),
    ).toBe('b_c.png')
  })
})
