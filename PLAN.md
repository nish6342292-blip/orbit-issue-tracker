# Round 1 · Rebuilding an issue workflow in 72 hours

**Builder** [nish6342292-blip](https://github.com/nish6342292-blip) · **Proof of work** [Orbit](https://nish6342292-blip.github.io/orbit-issue-tracker/) · [Source](https://github.com/nish6342292-blip/orbit-issue-tracker)

Linear is my reference for planning. The actual finale product will be assigned at kickoff. I will start the finale from a clean repository and repeat the process below against the assigned app. Orbit demonstrates the interaction techniques separately.

## The scenario that guides the build

Create an issue from the keyboard, assign it, change its status in the board, find it in the list, then reload and reopen it. If saving fails, keep the typed draft available for retry. This single journey tests the layout, keyboard focus, shared state, persistence and recovery.

## Execution budget

| Hours | Work | Exit check |
| --- | --- | --- |
| 0–4 | Manually inspect the assigned product. Record routes, shortcuts, visible states and three essential journeys. | Each journey has a start state, observable outcome and failure case. |
| 4–12 | Set up TypeScript, React, Vite and CSS variables. Build the shell and deploy a first page. | Compare type, spacing, borders and wrapping at 390px and 1440px. |
| 12–24 | Build one complete create, edit and save path. Reserve a sleep break within the block. | Reload a saved item and open its detail view by ID. |
| 24–36 | Complete the remaining priority journeys and synchronize navigation, filters and dialogs. | Every edit is reflected in all relevant views. |
| 36–48 | Add shortcuts, drag interactions and touch alternatives. Reserve a second sleep break. | Run each journey without a mouse and verify focus after closing dialogs. |
| 48–58 | Exercise empty results, validation, stale records, failed writes and retry. | No silent data loss. Every failed action has a recovery path. |
| 58–66 | Run Playwright journeys and compare screenshots manually against the observed reference. | Fix visible differences in the main flows before secondary screens. |
| 66–72 | Freeze features. Test a fresh checkout and deployment. Record the walkthrough, finish disclosures and submit early. | A reviewer can open the live URL, repository and 60-second video while signed out. |

## Architecture and trade-offs

React components render selectors over a typed reducer. Clicks, keyboard commands and touch actions dispatch the same domain events. A storage adapter handles reads and writes. For a single-user product I will use IndexedDB. If the assigned workflows require shared state, I will choose a hosted Postgres backend with scoped access during the first block and test two sessions early. The URL will hold the active record and shareable filters. Dialog drafts stay separate until saved.

If the first complete journey misses hour 24, I will drop optional animations and secondary settings first. I will preserve the main workflow, persistence and error recovery. I will document any unsupported behavior.

## Clean-room process

I will inspect only the visible product and manually record interactions. I will write fresh components and styles, avoid automated extraction and target bundles, and keep a log of AI tools, generated files and verification. ChatGPT (Codex) drafted this plan and generated Orbit as disclosed in its README.
