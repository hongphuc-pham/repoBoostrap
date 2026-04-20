import { describe, it, expect } from 'vitest'
import { exists } from '../../../tools/bootstrap-agent-stack.mjs'

describe('exists', () => {
  it('returns true for node (always on PATH in test env)', () => {
    expect(exists('node')).toBe(true)
  })

  it('returns true for npm (always on PATH in test env)', () => {
    expect(exists('npm')).toBe(true)
  })

  it('returns false for a command that does not exist', () => {
    expect(exists('definitely-does-not-exist-xyz-abc-123')).toBe(false)
  })

  it('returns false when PATH is empty', () => {
    const originalPath = process.env.PATH
    process.env.PATH = ''
    try {
      expect(exists('node')).toBe(false)
    } finally {
      process.env.PATH = originalPath
    }
  })
})
