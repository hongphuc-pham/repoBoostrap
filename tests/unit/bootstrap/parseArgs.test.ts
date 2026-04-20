import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { parseArgs } from '../../../tools/bootstrap-agent-stack.mjs'

const baseArgv = ['node', 'bootstrap-agent-stack.mjs']

describe('parseArgs', () => {
  let originalArgv: string[]

  beforeEach(() => {
    originalArgv = process.argv
  })

  afterEach(() => {
    process.argv = originalArgv
  })

  it('throws when --target is missing', () => {
    process.argv = [...baseArgv]
    expect(() => parseArgs()).toThrow('Missing --target <path>')
  })

  it('parses --target', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo']
    const opts = parseArgs()
    expect(opts.target).toBe('/tmp/myrepo')
  })

  it('defaults services to claude,cursor,vscode', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo']
    const opts = parseArgs()
    expect(opts.services).toBe('claude,cursor,vscode')
  })

  it('parses --services override', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo', '--services', 'claude']
    const opts = parseArgs()
    expect(opts.services).toBe('claude')
  })

  it('defaults force to false', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo']
    const opts = parseArgs()
    expect(opts.force).toBe(false)
  })

  it('sets force to true with --force flag', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo', '--force']
    const opts = parseArgs()
    expect(opts.force).toBe(true)
  })

  it('sets auditOnly with --audit-only', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo', '--audit-only']
    const opts = parseArgs()
    expect(opts.auditOnly).toBe(true)
  })

  it('sets syncUiUxProMax with --sync-ui-ux-pro-max', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo', '--sync-ui-ux-pro-max']
    const opts = parseArgs()
    expect(opts.syncUiUxProMax).toBe(true)
  })

  it('parses --report override', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo', '--report', 'custom/report.md']
    const opts = parseArgs()
    expect(opts.report).toBe('custom/report.md')
  })

  it('defaults report to docs/frontend-agent-bootstrap-report.md', () => {
    process.argv = [...baseArgv, '--target', '/tmp/myrepo']
    const opts = parseArgs()
    expect(opts.report).toBe('docs/frontend-agent-bootstrap-report.md')
  })
})
