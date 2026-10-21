import { describe, expect, it } from 'vitest'

import { uploadUserAsset, assetKey, ownedKey } from './s3-client'

describe('assetKey', () => {
  it('scopes a name to the owner prefix', () => {
    expect(assetKey('user123', 'cat.png')).toBe('users/user123/cat.png')
    expect(assetKey('user123', 'png/cat.png')).toBe('users/user123/png/cat.png')
    expect(assetKey('user123', '/cat.png')).toBe('users/user123/cat.png')
  })

  it('refuses names that would leave the owner prefix', () => {
    expect(() => assetKey('user123', '../user999/cat.png')).toThrow()
    expect(() => assetKey('user123', 'png/../../cat.png')).toThrow()
    expect(() => assetKey('user123', 'a/./b')).toThrow()
    expect(() => assetKey('user123', '   ')).toThrow()
    expect(() => assetKey('../user999', 'cat.png')).toThrow()
  })
})

describe('ownedKey', () => {
  it('passes a key of the owner through untouched', () => {
    expect(ownedKey('user123', 'users/user123/cat.png')).toBe(
      'users/user123/cat.png',
    )
  })

  it('hides keys that belong to someone else', () => {
    // another user, a sibling with a longer id, and the bare prefix itself
    expect(() => ownedKey('user123', 'users/user999/cat.png')).toThrow(
      'Asset not found',
    )
    expect(() => ownedKey('user1', 'users/user11/cat.png')).toThrow(
      'Asset not found',
    )
    expect(() => ownedKey('user123', 'users/user123/')).toThrow(
      'Asset not found',
    )
    expect(() => ownedKey('user123', 'uploads/cat.png')).toThrow(
      'Asset not found',
    )
  })
})

// Both rules throw before `s3.send`, so nothing here needs credentials or a
// bucket — the guard *is* the behaviour under test.
describe('uploadUserAsset', () => {
  it('refuses a file type the bucket does not take', async () => {
    const file = new File(['clip'], 'clip.mp4', { type: 'video/mp4' })

    await expect(uploadUserAsset('user123', file)).rejects.toThrow(
      'Unsupported file type: video/mp4',
    )
  })

  it('refuses an image over the cap', async () => {
    const file = new File(['cat'], 'cat.png', { type: 'image/png' })
    // `size` is a getter on the prototype, so the way to an oversized file is an
    // own property rather than 10 MiB of bytes.
    Object.defineProperty(file, 'size', { value: 11 * 1024 * 1024 })

    await expect(uploadUserAsset('user123', file)).rejects.toThrow(
      'Asset is larger than 10 MiB',
    )
  })
})
