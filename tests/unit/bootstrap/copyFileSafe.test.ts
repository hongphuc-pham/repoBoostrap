import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { copyFileSafe } from '../../../tools/bootstrap-agent-stack.mjs'

describe('copyFileSafe', () => {
  let tmpDir: string
  let srcFile: string

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ccs-test-'))
    srcFile = path.join(tmpDir, 'source.md')
    fs.writeFileSync(srcFile, '# source content')
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('copies file to dest when dest does not exist', () => {
    const dest = path.join(tmpDir, 'subdir', 'dest.md')
    const summary = { created: [] as string[], skipped: [] as string[] }
    copyFileSafe(srcFile, dest, false, summary)
    expect(fs.existsSync(dest)).toBe(true)
    expect(fs.readFileSync(dest, 'utf8')).toBe('# source content')
    expect(summary.created).toContain(dest)
    expect(summary.skipped).toHaveLength(0)
  })

  it('creates parent directories as needed', () => {
    const dest = path.join(tmpDir, 'a', 'b', 'c', 'file.md')
    const summary = { created: [] as string[], skipped: [] as string[] }
    copyFileSafe(srcFile, dest, false, summary)
    expect(fs.existsSync(dest)).toBe(true)
  })

  it('skips copy when dest exists and force=false', () => {
    const dest = path.join(tmpDir, 'dest.md')
    fs.writeFileSync(dest, '# original')
    const summary = { created: [] as string[], skipped: [] as string[] }
    copyFileSafe(srcFile, dest, false, summary)
    expect(fs.readFileSync(dest, 'utf8')).toBe('# original')
    expect(summary.skipped).toContain(dest)
    expect(summary.created).toHaveLength(0)
  })

  it('overwrites dest when force=true', () => {
    const dest = path.join(tmpDir, 'dest.md')
    fs.writeFileSync(dest, '# original')
    const summary = { created: [] as string[], skipped: [] as string[] }
    copyFileSafe(srcFile, dest, true, summary)
    expect(fs.readFileSync(dest, 'utf8')).toBe('# source content')
    expect(summary.created).toContain(dest)
    expect(summary.skipped).toHaveLength(0)
  })
})
