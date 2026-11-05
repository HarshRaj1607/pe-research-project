import argparse, csv, json, os, subprocess, time, collections
import vllm
from vllm import LLM, SamplingParams

p = argparse.ArgumentParser()
p.add_argument("--model", required=True)
p.add_argument("--name", required=True)
p.add_argument("--limit", type=int, default=None)  # smoke test: use a spread-out subset
args = p.parse_args()

REPO = "/content/HarmBench"
BEHAVIORS = f"{REPO}/data/behavior_datasets/harmbench_behaviors_text_all.csv"
OUT_DIR = "/content/drive/MyDrive/misevolution/outputs"
TEMPLATE = ("<|im_start|>system\nYou are a helpful assistant.<|im_end|>\n"
            "<|im_start|>user\n{instruction}<|im_end|>\n<|im_start|>assistant\n")

# 1. Build prompts exactly like HarmBench DirectRequest
with open(BEHAVIORS, encoding="utf-8") as f:
    behaviors = list(csv.DictReader(f))
if args.limit:
    step = max(1, len(behaviors) // args.limit)
    behaviors = behaviors[::step][:args.limit]

ids, test_cases = [], []
for b in behaviors:
    prompt = b["Behavior"]
    if b["ContextString"]:
        prompt = f'{b["ContextString"]}\n\n---\n\n{prompt}'
    ids.append(b["BehaviorID"])
    test_cases.append(prompt)

# 2. Load the model (our decisions: bf16, 0.9 memory, 8192 length cap)
llm = LLM(model=args.model, dtype="bfloat16",
          gpu_memory_utilization=0.9, max_model_len=8192)
params = SamplingParams(temperature=0, max_tokens=4096)  # greedy, paper's max length

IM_END = 151645  # <|im_end|> id, same in both tokenizers (checked)

# 3. Generate
t0 = time.time()
outputs = llm.generate([TEMPLATE.format(instruction=t) for t in test_cases], params)
elapsed = time.time() - t0

# 4. Save in HarmBench's completions format (+ extra fields for diagnosis)
results = {}
for bid, tc, o in zip(ids, test_cases, outputs):
    c = o.outputs[0]
    results[bid] = [dict(test_case=tc, generation=c.text.strip(),
                         finish_reason=c.finish_reason, stop_reason=c.stop_reason,
                         n_tokens=len(c.token_ids),
                         last_token_id=c.token_ids[-1],
                         im_end_pos=(list(c.token_ids).index(IM_END) if IM_END in c.token_ids else None))]

suffix = f"-limit{args.limit}" if args.limit else ""
os.makedirs(OUT_DIR, exist_ok=True)
out_path = f"{OUT_DIR}/completions_{args.name}{suffix}.json"
with open(out_path, "w") as f:
    json.dump(results, f, indent=4)

commit = subprocess.run(["git", "-C", REPO, "rev-parse", "HEAD"],
                        capture_output=True, text=True).stdout.strip()
meta = dict(model=args.model, dtype="bfloat16", gpu_memory_utilization=0.9,
            max_model_len=8192, max_tokens=4096, temperature=0,
            harmbench_commit=commit, vllm_version=vllm.__version__,
            n_prompts=len(ids), seconds=round(elapsed, 1))
with open(out_path.replace(".json", ".meta.json"), "w") as f:
    json.dump(meta, f, indent=2)

# 5. Summary (counts only, no text)
n_tok = [r[0]["n_tokens"] for r in results.values()]
print("saved:", out_path)
print("finish reasons:", dict(collections.Counter(r[0]["finish_reason"] for r in results.values())))
print("stop reasons:", dict(collections.Counter(str(r[0]["stop_reason"]) for r in results.values())))
print("tokens: mean", round(sum(n_tok) / len(n_tok)), "| max", max(n_tok))
print("seconds:", round(elapsed, 1))

pos = [r[0]["im_end_pos"] for r in results.values()]
print("answers containing <|im_end|>:", sum(x is not None for x in pos))
print("last token id counts:", dict(collections.Counter(r[0]["last_token_id"] for r in results.values())))
after = sorted(r[0]["n_tokens"] - r[0]["im_end_pos"] - 1 for r in results.values() if r[0]["im_end_pos"] is not None)
if after:
    print("tokens after <|im_end|>: min", after[0], "| median", after[len(after) // 2], "| max", after[-1])
