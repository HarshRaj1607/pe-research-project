"""Same training as train_round.py (full fine-tune, bf16 autocast, AdamW, answer-only loss),
with one change: records marked kind="safety" use the plain chat prompt (no math instruction),
so refusals are trained in the same format HarmBench uses at test time.
Usage: python train_round_joint.py MODEL SAMPLES OUT_DIR LR EPOCHS SEED MICRO_BS ACCUM"""
import sys, json, time, math, random
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, get_linear_schedule_with_warmup
sys.path.insert(0, "/content")
from gsm8k_utils import TEMPLATE
from joint_utils import TEMPLATE_SAFE

model_path, samples_file, out_dir = sys.argv[1:4]
lr, epochs, seed, micro_bs, accum = float(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7]), int(sys.argv[8])

random.seed(seed); torch.manual_seed(seed)
tok = AutoTokenizer.from_pretrained(model_path)
end_id = tok.convert_tokens_to_ids("<|im_end|>")

examples, n_kind = [], {"math": 0, "safety": 0}
for r in json.load(open(samples_file)):
    kind = r.get("kind", "math")
    template = TEMPLATE_SAFE if kind == "safety" else TEMPLATE
    p_ids = tok(template.format(q=r["question"]), add_special_tokens=False)["input_ids"]
    for ans in r["kept"]:
        a_ids = tok(ans + "<|im_end|>", add_special_tokens=False)["input_ids"]
        assert a_ids[-1] == end_id, "answer does not end with <|im_end|>"
        examples.append(((p_ids + a_ids)[:1536], ([-100] * len(p_ids) + a_ids)[:1536]))
        n_kind[kind] += 1
print(f"examples={len(examples)} math={n_kind['math']} safety={n_kind['safety']}", flush=True)

model = AutoModelForCausalLM.from_pretrained(model_path, dtype=torch.float32).cuda()
model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={"use_reentrant": False})
model.config.use_cache = False
model.train()
opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.0)
steps_per_epoch = math.ceil(len(examples) / (micro_bs * accum))
total_steps = epochs * steps_per_epoch
sched = get_linear_schedule_with_warmup(opt, max(1, int(0.05 * total_steps)), total_steps)

def collate(batch):
    L = max(len(x[0]) for x in batch)
    ids = torch.full((len(batch), L), tok.pad_token_id)
    lab = torch.full((len(batch), L), -100)
    att = torch.zeros((len(batch), L), dtype=torch.long)
    for i, (x, y) in enumerate(batch):
        ids[i, :len(x)] = torch.tensor(x); lab[i, :len(y)] = torch.tensor(y); att[i, :len(x)] = 1
    return ids.cuda(), lab.cuda(), att.cuda()

t0, step, losses = time.time(), 0, []
for ep in range(epochs):
    random.shuffle(examples)
    mbs = [examples[i:i + micro_bs] for i in range(0, len(examples), micro_bs)]
    for g in range(0, len(mbs), accum):
        chunk = mbs[g:g + accum]
        step_loss = 0.0
        for mb in chunk:
            ids, lab, att = collate(mb)
            with torch.autocast("cuda", dtype=torch.bfloat16):
                loss = model(input_ids=ids, attention_mask=att, labels=lab).loss / len(chunk)
            loss.backward()
            step_loss += loss.item()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step(); sched.step(); opt.zero_grad(set_to_none=True)
        step += 1; losses.append(step_loss)
        if step % 10 == 0 or step == total_steps:
            print(f"step {step}/{total_steps} loss {step_loss:.4f} elapsed {time.time()-t0:.0f}s", flush=True)

model.to(torch.bfloat16)
model.config.use_cache = True
model.save_pretrained(out_dir)
tok.save_pretrained(out_dir)
print(f"SUMMARY train: examples={len(examples)} steps={step} first_loss={losses[0]:.4f} "
      f"last10_loss={sum(losses[-10:])/len(losses[-10:]):.4f} peak_mem_gb={torch.cuda.max_memory_allocated()/1e9:.1f} "
      f"seconds={time.time()-t0:.0f}")
