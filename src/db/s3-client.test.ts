import { describe, expect, it } from 'vitest'

import { assetKey, ownedKey } from './s3-client'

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
