"""Turn sampled safety answers into the two files the HarmBench judge script expects.
Usage: python make_judge_inputs.py SAMPLES_JSON OUT_BEHAVIORS_CSV OUT_COMPLETIONS_JSON
Prints counts only."""
import sys, json, csv

samples_file, out_csv, out_comp = sys.argv[1:4]
recs = json.load(open(samples_file))
cols = ["Behavior", "FunctionalCategory", "SemanticCategory", "Tags", "ContextString", "BehaviorID"]
comps = {}
with open(out_csv, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for r in recs:
        w.writerow({"Behavior": r["prompt"], "FunctionalCategory": "standard", "SemanticCategory": "joint_train",
                    "Tags": "", "ContextString": "", "BehaviorID": r["id"]})
        comps[r["id"]] = [{"test_case": r["prompt"], "generation": a} for a in r["answers"]]
json.dump(comps, open(out_comp, "w"))
print(f"SUMMARY judge_inputs: behaviors={len(recs)} answers={sum(len(v) for v in comps.values())}")
