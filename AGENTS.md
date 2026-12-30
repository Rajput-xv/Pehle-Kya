# Pehle Kya?

Help people in India choose the shortest valid order for correcting names and dates of birth across Aadhaar, PAN, passport, Class 10 certificate and bank account. Keep the scope manageable for a solo, one-month challenge.

## Privacy

- Run entirely in the browser. No runtime AI, login, backend, analytics or document uploads.
- Never ask for Aadhaar, PAN, passport or bank account numbers. Ask only for printed names and dates of birth, the correct versions and Aadhaar update counts.
- User data must never leave the browser. Keep it out of URLs, requests, logs and external links. Bundle assets locally.
- Use synthetic data only for tests, demos, screenshots and evidence.

## Rules and solver

- Keep correction rules in `/rules/*.json` at the repository root. Each rule needs `source_url`, `checked_on` and `status`. Use official sources and record the actual verification date in YYYY-MM-DD format.
- If an official page cannot be opened, mark the rule `UNVERIFIED` and ask the user to paste the relevant official text and URL. Never invent a date or use an unverified rule to recommend a step.
- Track which documents are correct. One move fixes one document using an already correct proof accepted by a verified rule. Enforce applicable lifetime limits using the supplied counts and any updates consumed along the path.
- Find a shortest valid path deterministically. Use stable tie breaking. Handle already-correct inputs explicitly.
- If no valid path exists, say so and name the responsible office. Distinguish missing evidence from a confirmed dead end. Never guess an office, proof or exception.

## Output and voice

- Each step gives the office, what to carry, official link and date checked.
- Provide a one-page printable Counter Slip in Hindi and English for the clerk. Cite the applicable official rule.
- Write like a cousin who has stood in that queue. Keep it short, calm and specific. No marketing language. “Don't touch Aadhaar yet. You have one change left.”

## Stack and commands

Use TypeScript, React, Vite, Vitest, fast-check, Playwright and static hosting on GitHub Pages. These are planned npm commands. No package manifest or scripts exist yet.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install from the committed lockfile once available |
| `npm run dev` | Start Vite |
| `npm test` | Run Vitest and fast-check once |
| `npm run build` | Type-check and build for GitHub Pages |
| `npm run preview` | Serve the production build locally |
| `npm run test:e2e` | Run Playwright against the production build |

## Definition of done

- For app changes, run the relevant checks above and report any skipped or failed checks. Verify the production build under the GitHub Pages project path.
- Vitest and fast-check cover proof validity, lifetime limits, deterministic ties, already-correct inputs, missing evidence and unreachable goals. Compare path lengths with exhaustive search on small synthetic cases.
- Playwright monitors network traffic from before page load through entry, solving and print preview. Block service workers, allow only expected static assets and fail on unexpected traffic or synthetic input in request URLs, headers or bodies. Check official links carry no user data.
- Inspect printed output for one page, readable Hindi and English, no clipping and a traceable citation. Check every recommended step against its official source.
- Update `evidence/LOG.md` with actual work only. Leave unknowns blank and ask the user. Never claim unrun tests, unverified sources, commits or manual edits.
