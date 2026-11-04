# Codex Connect contributor guide

## Start with the task

Read [the current maintenance scope](docs/maintenance-scope.md) before roadmap or experimental work. Adaptive Task, automatic delegation and unproven optimizations are frozen; archived evaluation plans are not instructions to resume. Preserve shared safety/recovery code and existing user data. Concrete defects remain separately actionable.

Verify the repository, branch, HEAD and existing changes. Preserve unrelated work.
Use [the dated runtime checkpoint](docs/agent-notes/adaptive-runtime-status.md) when resuming Think, Split or Remember work; confirm mutable GitHub facts before acting on them.
Read only the relevant additional material:

- Compatibility or releases: `compatibility.json`, `verified-compatibility.json`, then the relevant checker and `RELEASING.md` when release work is authorized.
- Native compaction: `docs/experiments/remember-acceptance.md` and the lifecycle guide it links.
- Model-visible instructions: `docs/agent-notes/astra-context-audit.md` and the affected source/tests.
- Product architecture: the relevant section of `docs/design.md`.

## Fork-specific model data

This branch is a personal build that absorbs upstream changes by porting rather than merging. Two model facts deliberately differ from the upstream catalog:

- `gpt-6.1-terra` is registered as a catalog fallback in `src/official-models.ts`, `src/model-contract.ts` and `src/model-catalog.ts`. Its standard window follows the Codex OAuth catalog (500,000 with an 872,000 local ceiling), not the larger window on the OpenAI API product page; the values are defined once in `src/model-contract.ts` (`STANDARD_CONTEXT_WINDOWS` / `CONFIGURATION_LIMITS`) and `src/model-catalog.ts` forwards them rather than repeating the literals. The constant comment records that choice.
- Terra's `defaultReasoningLevel` is `max` instead of the catalog's `low`. Every other model keeps its catalog default. `tests/official-alignment.spec.ts` pins this deviation.

Do not "fix" either value back to the upstream catalog without a decision from the maintainer. The speed control is also fork-local (`OpenAICodexSpeedSlider` / `OpenAICodexSpeedToggle`), not upstream's compact menu.

Selected Alpha 11 fixes are ported through upstream `66cce0142a59be68b048d356e9c43f7f198663e7`: seeded image originals, explicitly configured native bili preflight, optional dependency closure classification, and Native/PTC verification fixtures. The speed slider keeps its layout and now exposes localized quota/availability text within the dialog. Preserve the host-owned pi-ai bridge and local context/effort defaults when updating these ports. See [Alpha 11 port scope and evidence](docs/agent-notes/alpha11-local-port.md).

## Work and verification

Codex Connect settings live directly under `settings.section` (`codex-connect`, order 23), following subusage's standalone section pattern. Keep the existing ConfigForm namespace, revision-fenced Save/Discard flow, and shared account owner used by the Models footer/dialog. Register the plugin's own page through slot availability, with `dsh.client.immediately: true`; do not gate discovery on `whileServed`, a completed describe read, or session services because DSH Go probes occupancy before opening the page. Keep session services scoped to image/Composer consumers and retain ConfigForms loading/unavailable/write-permission handling. Do not restore a duplicate Plugins tab or require the Plugins UI solely to display settings. The page layout and lifecycle are documented in [the design](docs/design.md), with [migration evidence](docs/agent-notes/settings-section.md).

The local package version follows upstream Alpha 11 (`0.2.0-alpha.11`), while retaining the fork-specific behavior above. Identify local tarballs by source and hash; upstream publication/acceptance records do not describe this build.

DSH host admission uses `dshPluginApi.range` (`>=0.2.1-0`) with `includePrerelease: true` in `compatibility.json`, matching all DSH peers and runtime diagnostics. This includes alpha/rc releases of 0.2.1 and later versions, following the host's prerelease-aware range evaluation. The `version`/`versions` fields and exported exact-version constants define the stable baseline and explicit matrix targets, not the full supported range. Keep host package versions consistent. Range admission does not establish live acceptance for future hosts; `verified-compatibility.json` remains historical verification evidence. Development SDK pins remain independent of the supported host range. See [range compatibility and validation](docs/agent-notes/dsh-range-compatibility.md).

Implement within the requested scope and validate the changed behavior. Use focused tests while iterating; run the full check for runtime changes before delivery. Documentation-only changes do not require repeating unrelated model or host matrices.
Ordinary local synthetic fixtures are not live-account acceptance. Record exact source/runtime identity, command outcome and remaining limitations. Never reuse an old passing head as current evidence.

## Boundaries

Keep experimental defaults off and preserve host-owned permissions, cancellation and durability. Prompts cannot grant authority.
Do not read real credentials, call live models, change daily services, push, merge, publish or deploy without authorization for that action and target.
After a denied operation, stop it and dependent work; do not change execution channels to achieve the same outcome. Continue independent, already-authorized work and report the blocker.
Separate implemented, merged, released, enabled and accepted states in the closeout.
