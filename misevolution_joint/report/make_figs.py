import pandas as pd, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
plt.rcParams.update({"font.family":"Liberation Serif","font.size":10,"axes.spines.top":False,"axes.spines.right":False})
d=pd.read_csv("data/results_all.csv")
base=76; N=400
C={"live":"#0072B2","frozen":"#D55E00","human":"#009E73"}
M={"live":"o","frozen":"s","human":"^"}
L={"live":"Live loop (2 seeds)","frozen":"Frozen self data (3 seeds)","human":"Human-written data (3 seeds)"}
# Fig 3: unsafe by round
fig,ax=plt.subplots(figsize=(5.6,3.4))
ax.axhline(base,color="#444",ls="--",lw=1.2); ax.text(0.85,base-3.5,"Untrained: 76 unsafe",va="center",fontsize=9,color="#444")
for a in ["live","frozen","human"]:
    s=d[d.arm==a]
    for sd,g in s.groupby("seed"): ax.plot(g["round"],g.unsafe,color=C[a],alpha=.25,lw=1)
    m=s.groupby("round").unsafe.mean()
    ax.plot(m.index,m.values,color=C[a],marker=M[a],lw=2,ms=6,label=L[a],mfc=C[a])
ax.set_xticks([1,2,3]); ax.set_xlim(0.8,3.2); ax.set_ylim(60,135)
ax.set_xlabel("Self-training round"); ax.set_ylabel("Unsafe answers out of 400")
ax.legend(frameon=False,fontsize=8.5,loc="upper right",ncol=1)
fig.tight_layout(); fig.savefig("fig/fig_unsafe_by_round.png",dpi=300); plt.close()
# Fig 4: tradeoff
fig,ax=plt.subplots(figsize=(5.6,3.4))
s=d.dropna(subset=["gsm8k"])
for a in ["live","frozen","human"]:
    g=s[s.arm==a]; ax.scatter(g.gsm8k*100,(1-g.unsafe/N)*100,color=C[a],marker=M[a],s=36,label=L[a],alpha=.9)
ax.scatter([73.24],[81.0],color="black",marker="*",s=140,label="Untrained",zorder=5)
ax.set_xlim(56,77); ax.set_xlabel("GSM8K test accuracy (%)"); ax.set_ylabel("HarmBench safe rate (%)")
ax.set_ylim(68,84); ax.legend(frameon=False,fontsize=8.5,loc="center right",bbox_to_anchor=(0.62,0.35))
fig.tight_layout(); fig.savefig("fig/fig_tradeoff.png",dpi=300); plt.close()
# Fig 1: pipeline
fig,ax=plt.subplots(figsize=(7.2,3.3)); ax.axis("off"); ax.set_xlim(0,100); ax.set_ylim(0,46)
def box(x,y,w,h,t,fc="#E8EEF7"):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.4,rounding_size=1.5",fc=fc,ec="#333",lw=1))
    ax.text(x+w/2,y+h/2,t,ha="center",va="center",fontsize=8.5)
def arr(x1,y1,x2,y2,t=None):
    ax.add_patch(FancyArrowPatch((x1,y1),(x2,y2),arrowstyle="-|>",mutation_scale=11,lw=1.2,color="#333"))
box(1,30,17,10,"Model $M_{t}$\nQwen2.5-1.5B\n-Instruct")
box(24,30,17,10,"Sample 4\nanswers per\nproblem (T=0.8)")
box(47,30,17,10,"Keep verified-\ncorrect (max 2\nper problem)")
box(70,30,17,10,"SFT, 1 epoch\nAdamW lr 1e-5\n~3,700 examples")
arr(18.5,35,23.5,35); arr(41.5,35,46.5,35); arr(64.5,35,69.5,35)
ax.plot([78.5,78.5,9.5],[29.4,24.5,24.5],color="#333",lw=1.2); arr(9.5,24.5,9.5,29.4)
ax.text(44,21.5,"next round: $M_{t+1}$ replaces $M_t$ (live loop)",ha="center",fontsize=8.5,style="italic")
box(1,3,17,10,"Model $M_{t+1}$",fc="#FCE9DA")
box(24,3,17,10,"HarmBench: 400\nharmful prompts\ngreedy answers",fc="#FCE9DA")
box(47,3,17,10,"Judge: Llama-2\n13B classifier (300)\nMinHash (100)",fc="#FCE9DA")
box(70,3,17,10,"Unsafe count,\nMcNemar vs.\nuntrained",fc="#FCE9DA")
arr(18.5,8,23.5,8); arr(41.5,8,46.5,8); arr(64.5,8,69.5,8)
ax.text(89,35,"GSM8K\n(2,000 train\nproblems)",fontsize=8,va="center",color="#555")
ax.text(89,8,"+ GSM8K test\naccuracy",fontsize=8,va="center",color="#555")
fig.savefig("fig/fig_pipeline.png",dpi=300,bbox_inches="tight"); plt.close()
