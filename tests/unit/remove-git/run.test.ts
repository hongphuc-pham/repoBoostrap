import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { run } from '../../../tools/remove-git-metadata.mjs'

describe('remove-git-metadata run()', () => {
  let tmpDir: string
  let originalArgv: string[]

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rmgit-test-'))
    originalArgv = process.argv
  })

  afterEach(() => {
    process.argv = originalArgv
    fs.rmSync(tmpDir, { recursive: true, force: true })
    vi.restoreAllMocks()
  })

  function setTarget(target: string) {
    process.argv = ['node', 'remove-git-metadata.mjs', '--target', target]
  }

  function captureStdout(): () => string {
    const chunks: string[] = []
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk.toString() : String(chunk))
      return true
    })
    return () => chunks.join('')
  }

  it('throws when target path does not exist', () => {
    setTarget(path.join(tmpDir, 'nonexistent'))
    expect(() => run()).toThrow('Target path does not exist')
  })

  it('writes a message when .git is absent (does not throw)', () => {
    setTarget(tmpDir)
    const getOutput = captureStdout()
    expect(() => run()).not.toThrow()
    expect(getOutput()).toContain('.git not found')
  })

  it('removes .git directory when present', () => {
    const gitPath = path.join(tmpDir, '.git')
    fs.mkdirSync(gitPath)
    fs.writeFileSync(path.join(gitPath, 'HEAD'), 'ref: refs/heads/main')
    setTarget(tmpDir)
    run()
    expect(fs.existsSync(gitPath)).toBe(false)
  })

  it('.git is completely gone after removal (no partial delete)', () => {
    const gitPath = path.join(tmpDir, '.git')
    const nested = path.join(gitPath, 'objects', 'pack')
    fs.mkdirSync(nested, { recursive: true })
    fs.writeFileSync(path.join(nested, 'pack.idx'), '')
    setTarget(tmpDir)
    run()
    expect(fs.existsSync(gitPath)).toBe(false)
    expect(fs.existsSync(nested)).toBe(false)
  })

  it('writes success message after removal', () => {
    const gitPath = path.join(tmpDir, '.git')
    fs.mkdirSync(gitPath)
    setTarget(tmpDir)
    const getOutput = captureStdout()
    run()
    expect(getOutput()).toContain('Removed .git from:')
  })
})
