import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { mergeMcp } from '../../../tools/bootstrap-agent-stack.mjs'

const REQUIRED_SERVERS = ['context7', 'angular-cli', 'chrome-devtools']

describe('mergeMcp', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-test-'))
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('creates .mcp.json from template when it does not exist', () => {
    const summary = { created: [] as string[], skipped: [] as string[], mcpAdded: [] as string[] }
    mergeMcp(tmpDir, false, summary)
    const mcpPath = path.join(tmpDir, '.mcp.json')
    expect(fs.existsSync(mcpPath)).toBe(true)
    const content = JSON.parse(fs.readFileSync(mcpPath, 'utf8'))
    expect(content.mcpServers).toBeDefined()
    for (const server of REQUIRED_SERVERS) {
      expect(content.mcpServers[server]).toBeDefined()
    }
    expect(summary.created).toContain(mcpPath)
    expect(summary.mcpAdded).toEqual(expect.arrayContaining(REQUIRED_SERVERS))
  })

  it('adds missing servers to existing .mcp.json', () => {
    const mcpPath = path.join(tmpDir, '.mcp.json')
    fs.writeFileSync(mcpPath, JSON.stringify({ mcpServers: {} }, null, 2) + '\n', 'utf8')
    const summary = { created: [] as string[], skipped: [] as string[], mcpAdded: [] as string[] }
    mergeMcp(tmpDir, false, summary)
    const content = JSON.parse(fs.readFileSync(mcpPath, 'utf8'))
    for (const server of REQUIRED_SERVERS) {
      expect(content.mcpServers[server]).toBeDefined()
    }
    expect(summary.mcpAdded).toEqual(expect.arrayContaining(REQUIRED_SERVERS))
    expect(summary.created).toContain(mcpPath)
  })

  it('skips when all required servers already present', () => {
    const mcpPath = path.join(tmpDir, '.mcp.json')
    const existing = {
      mcpServers: {
        context7: { type: 'stdio', command: 'npx', args: ['-y', '@upstash/context7-mcp'] },
        'angular-cli': { type: 'stdio', command: 'npx', args: ['-y', '@angular/cli', 'mcp'] },
        'chrome-devtools': { type: 'stdio', command: 'npx', args: ['-y', 'chrome-devtools-mcp@latest'] },
      },
    }
    fs.writeFileSync(mcpPath, JSON.stringify(existing, null, 2) + '\n', 'utf8')
    const summary = { created: [] as string[], skipped: [] as string[], mcpAdded: [] as string[] }
    mergeMcp(tmpDir, false, summary)
    expect(summary.skipped).toContain(mcpPath)
    expect(summary.created).toHaveLength(0)
    expect(summary.mcpAdded).toHaveLength(0)
  })

  it('output JSON is valid and newline-terminated', () => {
    const summary = { created: [] as string[], skipped: [] as string[], mcpAdded: [] as string[] }
    mergeMcp(tmpDir, false, summary)
    const raw = fs.readFileSync(path.join(tmpDir, '.mcp.json'), 'utf8')
    expect(() => JSON.parse(raw)).not.toThrow()
    expect(raw.endsWith('\n')).toBe(true)
  })
})
