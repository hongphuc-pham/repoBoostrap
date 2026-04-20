# Error Memory Rule

When an error repeats or a fix was previously discovered, the agent MUST check
`.claude/knowledge/error-solutions.md` before proposing a new fix.

## Workflow

1. Normalize the error signature (stack trace line, code, message, trigger).
2. Search `error-solutions.md` for matching signature or symptom.
3. If a match exists, apply the stored fix path first.
4. If no match exists, solve normally and add a new entry.
5. If an entry reaches 3 successful reuses, extract a prevention rule into
   domain rules and keep a short pointer in `error-solutions.md`.

## Entry quality requirements

- Root cause, not symptom
- Repro steps in one line
- Fix steps executable without ambiguity
- Verification command or observable check included
