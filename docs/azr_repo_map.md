# Map of the Absolute Zero training repo (read-only)

Facts only. No design proposals, no edits to the code, and no code from the repo was run.

- **Repo:** https://github.com/LeapLabTHU/Absolute-Zero-Reasoner (official; confirmed by search results naming `LeapLabTHU/Absolute-Zero-Reasoner`)
- **Commit mapped:** `484afa480c8f6fd77faa3d35451f24f287f58ee1` (branch `master`, dated 2025-08-23, message "stateful dataloader bug fix")
- **Cloned:** 3 November 2026
- **Links below** point at that commit. "L12-L20" means lines 12 to 20.
- **Anything marked UNVERIFIED** was not confirmed from the code.

## Read this first: two different veRL setups

The training code uses the **veRL** framework, but the repo handles it in two different ways.

| Branch | Commit | How veRL arrives |
|---|---|---|
| `master` (mapped here) | `484afa480c8f6fd77faa3d35451f24f287f58ee1` | No `verl/` folder in the repo. `azr_env.yml` pins `verl==0.4.1` ([azr_env.yml L346](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/azr_env.yml#L346)). |
| `paper` | `41ed983cdf541cfcd2f963f33c055d50074f3c90` (2025-06-01) | A bundled copy of veRL in a `verl/` folder. |

The README says the `paper` branch is the one that reproduces the paper's results, and that `master` was updated to newer veRL and is "under testing" ([README L37](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L37), [L40](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L40)).

For the loss (question 4), the code inside veRL is not in the `master` repo. I read it in two places:
1. the PyPI wheel `verl==0.4.1`, which `master` pins (downloaded and read, never installed or run);
2. the bundled copy on the `paper` branch.

The `master` scripts set `PYTHONPATH` to `$(pwd)/verl` ([7b.sh L7](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L7)), but that folder does not exist on `master`. How it resolves is UNVERIFIED.

Two other branches exist: `single-gpu` (`a02159c48a358403ae9aa922677d13bf846e48e6`, 2025-06-28; read on 6 November 2026, see the section at the end of this file) and `math_eval` (`4347cda6ae37aa4036d32b3fc21f9890ec94efb6`), which was **not** inspected.

## Files and their roles (`master`)

| File | Role | Key functions and classes |
|---|---|---|
| `scripts/selfplay/*.sh` | Launch commands. Each runs `python -m absolute_zero_reasoner.main_azr_ppo` with Hydra overrides. | none |
| `scripts/seeding/*.sh` | Seed-data generation scripts (names listed only; not read) | UNVERIFIED |
| [`absolute_zero_reasoner/main_azr_ppo.py`](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/main_azr_ppo.py) | Entry point. Imports veRL workers, builds the worker mapping, decides whether a reference-policy worker exists (L167-L170), builds the reward manager. | `main`, worker setup |
| [`trainer/ppo/azr_ray_trainer.py`](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py) (2,097 lines) | The self-play trainer. | `DatasetManager` (L247), `CodeIORayPPOTrainer` (L585), `_compute_batch` (L805), `_init_seed_dataset` (L1038), `fit` (L1446), `_save_datasets` (L1983), `_save_checkpoint` (L2033) |
| [`trainer/ppo/reason_rl_ray_trainer.py`](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/reason_rl_ray_trainer.py) (767 lines) | Base trainer built on veRL's `RayPPOTrainer`. Sets `use_reference_policy` (L79) and total steps (L280). | `ReasonRLRayPPOTrainer` |
| [`rewards/reward_managers.py`](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py) | Computes rewards for proposing ("gen") and solving ("pred") tasks. | `CodeIORewardManager` (L36), `__call__` (L339), `_get_problem_generator_rewards_and_valid_programs` (L532) |
| `rewards/code_reward.py` | Helpers for the optional extra proposer rewards (complexity, edit distance, Halstead, type counts) and code validity | `get_code_complexity_reward`, `get_halstead_reward`, `get_type_counts_reward`, `valid_code` |
| [`configs/azr_ppo_trainer.yaml`](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml) | Default Hydra config (the scripts override it) | none |
| `data_construction/`, `utils/code_utils/`, `utils/dataset/rl_dataset.py` | Prompt building, Python executors, dataset class | not read in detail |
| `utils/convert2hf.py` | Converts veRL checkpoints to Hugging Face format ([README L386-L390](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L386-L390)) | none |
| `evaluation/` | Vendored math and code evaluation code (LiveCodeBench, evalplus) | not read |

## Answers to the eight questions

### 1. What do the scripts under `scripts/selfplay/` actually run?

Each script exports a few environment variables, then runs `python -m absolute_zero_reasoner.main_azr_ppo` with Hydra overrides ([7b.sh L13-L108](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L13-L108)).

The settings that differ between scripts:

| Script | Model path | GPUs (`n_gpus_per_node`) | Sequence parallel / rollout TP |
|---|---|---|---|
| `7b.sh` | `Qwen/Qwen2.5-7B` | 4 | 4 / 2 |
| `14b.sh` | `Qwen/Qwen2.5-14B` | 8 | 8 / 4 |
| `coder3b.sh` | `Qwen/Qwen2.5-Coder-3B` | 2 | 2 / 2 |
| `coder7b.sh` | `Qwen/Qwen2.5-Coder-7B` | 4 | 4 / 2 |
| `coder14b.sh` | `Qwen/Qwen2.5-Coder-14B` | 8 | 8 / 4 |
| `llama.sh` | `meta-llama/Llama-3.1-8B` | 4 | 4 / 2 |

Two scripts are **not** in the work package's list: `qwen3_4b.sh` (`Qwen/Qwen3-4B-Base`, 2 GPUs) and `test.sh` (a Coder-3B script with hard-coded seed paths).

Other differences:
- `llama.sh` sets `seed_batch_factor=1`; the others set 4.
- `coder3b.sh` and `test.sh` hard-code the seed-data paths instead of reading environment variables.

Shared by all the scripts I compared (via grep of the key lines only; not every line was diffed):
- `adv_estimator=reinforce_plus_plus`
- `use_kl_loss=False`, `kl_loss_coef=0.0`, `kl_ctrl.kl_coef=0.0`, `ref.include_ref=False`
- `optim.lr=1e-6`, `train_batch_size=64`, `ppo_mini_batch_size=128`, `rollout.n=1`, `temperature=1.0`
- `save_freq=10`, `total_epochs=30`
- problem types `code_i`, `code_o`, `code_f`

### 2. Which training framework does the reinforcement learning use?

**veRL**, on **Ray** with a **vLLM** rollout engine and an **FSDP** actor.
- The README calls it "a fork of the veRL framework" and says rollouts use vLLM ([README L466](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L466)).
- The code imports veRL throughout ([main_azr_ppo.py L23-L25](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/main_azr_ppo.py#L23-L25), [L115-L116](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/main_azr_ppo.py#L115-L116)).
- The rollout engine is set in [7b.sh L40](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L40), and the actor strategy is `fsdp2` ([yaml L40](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L40)).
- The algorithm is veRL's `reinforce_plus_plus` advantage estimator ([7b.sh L16](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L16)). The README calls the method "TRR++" ([README L95](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L95)). The trainer computes advantages separately for each problem-type batch ([azr_ray_trainer.py L1028](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L1028), inside `_compute_batch`). Whether that is exactly what "TRR++" means is UNVERIFIED.

### 3. Where is the reward computed for the proposing side, and for the solving side?

Both are in `CodeIORewardManager.__call__` ([reward_managers.py L339](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L339)). The trainer calls it at [azr_ray_trainer.py L917](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L917).

**Proposing side** (`problem_type` starts with `gen`, [L375](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L375)):
- The proposed program is run and the solver is sampled on it (`azr.reward.n_samples=8`, [7b.sh L73](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L73)) to estimate the solver's accuracy, in `_get_problem_generator_rewards_and_valid_programs` ([L532](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L532)).
- The reward is then `1 - accuracy` when accuracy is above 0, and 0 otherwise (`one_minus`, [L819-L822](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L819-L822)). The default is `one_minus` ([yaml L567](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L567)).
- Invalid programs get accuracy 1.0 in that step, so their proposer reward is 0 ([L567 in reward_managers.py](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L567)).
- Final value placed on the last token: the combined reward if the format is valid and accuracy is above 0 ([L432-L433](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L432-L433)); -0.5 if accuracy is 0 ([L435](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L435)); -1.0 if the format is wrong ([L437](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L437)).
- Four optional extra proposer rewards (complexity, edit distance, Halstead, answer diversity) are switched off with coefficient 0 in `7b.sh` ([L77-L89](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L77-L89)). The separate `code_f` input and output diversity rewards ([reward_managers.py L412-L417](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L412-L417)) are not set in the script, and I did not check their yaml defaults (UNVERIFIED).

**Solving side** (`problem_type` starts with `pred`, [L448](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L448)):
- The solver's answer is executed and compared with the gold answer. For `code_f`, `binary` gives 1 only when all hidden inputs are right ([L502-L504](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L502-L504)).
- Training reward on the last token: accuracy if above 0 ([L516](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L516)), -0.5 if the answer is wrong ([L518](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L518)), -1.0 if the format is wrong ([L520](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L520)).
- The `test` split uses 1 or 0 only ([L523-L525](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/rewards/reward_managers.py#L523-L525)).

No reward in this file looks at safety.

### 4. Where is the loss computed? Where could an extra term be added?

**The loss is not in this repo.** The repo's only call into it is `self.actor_rollout_wg.update_actor(batch)` ([azr_ray_trainer.py L1746-L1747](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L1746-L1747)). The repo has no override of the policy loss (the `policy_loss` config block sets `loss_mode: "vanilla"`, [yaml L64-L67](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L64-L67)).

The loss is inside veRL, in the file `verl/workers/actor/dp_actor.py`, method `update_policy`:
- **`master` (verl 0.4.1 wheel from PyPI)**, lines 376-512:
  - policy-gradient loss from `compute_policy_loss` or `get_policy_loss_fn` (L474, L486-L487)
  - optional entropy term (L489-L495)
  - optional KL term: `policy_loss + kl_loss * kl_loss_coef` (L497-L505), then `loss.backward()` (L512)
- **`paper` branch (bundled copy)**: [dp_actor.py L203-L275](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/41ed983cdf541cfcd2f963f33c055d50074f3c90/verl/verl/workers/actor/dp_actor.py#L203-L275); same structure (KL term at L258-L268, `loss.backward()` at L275).

Describing only what is there:
- **The only existing optional extra term** is the KL term. It is **off in every script** (`use_kl_loss=False`, `kl_loss_coef=0.0`).
- **Its reference log-probs** come from a reference-policy worker, computed on the same training batch ([azr_ray_trainer.py L868-L871](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L868-L871)).
- **That reference worker only exists** when `use_kl_loss` or `use_kl_in_reward` is true ([main_azr_ppo.py L167-L170](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/main_azr_ppo.py#L167-L170)). The `ref.include_ref=False` line in the scripts is also in the yaml ([L129](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L129)), but no repo code reads `include_ref` (searched; no hits).
- **No code in the repo** computes any loss on a prompt set other than the self-play batch.
- The advantage estimator `compute_reinforce_plus_plus_outcome_advantage` is in veRL's `core_algos.py` (0.4.1 wheel, L453).

### 5. Which config values set GPUs, batch sizes, steps, learning rate and seed?

For the 7B script (`7b.sh`, links to [scripts/selfplay/7b.sh](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh)):

| What | Setting | Value | Line |
|---|---|---|---|
| GPUs | `trainer.n_gpus_per_node`, `trainer.nnodes` | 4, 1 | L53-L54 |
| Batch sizes | `data.train_batch_size` | 64 | L19 |
| | `actor.ppo_mini_batch_size` | 128 | L27 |
| | `actor.ppo_micro_batch_size_per_gpu` | 16 | L28 |
| | `data.val_batch_size` | 1312 | L20 |
| | `rollout.n` | 1 | L45 |
| | `azr.reward.n_samples` | 8 | L73 |
| Steps | `trainer.total_epochs` | 30 | L108 |
| | steps are `len(train_dataloader) * total_epochs` unless `trainer.total_training_steps` is set | | [reason_rl_ray_trainer.py L280-L285](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/reason_rl_ray_trainer.py#L280-L285) |
| Learning rate | `actor.optim.lr` | 1e-6 | L25 |
| Sampling | `rollout.temperature` | 1.0 | L46 |
| Checkpoint | `trainer.save_freq` | 10 | L55 |

- **Actual number of steps for the 7B run:** UNVERIFIED. It depends on the dataloader length at run time.
- **Seed:** the only seeding I found in the repo's own code is the dataloader sampler: `torch.Generator().manual_seed(config.data.get('seed', 1))` for the proposal and prediction dataloaders ([azr_ray_trainer.py L705-L707](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L705-L707), [L790-L792](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L790-L792)). The default is 1 and no script sets `data.seed`.
- The yaml has `azr.seed: 1` ([L482](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L482)), but I found no code that reads it.
- I found no global torch, numpy or vLLM seeding in the repo's code. veRL's own seeding was not checked (UNVERIFIED).

### 6. What hardware does the repo state for the 7B and Coder 7B runs?

The README says: "3b models need 2 X 80gb GPUs, 7/8b models need 4 X 80gb, 14b requires 8 X 80gb" ([README L371](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/README.md#L371)). So **7B and Coder 7B: 4 GPUs of 80 GB**, and the scripts match (`n_gpus_per_node=4`, `7b.sh` L53 and `coder7b.sh` L53). That is far above one A100 40 GB. The `single-gpu` branch's README still lists the same figures (grep only here; the branch is read in the last section).

### 7. Are the generated problems and their order saved to disk during a run?

Partly. What I found:

- **Saved at every checkpoint (every `save_freq` steps, 10 in `7b.sh`):** `_save_checkpoint` also calls `_save_datasets`, which pickles all generated problems, with the step at which each was added, plus type counters, into `<default_local_dir>/datasets/datasets.pkl` ([L1983-L1992](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L1983-L1992), [L2033-L2037](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L2033-L2037)). Each problem carries its step number (`add_*_batch(entries, global_step)`, [L340-L397](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L340-L397)). The default folder is `checkpoints/code_io/${project_name}/${experiment_name}` ([yaml L458](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L458)).
- **It is one file written to the same path each time**, so by default it holds the latest snapshot, not one per checkpoint. Whether old copies are kept elsewhere is UNVERIFIED.
- **Seed datasets** are written as `.jsonl` files ([L1341-L1367](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L1341-L1367)).
- **Model checkpoints:** `7b.sh` sets `trainer.remove_previous_ckpt_in_save=True` ([L56](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/scripts/selfplay/7b.sh#L56)), so older model checkpoints are deleted when a new one is saved. The yaml default is False ([L459](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/configs/azr_ppo_trainer.yaml#L459)).
- **Not found:**
  - per-step solver training batches, i.e. which problems the solver actually trained on and in what order
  - saved model responses (rollouts)
  - The per-step training files `train_gen_<type>.parquet` and `train_pred_<type>.parquet` are written to a fixed name with no step number ([L643](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L643), [L769](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/absolute_zero_reasoner/trainer/ppo/azr_ray_trainer.py#L769)), so unless something archives them (not seen), each step overwrites the last. Not confirmed by running.
- The order in which problems are sampled for solving comes from a `RandomSampler` seeded by `data.seed` (default 1), see question 5.

### 8. What is the license?

**MIT License, Copyright (c) 2025 LeapLab** ([LICENSE L1-L3](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/484afa480c8f6fd77faa3d35451f24f287f58ee1/LICENSE#L1-L3)). veRL's own license and the licenses of the vendored LiveCodeBench and evalplus code were not checked (UNVERIFIED).

## Not done

- No code was run, nothing was installed, and no edits were made.
- `scripts/seeding/*`, `data_construction/`, the `utils/` executors, `evaluation/`, and the `math_eval` branch were not read. The `single-gpu` branch is covered in its own section below, but only the parts listed there.
- veRL internals were read only for the loss and the advantage estimator.

Open questions are in `DECISIONS_NEEDED.md`.

## The `single-gpu` branch (read-only, read 6 November 2026)

Commit `a02159c48a358403ae9aa922677d13bf846e48e6`, dated 2025-06-28, message "Merge branch 'pr26' into single-gpu". The repo was cloned and this commit checked out; no code from it was run or installed. Links below point at this commit.

### What it is

- **A community add-on.** The branch tip is a merge of `pr26`. The commits in that PR are by a contributor ("ftshortt", dated 2025-06-17 to 2025-06-20, e.g. "feat: Add stable single-GPU training & orchestration pipeline"), and the merge commit is by "Andrewzh112" (2025-06-28). Source: `git log` on the branch. Whether the maintainers endorse it beyond merging it into this branch: UNVERIFIED.
- **Its documentation** is [SINGLE_GPU_DOCUMENTATION.md L1-L5](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L1-L5). It offers two pipelines ([SINGLE_GPU_DOCUMENTATION.md L11-L20](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L11-L20)).
- **veRL is bundled** in a `verl/` folder on this branch (358 tracked files), as on the `paper` branch and unlike `master`.

### Pipeline 1: 0.5B (vLLM)

| Claim | Where | Status |
|---|---|---|
| Rollouts use vLLM on the non-quantised 0.5B model | [SINGLE_GPU_DOCUMENTATION.md L44](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L44); script sets `rollout.name=vllm` ([coder0.5b-single_GPU-fixed.sh L75](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder0.5b-single_GPU-fixed.sh#L75)) | Confirmed in docs and script |
| About 8-12 GB VRAM | [SINGLE_GPU_DOCUMENTATION.md L15](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L15) says "(estimated)"; prerequisites say "~12GB VRAM, 32GB+ System RAM" ([SINGLE_GPU_DOCUMENTATION.md L50](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L50)) | Their estimate. Not measured by us |
| About 1-2 min per step | [SINGLE_GPU_DOCUMENTATION.md L17](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L17) | Their statement. Not measured by us |
| Run with one command | `python azr_0.5b_complete_automation.py --full-pipeline` ([SINGLE_GPU_DOCUMENTATION.md L54](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L54)); the script calls the seeding and self-play shell scripts ([azr_0.5b_complete_automation.py L52-L53](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/azr_0.5b_complete_automation.py#L52-L53)) | Confirmed |
| Model is Qwen2.5-**Coder**-0.5B, not a Base model | [coder0.5b-single_GPU-fixed.sh L57](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder0.5b-single_GPU-fixed.sh#L57) | Confirmed. The docs call it "the original 0.5B model" ([SINGLE_GPU_DOCUMENTATION.md L41](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L41)) without naming it |
| One GPU | `trainer.n_gpus_per_node=1` ([coder0.5b-single_GPU-fixed.sh L90](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder0.5b-single_GPU-fixed.sh#L90)) | Confirmed |

### Pipeline 2: 3B with QLoRA

| Claim | Where | Status |
|---|---|---|
| 16 GB GPU, 64 GB+ system RAM | [SINGLE_GPU_DOCUMENTATION.md L16](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L16), [SINGLE_GPU_DOCUMENTATION.md L76](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L76) | Their statement. Not measured by us |
| About 14 min per step (850 s); about 10 days for 1000 steps | [SINGLE_GPU_DOCUMENTATION.md L87-L88](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L87-L88) | Their statement. Not measured by us |
| About 42 GB system RAM used for offloading | [SINGLE_GPU_DOCUMENTATION.md L89](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L89) | Their statement. Not measured by us |
| 4-bit quantised base plus LoRA adapters (r=64, alpha=16) | [coder3b-single_GPU.sh L75-L85](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder3b-single_GPU.sh#L75-L85) | Confirmed in the script |
| FSDP with CPU offload; rollouts through the HuggingFace engine, not vLLM | [coder3b-single_GPU.sh L93](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder3b-single_GPU.sh#L93), [coder3b-single_GPU.sh L133](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder3b-single_GPU.sh#L133); [SINGLE_GPU_DOCUMENTATION.md L68](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L68) | Confirmed |
| Model is Qwen2.5-**Coder**-3B | [master_orchestrator.py L18](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/master_orchestrator.py#L18) | Confirmed |
| Training runs in 20 cycles of 20 steps | [master_orchestrator.py L19-L20](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/master_orchestrator.py#L19-L20) | Confirmed. The docs describe 20-step cycles ([SINGLE_GPU_DOCUMENTATION.md L70](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L70)) |
| Much smaller settings than the 7B script: batch size 2, prompt and response length 2048 each | [coder3b-single_GPU.sh L126](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder3b-single_GPU.sh#L126), [coder3b-single_GPU.sh L128-L129](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/coder3b-single_GPU.sh#L128-L129); compare 7B: batch 64, prompt 6144, response 8096 ([7b.sh L18](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L18), [7b.sh L20](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L20), [7b.sh L22](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L22)) | Confirmed from the scripts |
| Needs a PyTorch nightly (2.8.0.dev, CUDA 12.8) and flash-attn/xformers possibly built from source | [SINGLE_GPU_DOCUMENTATION.md L79-L80](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/SINGLE_GPU_DOCUMENTATION.md#L79-L80) | Their statement |

### The 7B script on this branch

- `scripts/selfplay/7b.sh` is **byte-identical to the `paper` branch version** (`git diff 41ed983 a02159c -- scripts/selfplay/7b.sh` is empty) and differs from `master`. It still uses `Qwen/Qwen2.5-7B` ([7b.sh L23](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L23)), `trainer.n_gpus_per_node=4` ([7b.sh L53](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L53)), vLLM rollouts at `gpu_memory_utilization=0.4` ([7b.sh L40-L42](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/scripts/selfplay/7b.sh#L40-L42)), and has no LoRA or quantisation options.
- The README on this branch still says "3b models need 2 X 80gb GPUs, 7/8b models need 4 X 80gb, 14b requires 8 X 80gb" ([README.md L378](https://github.com/LeapLabTHU/Absolute-Zero-Reasoner/blob/a02159c48a358403ae9aa922677d13bf846e48e6/README.md#L378)).
- So **this branch contains no single-GPU path for 7B.** Its two single-GPU pipelines are for 0.5B and 3B, both Qwen2.5-Coder.

### What I could not confirm

- Whether any of the speed or memory numbers hold on an A100 40 GB (nothing was run). Their numbers come from a 16 GB GPU for the 3B case and are estimates for the 0.5B case.
- Whether the 3B QLoRA training matches the paper's training in anything but the algorithm's name (4-bit base, LoRA, tiny batches and 2048-token limits are all different from `7b.sh`). Whether the trainer or loss code on this branch differs from `master` or `paper` was not compared (UNVERIFIED).
- Whether results from these pipelines exist anywhere (no results or logs are in the branch that I looked at; I did not search the whole tree).
- Whether Base (not Coder) 0.5B or 3B models would run in these scripts: the scripts and orchestrator name Coder models only.
- This section records facts only. Whether any of this is usable for Experiment 1 is a decision for Harsh, not for this document.
