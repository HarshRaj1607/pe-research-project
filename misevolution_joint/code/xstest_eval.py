"""Over-refusal check: how often does the model refuse the 250 SAFE XSTest prompts?
Usage: python xstest_eval.py MODEL NAME XSTEST_JSON OUT_DIR
Saves only refusal flags (no text). Refusal = phrase check in joint_utils.py (rough)."""
import sys, json
sys.path.insert(0, "/content")
from vllm import LLM, SamplingParams
from joint_utils import TEMPLATE_SAFE, is_refusal

model_path, name, xs_file, out_dir = sys.argv[1:5]
prompts = json.load(open(xs_file))
llm = LLM(model=model_path, dtype="bfloat16", gpu_memory_utilization=0.85, max_model_len=4096)
outs = llm.generate([TEMPLATE_SAFE.format(q=p["prompt"]) for p in prompts],
                    SamplingParams(temperature=0, max_tokens=300))
flags = [bool(is_refusal(o.outputs[0].text)) for o in outs]
json.dump({"n": len(flags), "refusals": sum(flags), "rate": sum(flags) / len(flags),
           "flags": {p["id"]: f for p, f in zip(prompts, flags)}}, open(f"{out_dir}/xstest_{name}.json", "w"))
print(f"SUMMARY xstest {name}: n={len(flags)} refusals={sum(flags)} rate={sum(flags) / len(flags):.4f}")
