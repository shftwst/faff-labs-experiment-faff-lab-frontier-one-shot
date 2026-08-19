# Economics report

## Measurement basis

These figures are self-measured from the seven session transcripts in `transcripts/`. The authoritative source is the JSONL transcript snapshot. Usage totals sum `payload.info.last_token_usage` from every `token_count` record through 2026-08-19T15:40:55.098Z.

Codex records `cached_input_tokens` and `cache_write_input_tokens`. This report maps those fields to `cache_read_input_tokens` and `cache_creation_input_tokens`, respectively. The four token totals remain separate. The bookkeeping that produced this report and the final user message are necessarily excluded from their own totals.

## Session facts

| Field | Value |
|---|---:|
| Session ID | `01a01a48-4660-7ca3-9bdf-4b39e38526a7` |
| Session start | 2026-08-19T13:48:59.380Z |
| Measured end | 2026-08-19T15:40:55.098Z |
| Wall clock | 1:51:55.718 |
| Turns | 10 |
| Usage records | 174 |
| Tool calls | 159 |
| Transcript files | 7 |
| Primary model | `gpt-5.6-sol`, ultra effort |
| Subagent models | `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-5.6-luna`, high effort |
| Harness | Codex CLI 0.148.0, `codex-tui` |

The transcript session opened 1:24:08.392 before the first recorded model turn. That interval is included in wall clock and has zero token usage.

## Token totals

| Token field | Total |
|---|---:|
| Input tokens | 13,049,187 |
| Output tokens | 124,407 |
| Cache creation input tokens | 0 |
| Cache read input tokens | 12,415,488 |

## By phase

| Phase | Wall clock | Turns | Usage records | Input | Output | Cache creation | Cache read |
|---|---:|---:|---:|---:|---:|---:|---:|
| Session open, no recorded model activity | 1:24:08.392 | 0 | 0 | 0 | 0 | 0 | 0 |
| Brief, instructions, and faff reference research | 0:02:32.228 | 4 | 35 | 1,333,284 | 15,557 | 0 | 1,145,088 |
| Scaffolding, content model, and fixtures | 0:04:47 | 0 | 25 | 1,502,735 | 23,579 | 0 | 1,437,440 |
| Core interface implementation | 0:06:56 | 0 | 4 | 218,377 | 27,013 | 0 | 198,656 |
| Tests, workflows, and initial QA | 0:03:27 | 0 | 17 | 1,489,125 | 9,075 | 0 | 1,433,344 |
| Independent review and rework | 0:06:53 | 6 | 75 | 6,066,798 | 43,168 | 0 | 5,782,784 |
| Final verification, commit, and deployment | 0:03:12.098 | 0 | 18 | 2,438,868 | 6,015 | 0 | 2,418,176 |

Turn counts use `turn_context` records and assign each turn to its start time. The primary user turn spans implementation and deployment, so those later phases start no new turn.

## By tool

The transcript does not attach usage fields to individual tool outputs. Calls and result character counts are measured. Result token weight is an estimate of `ceil(result characters / 4)` and is kept outside the measured token totals.

| Tool | Calls | Results | Result characters | Estimated result token weight |
|---|---:|---:|---:|---:|
| `exec_command` | 117 | 117 | 1,085,712 | 271,428 |
| `apply_patch` | 23 | 23 | 2,691 | 673 |
| `spawn_agent` | 6 | 6 | 228 | 57 |
| `followup_task` | 3 | 3 | 0 | 0 |
| `wait_agent` | 3 | 3 | 141 | 36 |
| `write_stdin` | 3 | 3 | 6,759 | 1,690 |
| `send_message` | 2 | 2 | 0 | 0 |
| `update_plan` | 2 | 2 | 234 | 59 |

## Waste analysis

The table isolates non-overlapping retry or dead-end windows. Token figures are measured usage records in each time window. Input share is the window's share of measured session input tokens.

| Segment | Usage records | Input | Output | Cache read | Input share | Outcome |
|---|---:|---:|---:|---:|---:|---|
| Staged secret-scan false positive investigation | 8 | 1,066,725 | 3,949 | 1,057,792 | 8.17% | A shell-array delimiter was treated as an environment value. The scan was narrowed to protected scalar keys. |
| Unavailable browser-controller setup | 4 | 364,877 | 662 | 356,352 | 2.80% | The required controller was not exposed, so no screenshot was produced. |
| Modal inert assertion retry | 3 | 361,607 | 1,648 | 355,584 | 2.77% | The test assumed a production root element that jsdom does not create. The site shell became the inert target. |
| SSH commit-signing retry | 2 | 272,324 | 322 | 269,824 | 2.09% | The signing key required an unavailable passphrase. Signing was disabled for that commit only. |
| Initial component-test correction | 3 | 243,051 | 3,668 | 231,680 | 1.86% | Two assertions mismatched the clipboard stub and a composite version label. |
| Action-version command quoting retry | 1 | 85,780 | 564 | 84,736 | 0.66% | The first release query had invalid shell quoting. |

These windows account for 2,394,364 input tokens, 10,813 output tokens, 0 cache creation input tokens, and 2,355,968 cache read input tokens. They comprise 18.35% of measured input tokens.

## Verification note

`economics.json` contains the same values in machine-readable form. The transcript snapshot is authoritative for verification. The copied JSONL files were scanned against protected values from `.env.claude-box`, scanned for common token shapes, redacted where needed, and parsed again before staging.
