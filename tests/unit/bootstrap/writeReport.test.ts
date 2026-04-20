import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { writeReport } from '../../../tools/bootstrap-agent-stack.mjs'

describe('writeReport', () => {
  let tmpDir: string
  const services = ['claude', 'cursor']
  const reportRel = 'docs/report.md'

  function makeSummary(overrides = {}) {
    return {
      created: [] as string[],
      skipped: [] as string[],
      warnings: [] as string[],
      mcpAdded: [] as string[],
      checks: { node: true, npm: false } as Record<string, boolean>,
      ...overrides,
    }
  }

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-test-'))
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('creates the report file and its parent directory', () => {
    writeReport(tmpDir, reportRel, services, makeSummary())
    expect(fs.existsSync(path.join(tmpDir, reportRel))).toBe(true)
  })

  it('returns the absolute path of the report', () => {
    const result = writeReport(tmpDir, reportRel, services, makeSummary())
    expect(result).toBe(path.join(tmpDir, reportRel))
  })

  it('includes a timestamp line', () => {
    writeReport(tmpDir, reportRel, services, makeSummary())
    const content = fs.readFileSync(path.join(tmpDir, reportRel), 'utf8')
    expect(content).toMatch(/Timestamp:/)
  })

  it('includes the services list', () => {
    writeReport(tmpDir, reportRel, services, makeSummary())
    const content = fs.readFileSync(path.join(tmpDir, reportRel), 'utf8')
    expect(content).toContain('claude, cursor')
  })

  it('lists runtime check results sorted by command name', () => {
    const summary = makeSummary({ checks: { node: true, npm: true, claude: false } })
    writeReport(tmpDir, reportRel, services, summary)
    const content = fs.readFileSync(path.join(tmpDir, reportRel), 'utf8')
    const claudeIdx = content.indexOf('`claude`')
    const nodeIdx = content.indexOf('`node`')
    const npmIdx = content.indexOf('`npm`')
    expect(claudeIdx).toBeLessThan(nodeIdx)
    expect(nodeIdx).toBeLessThan(npmIdx)
  })

  it('includes created and skipped items', () => {
    const summary = makeSummary({
      created: ['/tmp/target/.claude/agents/frontend-standard.md'],
      skipped: ['/tmp/target/.mcp.json'],
    })
    writeReport(tmpDir, reportRel, services, summary)
    const content = fs.readFileSync(path.join(tmpDir, reportRel), 'utf8')
    expect(content).toContain('frontend-standard.md')
    expect(content).toContain('.mcp.json')
  })

  it('includes inventory counts matching actual tmpdir contents', () => {
    const rulesDir = path.join(tmpDir, '.claude', 'rules')
    fs.mkdirSync(rulesDir, { recursive: true })
    fs.writeFileSync(path.join(rulesDir, 'core.md'), '')
    writeReport(tmpDir, reportRel, services, makeSummary())
    const content = fs.readFileSync(path.join(tmpDir, reportRel), 'utf8')
    expect(content).toContain('Count: 1')
  })
})
