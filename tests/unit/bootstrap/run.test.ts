import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { run } from '../../../tools/bootstrap-agent-stack.mjs'

const baseArgv = ['node', 'bootstrap-agent-stack.mjs']

describe('bootstrap-agent-stack run() integration', () => {
  let tmpDir: string
  let originalArgv: string[]

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-run-test-'))
    originalArgv = process.argv
  })

  afterEach(() => {
    process.argv = originalArgv
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  function setArgs(extra: string[]) {
    process.argv = [...baseArgv, '--target', tmpDir, ...extra]
  }

  it('throws when target repository does not exist', () => {
    process.argv = [...baseArgv, '--target', path.join(tmpDir, 'nonexistent')]
    expect(() => run()).toThrow('Target repository does not exist')
  })

  it('audit-only mode writes report without creating service files', () => {
    setArgs(['--services', 'claude', '--audit-only'])
    run()
    const reportPath = path.join(tmpDir, 'docs', 'frontend-agent-bootstrap-report.md')
    expect(fs.existsSync(reportPath)).toBe(true)
    // No agent files should be copied in audit-only mode
    const agentsDir = path.join(tmpDir, '.claude', 'agents')
    expect(fs.existsSync(agentsDir)).toBe(false)
  })

  it('normal mode with services=claude copies agent files and writes report', () => {
    setArgs(['--services', 'claude'])
    run()
    const reportPath = path.join(tmpDir, 'docs', 'frontend-agent-bootstrap-report.md')
    expect(fs.existsSync(reportPath)).toBe(true)
    const agentFile = path.join(tmpDir, '.claude', 'agents', 'frontend-standard.md')
    expect(fs.existsSync(agentFile)).toBe(true)
    const mcpFile = path.join(tmpDir, '.mcp.json')
    expect(fs.existsSync(mcpFile)).toBe(true)
  })

  it('second run with same params skips all existing files (idempotent)', () => {
    setArgs(['--services', 'claude'])
    run()
    const agentFile = path.join(tmpDir, '.claude', 'agents', 'frontend-standard.md')
    // Overwrite with sentinel content so any re-copy would be detectable
    fs.writeFileSync(agentFile, '# sentinel')

    run() // second run — force=false, should skip
    expect(fs.readFileSync(agentFile, 'utf8')).toBe('# sentinel')
  })

  it('force run overwrites previously copied files', () => {
    setArgs(['--services', 'claude'])
    run()
    const agentFile = path.join(tmpDir, '.claude', 'agents', 'frontend-standard.md')
    fs.writeFileSync(agentFile, '# overwritten')

    process.argv = [...baseArgv, '--target', tmpDir, '--services', 'claude', '--force']
    run()
    const content = fs.readFileSync(agentFile, 'utf8')
    expect(content).not.toBe('# overwritten')
  })

  it('report is written to custom path when --report is specified', () => {
    setArgs(['--services', 'claude', '--report', 'custom/output.md'])
    run()
    expect(fs.existsSync(path.join(tmpDir, 'custom', 'output.md'))).toBe(true)
  })

  it('performs runtime checks and includes them in the report', () => {
    setArgs(['--services', 'claude'])
    run()
    const report = fs.readFileSync(
      path.join(tmpDir, 'docs', 'frontend-agent-bootstrap-report.md'),
      'utf8',
    )
    expect(report).toContain('`node`: OK')
    expect(report).toContain('`npm`: OK')
  })
})
