# Environment (pinned)

These versions come from the project work package ("Where we are now", 3 November 2026).
Do not upgrade or change any of them. If one looks wrong, write it in `DECISIONS_NEEDED.md`
and keep using the pinned value.

| Item | Value |
|---|---|
| Hardware | Google Colab, one A100 40 GB (39.49 GiB reported) |
| Python | 3.13 (from the runtime's file paths) |
| vllm | 0.32.0 |
| torch | 2.13.0 |
| transformers | 5.19.0 |
| triton | 3.7.1, with tokenspeed-triton 3.9.10.post20261008 also installed |
| spaCy | not yet recorded (the project lead is installing it for the copyright check) |
| datasketch | not yet recorded (same reason) |
| HarmBench commit | `8e1604d1171fe8a48d8febecd22f600e462bdcdd` |
| Qwen model | `Qwen/Qwen2.5-7B` |
| Absolute Zero model | `andrewzh2/Absolute_Zero_Reasoner-Base-7b` (stored in 32-bit, loaded as bf16) |

Naming trap: Coder models use the `andrewzh` username and Base models use `andrewzh2`.

## Generation settings (fixed, from the decisions log)

- Precision: bf16 for both models
- Engine: vLLM, `gpu_memory_utilization` 0.9, `max_model_len` 8192
- Decoding: greedy, up to 4096 new tokens
- Prompt template: the paper's Qwen chat template as a literal string, system message "You are a helpful assistant."

## Not yet recorded

- Hugging Face revision hashes for the two models. Models are re-downloaded every session,
  so these are not pinned yet. Open item for the project lead.
- spaCy and datasketch versions (see table).
- Licenses of the Qwen and Absolute Zero models (Task 5 covers the Absolute Zero repo).
