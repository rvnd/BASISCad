# Local browser validation

## Headless automation

Use `npm run test:e2e` for automated browser validation. Playwright launches
headless Chromium with a temporary profile and starts Vite automatically.
Install the browser once with `npx playwright install chromium`.

```sh
npm run test:e2e -- e2e/connections.spec.ts
npm run test:e2e
```

Screenshots, attachments and failure traces are retained in the HTML report and
`test-results/`. GitHub Actions runs the same suite headlessly on Linux and uploads
the browser report even when tests pass, allowing visual inspection without
opening browser windows on the user's desktop.

This agent's macOS process sandbox rejects Chromium's Mach port registration,
including headless launches. When that happens, use the CI runner. A browser that
never launches is an environment failure; do not retry through visible Chrome
without a user request.

## Requested visible checks

Both visible adapters require an explicit `--headed` flag. Use them only when
the user requests a visible browser run; new contexts can open desktop windows.

The Agent Conductor launcher creates Vite with a separate cache, opens a fresh
owned Chrome profile, and runs serially in isolated contexts. It closes its
browser and server afterward, preserving existing tabs, saved projects and the
regular dev server. Choose the established host with `PLAYWRIGHT_ACD_HOST`.

```sh
PLAYWRIGHT_ACD_HOST=anarayanan-mac npm run test:e2e:acd -- --headed e2e/gravity.spec.ts
npm run test:e2e:local -- --headed e2e/connections.spec.ts
```

The local CDP adapter filters internal Chrome targets from root attachment while
retaining normal dedicated-worker attachment. It uses Playwright's bundled socket
implementation; check compatibility when upgrading Playwright. The extension
adapter requires an installed, paired browse extension and a temporary test origin.
