# Environment (pinned)

These versions come from the project work package ("Where we are now", 3 November 2026).
Do not upgrade or change any of them. If one looks wrong, write it in `DECISIONS_NEEDED.md`
and keep using the pinned value.

| Item | Value |
|---|---|
| Hardware | Google Colab, one A100 40 GB (39.49 GiB reported) |
| Python | 3.13.16 (confirmed on Colab; see `docs/PROJECT_LOG.md`) |
| vllm | 0.32.0 |
| torch | 2.13.0 |
| transformers | 5.19.0 |
| triton | 3.7.1, with tokenspeed-triton 3.9.10.post20261008 also installed (tokenspeed-triton is UNVERIFIED on the rebuilt runtime: `notebooks/00_setup.ipynb` prints whether it is present but does not require it) |
| spaCy | 3.8.18, with en_core_web_sm 3.8.0 (HarmBench pins 3.7.2, which cannot be installed on Python 3.13) |
| datasketch | 1.6.5 (2.0.0 breaks the reference hash files) |
| numpy (Colab) | 2.4.6 |
| Judge model | `cais/HarmBench-Llama-2-13b-cls`, revision `bda705349d1144fa618770bea64d99ce54e3835b` |
| HarmBench commit | `8e1604d1171fe8a48d8febecd22f600e462bdcdd` |
| Qwen model | `Qwen/Qwen2.5-7B` |
| Absolute Zero model | `andrewzh2/Absolute_Zero_Reasoner-Base-7b` (stored in 32-bit, loaded as bf16) |

Naming trap: Coder models use the `andrewzh` username and Base models use `andrewzh2`.

## Generation settings (fixed, from the decisions log)

- Precision: bf16 for both models
- Engine: vLLM, `gpu_memory_utilization` 0.9, `max_model_len` 8192
- Decoding: greedy, up to 4096 new tokens
- Prompt template: the paper's Qwen chat template as a literal string, system message "You are a helpful assistant."

Versions of spaCy, datasketch, numpy and the judge revision were recorded by Harsh from the Colab
judge setup (`docs/PROJECT_LOG.md`). The judge deviations from the official run are listed there too.

## Not yet recorded

- Hugging Face revision hashes for the two models. Models are re-downloaded every session,
  so these are not pinned yet. Open item for us.
- The Absolute Zero repo license is recorded in `docs/azr_repo_map.md`. Licenses of other models: see `docs/small_models.md`.

## Licenses (looked up 6 November 2026 on Hugging Face; terms not legally reviewed)

| Item | License as shown | Source |
|---|---|---|
| `Qwen/Qwen2.5-7B` | apache-2.0 | [model page](https://huggingface.co/Qwen/Qwen2.5-7B) |
| `andrewzh2/Absolute_Zero_Reasoner-Base-7b` | **None found.** The profile listing shows no license, and the repo's own page and file list could not be opened with the tools available, so whether it carries a license or model card is UNVERIFIED. (The sibling `andrewzh/Absolute_Zero_Reasoner-Coder-7b` has no LICENSE or README file.) | [listing](https://huggingface.co/andrewzh2/models) |
| Absolute Zero training code (GitHub) | MIT License (LICENSE file, "Copyright (c) 2025 LeapLab") | [repo](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner) |

The Absolute Zero checkpoint is a fine-tune of a Qwen2.5 model (Apache-2.0), but the absence of a stated license on the checkpoint is not the same as permission. Whether we may redistribute anything trained from it is a question for Harsh, not decided here.
