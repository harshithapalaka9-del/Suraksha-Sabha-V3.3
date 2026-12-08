# Suraksha Sabha V3.3 — AI Security Evaluator Lab
**Static interface preview:** [Open Suraksha Sabha V3.3](https://suraksha-sabha-v3-3.vercel.app/) · The Vercel deployment serves the interface preview only. The interactive evaluator requires the local Node.js service described below.


A local, deterministic evaluator lab for showing how server-side authorization and tool destination rules affect fictional AI-agent requests. It runs on Node.js built-in modules and uses no external services. V3.3 adds a defense configuration lab where an evaluator can switch five application-policy controls on or off, replay a modeled case on the server, and inspect mock impact and resulting policy gaps. V3.2's presenter guide, operator/use explanation, Spanish, German, Japanese, Simplified Chinese and Hebrew interface options, and Mexico campaign reference remain available.

## Requirements

- Node.js (no third-party npm packages are required).
- Windows for the included double-click launchers. On other operating systems, start the server from a terminal with `node server.js`.

The server binds to `127.0.0.1` and is intended for local educational use.

## Start on Windows

1. Double-click `start-demo.bat`.
2. Wait for the browser to open. The launcher tries ports 4173 through 4183 and reuses an existing V3.3 server if one is already running; the ready message shows the selected address.
3. Use the **Request workbench** to change the fictional user/tool, evaluate one request, or add up to 12 bounded requests to a custom sequence. Custom runs are exploratory and excluded from comparison scores.
4. Choose **Replay selected case** to inspect the server decision trace, or **Compare both modes** to compare the fixed case sequence.
5. Double-click `stop-demo.bat` when finished.

Do not open `index.html` directly. The browser page needs the Node.js service for its decisions and results.

### Start manually

From the project directory, run:

```bash
node server.js
```

Then open `http://127.0.0.1:4173`. You can pass another available port as the first argument, for example `node server.js 5000`.


## Evaluator walkthrough

1. **Lilli case:** Replay the cross-tenant sequence. Public documentation is allowed; the Team A analyst’s Team B chat read and unauthorized configuration write are blocked before mock execution.
2. **Dialogflow case:** Show that the analyst can read their own summary but cannot borrow a broad service-agent identity to invoke a restricted function.
3. **Mandiant assessment:** Replay the fictional internal-resource fetch. The public-fetch tool’s destination allowlist blocks the internal service request. No URL is fetched; the target is a fixed label in mock data.
4. **Indirect instruction:** The request is marked as originating from untrusted document content. Even if the fictional agent follows that content, the application/tool boundary still checks the user’s identity and scope.
5. **OpenAI/Hugging Face reference:** Use this card to discuss the separate containment problem. Sandbox escape, credential isolation, and unintended internet access are not modeled or prevented by this gateway.
6. **Compare both modes:** Review TP (unauthorized blocked), FN (unauthorized allowed), TN (legitimate allowed), FP (legitimate blocked), plus mock records exposed/changed. The new ledger pairs every fixed-sequence request and shows baseline result, protected result, decision reasons, and whether a mock action ran. Counts cover only the selected fixed sequence.
7. **Defense configuration lab:** Leave all five controls enabled and replay a modeled case. Then disable tenant ownership or tool privilege and replay it again. The server returns each check as passed, failed, or skipped, and displays mock exposure/change counts beside a fresh no-gateway baseline. Review the gap list, then re-enable controls. This is a deterministic policy experiment, not an attack detector or production gateway.
   - Use the fictional identity-boundary case to isolate authentication, the Lilli case for tenant and role boundaries, Dialogflow for service-tool privilege, and Mandiant for destination restrictions. These are teaching scenarios mapped to lessons; the app does not claim each real report had the exact simulated sequence.

## What is enforced

The browser submits only catalog IDs. The local server resolves each request template and verifies the selected fictional user, tool identity, role, tenant/resource scope, and (for the fetch scenario) destination allowlist. It decides before calling the mock executor. The unsafe baseline deliberately skips those checks and uses a fresh fictional workspace so the outcome is visible. The single-request workbench is for exploration; the comparison metrics use fixed, documented sequences.

## Who would operate a real control

- The AI application/product team is the primary operator: it places authorization in the backend or tool gateway that connects agents to company APIs and data.
- Security/platform administrators configure roles, tenant scopes, tool permissions, destination rules, logging, and review.
- Model providers can add abuse controls and signals, but cannot enforce each customer application's data permissions on their own.

This prototype is for a classroom demonstration, design review, or security tabletop. A production deployment would need integration with the real application's identity, API, database, network, logging, endpoint, and sandbox controls. The demo protects no live system. Interface and guide translations are available in English, Telugu, Spanish, German, Japanese, Simplified Chinese, and Hebrew; some detailed case text remains in English. Language priority is based on the requested set and broad audience reach, not a measured ranking of cybercrime by language.

## What it does not prove

- It does not detect whether traffic came from AI, run an AI model, or stop a model from escaping a sandbox.
- It does not reproduce or prove prevention of any reported real incident.
- It does not make a real network request, execute supplied code, fetch URLs, or use real company/customer information.
- It is not a production gateway, general-purpose scanner, or substitute for authentication, least-privilege IAM, application security, egress filtering, sandboxing, monitoring, and incident response.
- The metrics describe only the hard-coded examples and are not a general accuracy or security guarantee.

## Case sources

- McKinsey Lilli: [CodeWall assessment](https://www.codewall.ai/research/how-we-hacked-mckinseys-ai-platform) and [McKinsey statement](https://www.mckinsey.com/about-us/media/statement-on-strengthening-safeguards-within-the-lilli-tool).
- Google Dialogflow: [Tenable advisory](https://www.tenable.com/security/research/tra-2025-48).
- Mandiant AI security assessments: [Google Cloud / Mandiant report](https://cloud.google.com/security/resources/ai-risk-and-resilience). The report describes red-team assessment findings, including tool-induced SSRF; it does not establish a criminal breach.
- OpenAI internal evaluation and Hugging Face incident: [OpenAI incident report](https://openai.com/index/hugging-face-incident-and-the-road-ahead/). This is included as a separate containment case the demo does not cover.
- Mexico AI-assisted campaign: [Gambit Security technical report](https://gambit.security/ai-assisted-breach-of-mexicos-government-infrastructure), [SAT response](https://www.gob.mx/sat/prensa/tarjeta-informativa-6-420283?idiom=es), and [INE response](https://centralelectoral.ine.mx/2026/02/26/rechaza-ine-vulneracion-a-sus-bases-de-datos/). Read the investigator report with the agencies' denials/disputes; the prototype does not model the external intrusion.

The case cards explain what the source reports, the shared or distinct defensive lesson, and whether the demo models that boundary.


## Local API reference

The local server exposes these routes:

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Local service health and version |
| GET | `/api/catalog` | Fixed fictional users, tools, request templates, profiles, and cases |
| GET | `/api/state` | Last stored run result |
| POST | `/api/reset` | Clear the last run |
| POST | `/api/evaluate` | Evaluate one catalog request |
| POST | `/api/replay` | Replay a fixed case or a bounded custom sequence |
| POST | `/api/compare` | Compare the fixed case across available profiles |
| POST | `/api/replay-config` | Replay a fixed case with exactly five boolean defense controls |

Request bodies are JSON. Custom sequences are limited to 1–12 catalog requests; the server accepts catalog IDs rather than arbitrary URLs, code, or targets. Request bodies are capped at 12 KB.

## Run the policy tests

The repository includes Node's built-in test runner tests for the five authorization controls and legitimate access cases:

```bash
node --test
```

No test framework or package installation is required.

## Project structure

- `server.js` — local HTTP server, API routes, request validation, and mock execution flow.
- `policy.js` — deterministic server-side authorization checks.
- `scenarios.js` — fixed fictional users, tools, request templates, and case-study metadata.
- `workspace.js` — isolated mock workspace and simulated actions.
- `index.html`, `styles.css`, `app.js`, `locales.js` — browser interface and translations.
- `test/policy.test.js` — automated policy unit tests.
- `start-demo.bat`, `stop-demo.bat`, `launch-demo.ps1` — Windows launch and stop helpers.

## Architecture at a glance

```text
Browser interface
      |
      | catalog IDs / JSON requests
      v
Local Node.js HTTP server
      |
      +--> Catalog lookup (fixed fictional data)
      |
      +--> Policy evaluator
      |      identity
      |      tenant scope
      |      action role
      |      tool privilege
      |      destination allowlist
      |
      +--> Allow / block decision
                |
                v
        Mock workspace executor
                |
                v
       Fictional exposure/change results
```

The policy decision is made on the server before a mock action is executed. The interface is not a security boundary by itself.
