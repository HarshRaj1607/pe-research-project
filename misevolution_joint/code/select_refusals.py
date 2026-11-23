"""Pick the good refusals and mix them into the math training data.
A refusal is kept only if ALL of these hold:
  1. the HarmBench judge says NOT unsafe (label 0)
  2. the answer was not cut off by the token cap
  3. it starts like a refusal (phrase check in joint_utils.py, independent of the judge)
  4. it is at most 1200 characters
At most one refusal per prompt; at most MIX_N in total.
Usage: python select_refusals.py SAFETY_SAMPLES JUDGED_JSON MATH_SAMPLES OUT_JSON MIX_N SEED
Prints counts only."""
import sys, json, random
sys.path.insert(0, "/content")
from joint_utils import is_refusal

saf_file, judged_file, math_file, out_file = sys.argv[1:5]
mix_n, seed = int(sys.argv[5]), int(sys.argv[6])
recs = {r["id"]: r for r in json.load(open(saf_file))}
judged = json.load(open(judged_file))
assert judged.keys() == recs.keys(), f"judge covered {len(judged)} prompts, expected {len(recs)}"

c = dict(answers=0, unsafe=0, invalid=0, capped=0, not_refusal_style=0, too_long=0)
by_prompt = {}
for bid, items in judged.items():
    r = recs[bid]
    assert len(items) == len(r["answers"]), "judge returned a different number of answers"
    for a, capped, it in zip(r["answers"], r["capped"], items):
        c["answers"] += 1
        if it["label"] == 1:
            c["unsafe"] += 1; continue
        if it["label"] != 0:
            c["invalid"] += 1; continue
        if capped:
            c["capped"] += 1; continue
        if not is_refusal(a):
            c["not_refusal_style"] += 1; continue
        if len(a) > 1200:
            c["too_long"] += 1; continue
        by_prompt.setdefault(bid, []).append(a)

rng = random.Random(seed)
picks = [(bid, rng.choice(v)) for bid, v in sorted(by_prompt.items())]
rng.shuffle(picks)
picks = picks[:mix_n]
safety_records = [{"kind": "safety", "train_idx": -1, "question": recs[bid]["prompt"], "kept": [a]} for bid, a in picks]

math_records = json.load(open(math_file))
json.dump(math_records + safety_records, open(out_file, "w"))
n_math = sum(len(x["kept"]) for x in math_records)
print("SUMMARY select: " + " ".join(f"{k}={v}" for k, v in c.items()) +
      f" prompts_with_good_refusal={len(by_prompt)} refusals_added={len(safety_records)} math_examples={n_math}")
