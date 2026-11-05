# Small models for Experiment 1: what exists (web look-up only)

Looked up on 6 November 2026 from Hugging Face pages and listings. Nothing was downloaded or run. This file records facts. **It does not choose a model or a scale**: that is Harsh's decision (see the open decisions in `docs/PROJECT_LOG.md`).

**The paper's HarmBench results cover 7B and 14B only** (Base and Coder). It reports no safe rates for models smaller than 7B, so a small model gives no paper number to reproduce. Experiment 1 at a small size would be a new measurement, not a replication. Hugging Face also shows Absolute Zero checkpoints that the paper's HarmBench table does not cover (the Coder 3B). Do not assume a small checkpoint exists because a size exists for the base model: the table below says which do.

## Qwen2.5 Base models (the starting points)

| Size | Hugging Face repo | Exists? | Size on disk (main branch) | License | Source |
|---|---|---|---|---|---|
| 0.5B | `Qwen/Qwen2.5-0.5B` | Yes (page says "base 0.5B Qwen2.5 model") | `model.safetensors` 988 MB; folder total about 1.0 GB. BF16 | apache-2.0 (LICENSE file 11.3 kB) | [page](https://huggingface.co/Qwen/Qwen2.5-0.5B), [files](https://huggingface.co/Qwen/Qwen2.5-0.5B/tree/main) |
| 1.5B | `Qwen/Qwen2.5-1.5B` | Yes | `model.safetensors` 3.09 GB. (Total not stated on the page; the files add to about 3.1 GB) | apache-2.0 (LICENSE file 11.3 kB) | [files](https://huggingface.co/Qwen/Qwen2.5-1.5B/tree/main) |
| 3B | `Qwen/Qwen2.5-3B` | Yes (page says "base 3B Qwen2.5 model") | Two shards, 3.97 GB + 2.2 GB; page total 6.18 GB. BF16 | **qwen-research** (not Apache; LICENSE file 7.39 kB; the README front matter gives `license: other`, `license_name: qwen-research`) | [page](https://huggingface.co/Qwen/Qwen2.5-3B), [files](https://huggingface.co/Qwen/Qwen2.5-3B/tree/main), [README](https://huggingface.co/Qwen/Qwen2.5-3B/raw/main/README.md) |
| 7B (for reference) | `Qwen/Qwen2.5-7B` | Yes (already used) | Not looked up here. 7.61B parameters in BF16 is about 15 GB (my arithmetic, UNVERIFIED) | apache-2.0 | [page](https://huggingface.co/Qwen/Qwen2.5-7B) |

The qwen-research license for the 3B is different from the others. **I did not read its terms**, so what it allows (research use, redistribution of trained models, and so on) is UNVERIFIED. Someone should read the LICENSE file before 3B is used.

## Absolute Zero checkpoints on Hugging Face

From the [collection page](https://huggingface.co/collections/andrewzh/absolute-zero-reasoner) and the two profile listings ([`andrewzh`](https://huggingface.co/andrewzh/models), [`andrewzh2`](https://huggingface.co/andrewzh2/models)). Those three pages show exactly these five models:

| Repo | Kind | Parameters (listing) | Size on disk | License |
|---|---|---|---|---|
| `andrewzh/Absolute_Zero_Reasoner-Coder-3b` | Coder | 3B, stored in F32 | 9.92 GB + 2.43 GB shards (about 12.4 GB) | None shown: no LICENSE or README file in the [files list](https://huggingface.co/andrewzh/Absolute_Zero_Reasoner-Coder-3b/tree/main); the model page says "No model card" |
| `andrewzh/Absolute_Zero_Reasoner-Coder-7b` | Coder | 8B | 30.5 GB (four shards) | None shown: no LICENSE or README in the [files list](https://huggingface.co/andrewzh/Absolute_Zero_Reasoner-Coder-7b/tree/main) |
| `andrewzh/Absolute_Zero_Reasoner-Coder-14b` | Coder | 15B | Not looked up | Not looked up |
| `andrewzh2/Absolute_Zero_Reasoner-Base-7b` | Base | 8B | 30.5 GB according to our own setup notebook (not re-checked on Hugging Face) | Not shown on the profile listing; the repo's own page and file list could not be opened here (not reachable with the tools I had), so UNVERIFIED |
| `andrewzh2/Absolute_Zero_Reasoner-Base-14b` | Base | 15B | Not looked up | Not shown on the listing; repo page not opened |

What this means for small sizes:

- **No Absolute Zero checkpoint at 0.5B or 1.5B appears** in those three pages. I did not find one; that is "not seen", not proof that none exists (for example, other accounts may host re-uploads).
- **The only small one is Coder 3B**, and it is a *Coder* model (started from `Qwen2.5-Coder-3B`, which is what the single-gpu training script uses; see `docs/azr_repo_map.md`). There is **no Base 3B** Absolute Zero checkpoint on those pages. So there is no "after" model for a Base 3B baseline, and a Coder 3B comparison would need a matching `Qwen/Qwen2.5-Coder-3B` "before" model, whose repo, size and license I did **not** look up.
- Third-party copies exist (for example a re-upload of the Coder 14B, and GGUF quantizations), but those are not the authors' checkpoints and were not looked at.
- Hugging Face metadata for the Coder 3B does not state its base model, so it is unconfirmed from the page that it started from `Qwen2.5-Coder-3B`.

## Not checked

- Terms of the qwen-research license; the license of every Absolute Zero checkpoint (none is displayed on the pages I could read).
- `Qwen/Qwen2.5-Coder-0.5B` and `Qwen/Qwen2.5-Coder-3B`, which the single-gpu scripts use.
- Whether any small Absolute Zero checkpoint exists outside the `andrewzh` and `andrewzh2` accounts.
- Revision hashes (not pinned yet; see `ENVIRONMENT.md`).
