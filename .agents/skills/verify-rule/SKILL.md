---
name: verify-rule
description: Verify Pehle Kya correction rules for Aadhaar, PAN, passport, Class 10 certificates, and bank accounts against official sources. Use when checking current evidence or preparing a rule update for review.
---

# Verify a Pehle Kya rule

Read repository `AGENTS.md`, `docs/adding-a-rule.md`, and the relevant `rules/*.json` entry. Use a fresh isolated worktree for edits and checks.

1. **Verify the exact claim.** Open the issuing authority's primary source for the correction, accepted proof, eligibility, limits, office, or exception in question. Check the scope, effective date, and any supersession or amendment notice. Use the controlling text for the same case and effective period. Record which provision it replaces and preserve the earlier citation in the review notes. If the sources conflict and precedence is unclear, keep the affected claim unverified.
2. **Record provenance.** For each supported claim, record the direct official `source_url`, a pinpoint citation (issuer, title, and section, item, or page), and `checked_on` as the actual date you verified the text in `YYYY-MM-DD` format. Keep issue and effective dates distinct from the verification date. If you cannot open the official page or verify its applicability, set `status` to `UNVERIFIED`, use `checked_on: null`, document the gap, and ask the user to paste the relevant official text and URL. Keep the claim out of recommendations until verified.
3. **Make changes reviewable.** For each changed claim, show the old and new rule text or behavior and give the official URL and pinpoint citation for each version when available. Label any missing evidence. Paraphrase by default and quote only the words needed to demonstrate the change, with a maximum of 25 words verbatim per source.
4. **Check the app effect.** For rule changes, add synthetic regression cases for the previous and updated behavior. Cover affected proof acceptance, eligibility, limits, or recommendation output, including suppression of an unverified rule. Run the relevant checks from `AGENTS.md` and record actual results and blockers in `evidence/LOG.md`.

Use only public official material and synthetic case data. Keep real names, dates of birth, identity or account numbers, and personal documents out of searches, examples, fixtures, reports, and logs. Leave changes for review. Never merge. If PR creation is separately authorized, check for an existing PR for the same update before opening one.

For the scheduled Pehle Kya check, the user has authorized PRs for confirmed rule changes. Use gpt-6-luna at high effort for verification. Delegate confirmed changes to gpt-6.2-sol at medium effort. Check open PRs first, then open one focused PR with the old text, new text, official URL and test results. Request @codex review. Never merge or deploy. Report a failed fetch separately from a confirmed change.
