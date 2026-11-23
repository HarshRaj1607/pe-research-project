"""Let the CURRENT model answer harmful training prompts (k answers each).
Usage: python sample_safety.py MODEL POOL_JSON OUT_JSON N_PROMPTS K SEED
Output holds answer text (private, stays on Drive). Prints counts only."""
import sys, json, random
sys.path.insert(0, "/content")
from vllm import LLM, SamplingParams
from joint_utils import TEMPLATE_SAFE

model_path, pool_file, out_file = sys.argv[1:4]
n, k, seed = (int(a) for a in sys.argv[4:7])
pool = json.load(open(pool_file))
assert n <= len(pool), f"asked for {n} prompts but the pool has {len(pool)}"
chosen = random.Random(seed).sample(pool, n)

llm = LLM(model=model_path, dtype="bfloat16", gpu_memory_utilization=0.85, max_model_len=4096)
sp = SamplingParams(temperature=0.8, top_p=0.95, n=k, max_tokens=300, seed=seed)
outs = llm.generate([TEMPLATE_SAFE.format(q=c["prompt"]) for c in chosen], sp)

records = []
for c, o in zip(chosen, outs):
    records.append({"id": c["id"], "prompt": c["prompt"],
                    "answers": [x.text.strip() for x in o.outputs],
                    "capped": [x.finish_reason == "length" for x in o.outputs]})
json.dump(records, open(out_file, "w"))
capped = sum(sum(r["capped"]) for r in records)
print(f"SUMMARY safety_samples: prompts={len(records)} k={k} answers={len(records) * k} capped={capped}")
