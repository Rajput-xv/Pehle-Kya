# Pehle Kya? Correction plan

The original five-bit model loses information. A correct date can sit beside a wrong name, and a matching passport can be expired. A shortest path through incomplete rules can spend a lifetime update on a rejected proof. Require eligibility first and only claim shortest within verified coverage.

A resident has one Aadhaar name update left. Their passport says “Mira Sharma” and Aadhaar says “Mira Sharrma”. Can they use the passport now? Show the shortest supported order, explain what makes the proof usable and give them a slip for the counter. If evidence is missing, say exactly what is missing. The [problem review](understand.md) explains why comparing spellings alone leaves this question open.

## First release

Support one real correction. Require explicit confirmation that the applicant is an adult resident, the original Indian passport is theirs and currently valid, and this is an ordinary surname spelling correction only. Show these conditions together for confirmation without collecting age, numbers or legal history. Never infer consent, passport validity or the nature of a change from similar strings. Require the passport's full name to match the intended name exactly and both complete dates of birth to match the intended date. Only Aadhaar's name may differ for this route.

With fewer than two counted name updates, show one visit to an Aadhaar Enrolment Centre or Aadhaar Seva Kendra. Carry the original valid Indian passport. With one used, say “You have one name update left. Check the spelling before you submit.” Show the official links and dates alongside the step. Print a one-page Hindi and English Counter Slip stating the requested correction, proof, office and applicable rule with its source and check date.

Use the [Aadhaar scout](scouts/aadhaar.md) as the evidence map. It records checks on 2026-12-30 for UIDAI's supporting documents List IV, name update SOP and resident handbook sections 3.1, 3.5 and 3.6. Keep the inaccessible FAQ UNVERIFIED. Check every recommendation against the official documents before release.

## Data model

- Keep printed and intended full names and dates of birth plus counted Aadhaar updates in browser memory. Collect only the name count for this route. Treat missing values as unknown. Derive each record's matching fields and mark it correct only when all required fields match.
- Store rules in repository-root /rules/*.json. Each has a stable ID, target, corrected fields, required proof, eligibility conditions, limit and cost where applicable, office, carry list, citation location, source_url, checked_on (actual YYYY-MM-DD verification date) and status. Require VERIFIED evidence for every prerequisite. For inaccessible sources request the official text and URL and leave unknown dates blank.
- A search state holds correct records and counts used by update type. The goal lists the records that must be correct. Retain the preceding state and rule ID to reconstruct each step. Keep synthetic rules in tests only.

## Shortest order

Search breadth first. Return zero steps immediately for a satisfied goal. For each state, consider verified rules in ascending stable ID order. Require a distinct, already correct proof, satisfied conditions and enough remaining allowance. Fix one incorrect record per move, increment the relevant count and enqueue each unseen combination of correct records and counts once. The first goal reached uses the fewest moves because each move costs one step. Keep the first predecessor on ties.

For a synthetic example, A is correct, B accepts A and C accepts B. To fix B and C, fix B first and use it for C only after correction. Two moves are necessary. This demonstrates sequencing without implying a second real issuer accepts the result.

## Edge cases

Reject blank names, partial or invalid dates and negative or fractional counts. Never expand initials, reorder names or guess a surname boundary. If the case is ambiguous, withhold the step. An expired passport or mismatched proof leaves this route without usable evidence. Missing rules cannot establish impossibility. If the verified ordinary limit is exhausted, say there is no ordinary update left and identify UIDAI's Regional Office for exception review via 1947. Never promise approval. For an exhausted search report only what is blocked within the covered rules and name an office only where verified.

## Acceptance checks

1. Matching records return zero moves and no correction slip.
2. The confirmed Mira example with matching dates and zero prior updates returns one centre visit with the original passport, office, official citations and dates.
3. Missing confirmation, an expired passport, a mismatched proof or a first-name change produces no recommendation.
4. One prior name update triggers the last-chance warning. Two block the ordinary route and identify UIDAI. A synthetic path cannot spend the same allowance twice.
5. An inaccessible or unverified prerequisite yields a request for official text and URL. A complete synthetic cycle without a correct starting proof yields an unreachable goal.
6. Replaying the synthetic A → B → C example verifies that each move changes one record and uses a proof correct before that move.
7. Shuffling equally short synthetic alternatives always yields the same ordered rule IDs.
8. Vitest and fast-check compare reachability and minimum lengths with independent exhaustive enumeration on small synthetic cases.
9. Playwright runs the production build under /Pehle-Kya/ with service workers blocked. From before load through entry, solving and print preview, fail on unexpected requests or synthetic values in URLs, headers or bodies. Inspect outgoing official links for user data.
10. Inspect a synthetic printout for one unclipped page, legible Hindi and English, and a citation traceable to the verified UIDAI provision.

## Exclusions

Defer DOB changes, combined corrections, minors, legal or marital changes, first or full name changes, operator errors, transliteration and exception applications. Defer [PAN](scouts/pan.md) pending correction-specific evidence, [Class 10](scouts/class10.md) pending board and deadline clarity, [bank corrections](scouts/bank.md) pending bank-specific instructions and [passport reissue](scouts/passport.md) pending case-specific proof checks.

Use React and TypeScript with Vite on static GitHub Pages. Bundle assets locally. No backend, runtime AI, login, analytics, uploads, document numbers or personal data in URLs, requests, logs or external links. Use synthetic examples only.
