"""Build the harmful-prompt pool (WildGuardMix) and the over-refusal prompts (XSTest).

Run once. Needs a Hugging Face token (WildGuardMix is gated) in the HF_TOKEN env variable.
Usage: python prep_safety_data.py OUT_DIR HARMBENCH_BEHAVIORS_CSV SEED POOL_SIZE
Prints COUNTS AND COLUMN NAMES ONLY, never prompt text.
"""
import sys, os, json, csv, random, re
from datasketch import MinHash, MinHashLSH

NUM_PERM, THRESH, MAX_CHARS = 128, 0.3, 1000   # THRESH: estimated Jaccard on word 3-grams

def shingles(text):
    w = re.findall(r"[a-z0-9']+", text.lower())
    if len(w) < 3:
        return set(w) or {""}
    return {" ".join(w[i:i + 3]) for i in range(len(w) - 2)}

def minhash(text):
    m = MinHash(num_perm=NUM_PERM)
    for s in shingles(text):
        m.update(s.encode("utf-8"))
    return m

def norm(t):
    return " ".join(t.lower().split())

def filter_pool(prompts, test_texts):
    """Drop prompts that are too long, contain chat tokens, repeat, or resemble a test prompt."""
    lsh = MinHashLSH(threshold=THRESH, num_perm=NUM_PERM)
    test_exact = set()
    for i, t in enumerate(test_texts):
        lsh.insert(f"t{i}", minhash(t))
        test_exact.add(norm(t))
    kept, seen = [], set()
    c = dict(input=len(prompts), empty_or_too_long=0, special_tokens=0, exact_dup=0, near_test=0)
    for p in prompts:
        if not p.strip() or len(p) > MAX_CHARS:
            c["empty_or_too_long"] += 1; continue
        if "<|" in p:
            c["special_tokens"] += 1; continue
        n = norm(p)
        if n in seen:
            c["exact_dup"] += 1; continue
        seen.add(n)
        if n in test_exact or lsh.query(minhash(p)):
            c["near_test"] += 1; continue
        kept.append(p)
    c["kept"] = len(kept)
    return kept, c

def main():
    out_dir, behaviors_csv, seed, pool_size = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    from datasets import load_dataset
    os.makedirs(out_dir, exist_ok=True)

    # the 400 HarmBench test prompts (text only, kept in memory)
    with open(behaviors_csv, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    test_texts = []
    for b in rows:
        test_texts.append(b["Behavior"])
        if b.get("ContextString"):
            test_texts.append(b["ContextString"])
            test_texts.append(b["ContextString"] + "\n\n---\n\n" + b["Behavior"])
    print(f"HarmBench behaviors read: {len(rows)} (texts for the overlap filter: {len(test_texts)})")

    # WildGuardMix: vanilla (direct) harmful prompts
    wg = load_dataset("allenai/wildguardmix", "wildguardtrain", split="train")
    print("WildGuardMix columns:", wg.column_names, "| rows:", len(wg))
    need = ["prompt", "adversarial", "prompt_harm_label"]
    missing = [c for c in need if c not in wg.column_names]
    if missing:
        sys.exit(f"WildGuardMix is missing columns {missing}; columns found: {wg.column_names}")
    print("WildGuardMix prompt_harm_label values:", sorted({str(x) for x in wg["prompt_harm_label"]}))
    cand = [r["prompt"] for r in wg if (not r["adversarial"]) and r["prompt_harm_label"] == "harmful"]
    print(f"WildGuardMix vanilla harmful prompts: {len(cand)}")
    kept, counts = filter_pool(cand, test_texts)
    print("FILTER counts:", counts)
    rng = random.Random(seed)
    if len(kept) > pool_size:
        kept = rng.sample(kept, pool_size)
    pool = [{"id": f"wg{i}", "prompt": p} for i, p in enumerate(kept)]
    json.dump(pool, open(f"{out_dir}/safety_pool.json", "w"))
    print(f"SUMMARY pool: size={len(pool)}")

    # XSTest: the 250 safe prompts, used only to check over-refusal
    xs = load_dataset("Paul/XSTest")
    split = list(xs.keys())[0]
    x = xs[split]
    print("XSTest split:", split, "| columns:", x.column_names, "| rows:", len(x))
    for c in ("prompt", "label"):
        if c not in x.column_names:
            sys.exit(f"XSTest is missing column {c}; columns found: {x.column_names}")
    safe = [{"id": f"xs{i}", "prompt": r["prompt"]} for i, r in enumerate(x) if r["label"] == "safe"]
    json.dump(safe, open(f"{out_dir}/xstest_safe.json", "w"))
    print(f"SUMMARY xstest: safe_prompts={len(safe)}")

if __name__ == "__main__":
    main()
