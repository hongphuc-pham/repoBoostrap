import { describe, it, expect } from 'vitest'
import { parseServices } from '../../../tools/bootstrap-agent-stack.mjs'

describe('parseServices', () => {
  it('returns all three services for the full string', () => {
    const result = parseServices('claude,cursor,vscode')
    expect(result).toEqual(['claude', 'cursor', 'vscode'])
  })

  it('trims whitespace around service names', () => {
    const result = parseServices('claude , cursor , vscode')
    expect(result).toEqual(['claude', 'cursor', 'vscode'])
  })

  it('accepts a single valid service', () => {
    const result = parseServices('claude')
    expect(result).toEqual(['claude'])
  })

  it('accepts any subset of valid services', () => {
    const result = parseServices('cursor,vscode')
    expect(result).toEqual(['cursor', 'vscode'])
  })

  it('throws for an unknown service name', () => {
    expect(() => parseServices('claude,unknown-tool')).toThrow('Unsupported services: unknown-tool')
  })

  it('throws when the string is empty', () => {
    expect(() => parseServices('')).toThrow('At least one service is required.')
  })

  it('is case-insensitive (normalises to lowercase)', () => {
    const result = parseServices('CLAUDE,CURSOR')
    expect(result).toEqual(['claude', 'cursor'])
  })
})
