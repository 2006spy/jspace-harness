# J-Space Benchmark Summary

## Engineering comparison

- Upstream V3.6 regression suite: 18/18 pass.
- Harness skill verifier: pass.
- Harness adapter verifier: pass.
- Controller lifecycle benchmark: upstream median 800.299 ms; Harness median 781.112 ms across 20 fresh-workspace rounds.
- Adapter cold parse benchmark: pi median 206.535 ms; Harness median 205.755 ms across 20 rounds.
- Adapter source size: pi 12,175 bytes; Harness 10,852 bytes.

## Same-model protocol smoke comparison

- Ten deterministic no-tool tasks, blind-scored at 0-2 correctness plus 0-1 verification per task.
- Upstream generic protocol: 30/30.
- Harness forced protocol: 30/30.
- Verdict: tie. The task set is too short to demonstrate a capability separation; it validates that Harness forcing did not regress correctness or verification coverage.

## Scope

These results measure local controller/adapter engineering behavior and a prompt-level smoke comparison. They do not establish provider-level cache hit rate or broad LLM benchmark superiority. Those need a fixed provider, model, temperature/seed, task corpus, token telemetry, and repeated independent trials.
