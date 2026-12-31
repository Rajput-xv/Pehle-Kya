# Pehle Kya?

[Open the worksheet](https://rajputxv.me/Pehle-Kya/)

Your Aadhaar says **Asha Sarma**. Your passport says **Asha Sharma**. You have one name update left. Can you use the passport to fix the spelling?

Pehle Kya? compares the names and dates of birth on Aadhaar, PAN, passport, Class 10 certificate and bank records. It looks for the shortest correction order supported by checked rules.

**One route is live.** An adult resident can check an ordinary English surname spelling correction on Aadhaar using their own valid Indian passport. The name must sound the same. For other cases, read the [limits](docs/limits.md) before acting.

## Try it with fictional details

1. Enter Asha Sharma as the correct name and the passport name. Enter Asha Sarma for Aadhaar.
2. Use 1990-05-12 for all three dates. Leave the other records blank.
3. Enter one prior name update. For this example, select all three confirmations.
4. Check the warning and official sources. Preview the Hindi and English Counter Slip.

Entries stay in the browser tab. Never enter document or account numbers. Opening an official citation takes you to that site without attaching your entries. The optional Sponsor button contacts GitHub only when you choose to show it.

## Run locally

Use Node.js 22.12 or later in the 22.x line and npm. The project was checked with Node 22.24.0.

```sh
npm ci
npm run dev
```

Open the printed address. Stop the server with Ctrl+C before continuing.

```sh
npm run lint
npm test
npm run build
npm run preview
```

Check the preview at `/Pehle-Kya/`, then stop it. Playwright starts its own preview. Use an installed Playwright Chromium browser or set the environment variable `PLAYWRIGHT_CHROMIUM_CHANNEL` to `chrome` for local Chrome. If port 4173 is busy, set `PLAYWRIGHT_PREVIEW_PORT` to a free port.

```sh
npm run test:e2e
```

## Find your way around

- `src/planner/` compares entries, loads rules and searches for a path. Tests sit beside the logic.
- `src/ui/` contains the form, results and printable slip.
- `rules/` holds the evidence. Read [how to add a rule](docs/adding-a-rule.md).
- `e2e/` checks network privacy in the production build.

The app has no backend. The [five-person trial guide](docs/limits.md) uses fictional details.

## License

Pehle Kya? is available under the [MIT License](LICENSE).
