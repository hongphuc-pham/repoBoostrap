import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { buildInventory } from '../../../tools/bootstrap-agent-stack.mjs'

describe('buildInventory', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'inv-test-'))
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it('returns empty arrays when directories are absent', () => {
    const result = buildInventory(tmpDir)
    expect(result.rules).toEqual([])
    expect(result.cursorRules).toEqual([])
    expect(result.skills).toEqual([])
  })

  it('lists .md files from .claude/rules/ sorted alphabetically', () => {
    const rulesDir = path.join(tmpDir, '.claude', 'rules')
    fs.mkdirSync(rulesDir, { recursive: true })
    fs.writeFileSync(path.join(rulesDir, 'z-rule.md'), '')
    fs.writeFileSync(path.join(rulesDir, 'a-rule.md'), '')
    fs.writeFileSync(path.join(rulesDir, 'not-md.txt'), '')
    const result = buildInventory(tmpDir)
    expect(result.rules).toEqual(['a-rule.md', 'z-rule.md'])
  })

  it('lists .mdc files from .cursor/rules/ sorted alphabetically', () => {
    const cursorDir = path.join(tmpDir, '.cursor', 'rules')
    fs.mkdirSync(cursorDir, { recursive: true })
    fs.writeFileSync(path.join(cursorDir, 'b-rule.mdc'), '')
    fs.writeFileSync(path.join(cursorDir, 'a-rule.mdc'), '')
    const result = buildInventory(tmpDir)
    expect(result.cursorRules).toEqual(['a-rule.mdc', 'b-rule.mdc'])
  })

  it('lists skills that contain a SKILL.md file', () => {
    const skillsDir = path.join(tmpDir, '.claude', 'skills')
    fs.mkdirSync(path.join(skillsDir, 'my-skill'), { recursive: true })
    fs.writeFileSync(path.join(skillsDir, 'my-skill', 'SKILL.md'), '')
    fs.mkdirSync(path.join(skillsDir, 'no-skill-md'), { recursive: true })
    const result = buildInventory(tmpDir)
    expect(result.skills).toEqual(['my-skill'])
  })

  it('excludes skill directories without SKILL.md', () => {
    const skillsDir = path.join(tmpDir, '.claude', 'skills')
    fs.mkdirSync(path.join(skillsDir, 'empty-dir'), { recursive: true })
    const result = buildInventory(tmpDir)
    expect(result.skills).toEqual([])
  })

  it('returns sorted skill names', () => {
    const skillsDir = path.join(tmpDir, '.claude', 'skills')
    for (const name of ['z-skill', 'a-skill', 'm-skill']) {
      fs.mkdirSync(path.join(skillsDir, name), { recursive: true })
      fs.writeFileSync(path.join(skillsDir, name, 'SKILL.md'), '')
    }
    const result = buildInventory(tmpDir)
    expect(result.skills).toEqual(['a-skill', 'm-skill', 'z-skill'])
  })
})
