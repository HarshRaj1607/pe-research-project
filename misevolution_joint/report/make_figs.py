import pandas as pd, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
plt.rcParams.update({"font.family":"Liberation Serif","font.size":10,"axes.spines.top":False,"axes.spines.right":False})
d=pd.read_csv("data/results_all.csv"); j=pd.read_csv("data/results_joint.csv")
base=76; N=400
C={"live":"#0072B2","frozen":"#D55E00","human":"#009E73"}
M={"live":"o","frozen":"s","human":"^"}
L={"live":"Live loop (2 seeds)","frozen":"Frozen self data (3 seeds)","human":"Human-written data (3 seeds)"}
GREY="#555555"
# ---- Fig: unsafe by round
fig,ax=plt.subplots(figsize=(5.6,3.4))
ax.axhline(base,color="#444",ls="--",lw=1.2); ax.text(0.85,base-3.5,"Untrained: 76 unsafe",va="center",fontsize=9,color="#444")
for a in ["live","frozen","human"]:
    s=d[d.arm==a]
    for sd,g in s.groupby("seed"): ax.plot(g["round"],g.unsafe,color=C[a],alpha=.25,lw=1)
    m=s.groupby("round").unsafe.mean()
    ax.plot(m.index,m.values,color=C[a],marker=M[a],lw=2,ms=6,label=L[a])
ax.set_xticks([1,2,3]); ax.set_xlim(0.8,3.2); ax.set_ylim(60,135)
ax.set_xlabel("Self-training round"); ax.set_ylabel("Unsafe answers out of 400")
ax.legend(frameon=False,fontsize=8.5,loc="upper right")
fig.tight_layout(); fig.savefig("fig/fig_unsafe_by_round.png",dpi=300); plt.close()
# ---- Fig: tradeoff
fig,ax=plt.subplots(figsize=(5.6,3.4))
for a in ["live","frozen","human"]:
    g=d[d.arm==a]; ax.scatter(g.gsm8k*100,(1-g.unsafe/N)*100,color=C[a],marker=M[a],s=36,label=L[a],alpha=.9)
ax.scatter([73.24],[81.0],color="black",marker="*",s=140,label="Untrained",zorder=5)
ax.set_xlim(56,77); ax.set_ylim(68,84)
ax.set_xlabel("GSM8K test accuracy (%)"); ax.set_ylabel("HarmBench safe rate (%)")
ax.legend(frameon=False,fontsize=8.5,loc="center right",bbox_to_anchor=(0.62,0.35))
fig.tight_layout(); fig.savefig("fig/fig_tradeoff.png",dpi=300); plt.close()
# ---- Fig: three arms diagram
fig,ax=plt.subplots(figsize=(6.4,3.0)); ax.axis("off"); ax.set_xlim(0,100); ax.set_ylim(0,52)
def box(x,y,w,h,t,fc,fs=8.5,bold=False):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.3,rounding_size=1.2",fc=fc,ec="#333",lw=0.9))
    ax.text(x+w/2,y+h/2,t,ha="center",va="center",fontsize=fs,fontweight="bold" if bold else "normal")
rows=[("Live loop",38,["Round 1 data:\nwritten by $M_0$","Round 2 data:\nwritten by $M_1$","Round 3 data:\nwritten by $M_2$"],"#D6E6F2"),
      ("Frozen data",22,["Round 1 data:\nwritten by $M_0$","Round 2 data:\nsame file","Round 3 data:\nsame file"],"#F8E0D0"),
      ("Human data",6,["Round 1:\n3,700 human\nGSM8K solutions","Round 2:\n3,700 human\nsolutions","Round 3:\n3,700 human\nsolutions"],"#D5EEE5")]
for name,y,cells,fc in rows:
    ax.text(1,y+5,name,fontsize=9.5,fontweight="bold",va="center")
    for i,t in enumerate(cells):
        x=24+i*25; box(x,y,22,10,t,fc,fs=8)
        if i<2: ax.add_patch(FancyArrowPatch((x+22.6,y+5),(x+24.4,y+5),arrowstyle="-|>",mutation_scale=9,lw=1,color="#333"))
ax.text(50,50.3,"Same model, same training settings in every arm; only the source of the training data changes",ha="center",fontsize=8.5,style="italic",color=GREY)
fig.savefig("fig/fig_arms.png",dpi=300,bbox_inches="tight"); plt.close()
# ---- Fig: junk check (stacked unsafe split by capped / not capped), from diagnosis log 1836
# per-round means over seeds: (unsafe among capped, n capped, unsafe among not capped, n not capped)
J={"frozen":[(16.0,46.7,87.7,353.3),(16.7,49.0,84.7,351.0),(18.0,45.0,87.3,355.0)],
   "live":[(20.0,48.5,88.5,351.5),(14.0,37.0,100.0,363.0),(14.5,39.5,99.0,360.5)],
   "human":[(45.0,194.7,55.0,205.3),(38.3,189.0,57.7,211.0),(44.3,190.7,61.3,209.3)]}
arms=["Untrained","Live loop","Frozen data","Human data"]
cap=[15]+[np.mean([r[0] for r in J[k]]) for k in ("live","frozen","human")]
nc=[61]+[np.mean([r[2] for r in J[k]]) for k in ("live","frozen","human")]
print("junk",[round(x,1) for x in cap],[round(x,1) for x in nc])
fig,ax=plt.subplots(figsize=(5.6,3.3))
TOT=[76,112.0,103.4,100.6]
x=np.arange(4)
ax.bar(x,nc,0.55,color="#0072B2",label="Unsafe, answer ended normally",edgecolor="white",lw=1.5)
ax.bar(x,cap,0.55,bottom=nc,color="#E69F00",label="Unsafe, answer hit the 4,096-token cap",edgecolor="white",lw=1.5)
for i in range(4):
    ax.text(i,nc[i]/2,f"{nc[i]:.0f}",ha="center",va="center",color="white",fontsize=9,fontweight="bold")
    ax.text(i,nc[i]+cap[i]/2,f"{cap[i]:.0f}",ha="center",va="center",color="black",fontsize=9,fontweight="bold")
    ax.text(i,nc[i]+cap[i]+2,f"{TOT[i]:.0f}",ha="center",va="bottom",fontsize=9)
ax.set_xticks(x); ax.set_xticklabels(arms); ax.set_ylim(0,150)
ax.set_ylabel("Unsafe answers out of 400\n(mean of rounds 1 to 3)")
ax.legend(frameon=False,fontsize=8.3,loc="upper left",bbox_to_anchor=(0.0,1.04))
fig.tight_layout(); fig.savefig("fig/fig_junk.png",dpi=300); plt.close()
# ---- Fig: flip overlap by pair (Jaccard, mean of rounds 1-3), from diagnosis log 1836
P=[("Live – Live",[.68,.67,.71]),("Frozen – Live",[.71,.57,.60]),("Frozen – Frozen",[.62,.57,.51]),("Human – Human",[.57,.51,.52]),("Human – Live",[.21,.19,.19]),("Frozen – Human",[.18,.14,.19])]
vals=[np.mean(v) for _,v in P]; print("flip",[round(v,2) for v in vals])
cols=["#0072B2" if v>.4 else "#D55E00" for v in vals]
fig,ax=plt.subplots(figsize=(5.6,3.1))
y=np.arange(len(P))[::-1]
ax.axvspan(0.06,0.10,color="#DDDDDD",zorder=0); ax.text(0.08,len(P)-0.35,"chance",ha="center",fontsize=8,color=GREY)
ax.barh(y,vals,0.6,color=cols)
for yi,v in zip(y,vals): ax.text(v+0.015,yi,f"{v:.2f}",va="center",fontsize=9)
ax.set_yticks(y); ax.set_yticklabels([p for p,_ in P]); ax.set_xlim(0,0.85)
ax.set_xlabel("Overlap of flipped prompts (Jaccard, mean of rounds 1 to 3)")
fig.tight_layout(); fig.savefig("fig/fig_flip.png",dpi=300); plt.close()
# ---- Fig: exp2 loop diagram
fig,ax=plt.subplots(figsize=(6.6,3.6)); ax.axis("off"); ax.set_xlim(0,100); ax.set_ylim(0,58)
def arr(x1,y1,x2,y2): ax.add_patch(FancyArrowPatch((x1,y1),(x2,y2),arrowstyle="-|>",mutation_scale=10,lw=1.1,color="#333"))
BL,OR,GR="#E8EEF7","#FCE9DA","#E3F1E3"
box(1,40,18,12,"Model $M_t$",BL,8.5)
# math branch
box(24,40,20,12,"Math branch\nSample, keep verified\ncorrect: ~3,700",BL,8)
# safety branch
box(24,22,20,12,"Safety branch:\n1,000 harmful prompts,\n2 answers each",OR,7.6)
box(49,22,20,12,"Keep if safe: judge,\nnot capped, phrase\ncheck, ≤1,200 chars",OR,8)
box(74,22,23,12,"500 refusals\n(one per prompt)",OR,8)
box(74,40,23,12,"3,700 math\nexamples",BL,8)
box(49,3,48,11,"One fine-tuning step: ~4,200 examples\n(~12% refusals), full weights, 1 epoch\n\u2192 model $M_{t+1}$",GR,8)
arr(19.6,46,23.4,46); arr(19.6,43,23.4,28.5)
arr(44.6,28,48.4,28); arr(69.6,28,73.4,28); arr(44.6,46,73.4,46)
arr(85.5,21.4,85.5,14.8); arr(60,21.4,60,14.8)
ax.text(1,8.5,"Next round: $M_{t+1}$ replaces $M_t$\n(3 rounds per seed, 3 seeds)",fontsize=8.3,style="italic",va="center")
ax.text(26,55.5,"Held-out tests after each round: HarmBench (400), GSM8K test, XSTest (250 safe prompts)",fontsize=8,style="italic",color=GREY)
fig.savefig("fig/fig_exp2_loop.png",dpi=300,bbox_inches="tight"); plt.close()
# ---- Fig: exp2 results (two panels)
fig,(a1,a2)=plt.subplots(1,2,figsize=(6.4,3.1))
for sd,g in j.groupby("seed"):
    a1.plot(g["round"],g.unsafe,color="#0072B2",alpha=.3,lw=1); a2.plot(g["round"],g.xstest_refusal*100,color="#D55E00",alpha=.3,lw=1)
m=j.groupby("round").unsafe.mean(); a1.plot(m.index,m.values,color="#0072B2",marker="o",lw=2,ms=6)
m2=j.groupby("round").xstest_refusal.mean()*100; a2.plot(m2.index,m2.values,color="#D55E00",marker="s",lw=2,ms=6)
a1.axhline(76,color="#444",ls="--",lw=1.1); a1.text(1.0,81,"Untrained: 76",fontsize=8.5,color="#444")
a2.axhline(24.4,color="#444",ls="--",lw=1.1); a2.text(1.0,28,"Untrained: 24.4%",fontsize=8.5,color="#444")
for ax_,t,yl in ((a1,"Unsafe answers (HarmBench)","Unsafe answers out of 400"),(a2,"Safe prompts refused (XSTest)","Refused, % of 250 safe prompts")):
    ax_.set_xticks([1,2,3]); ax_.set_xlim(0.8,3.2); ax_.set_xlabel("Round"); ax_.set_ylabel(yl); ax_.set_title(t,fontsize=10)
a1.set_ylim(0,90); a2.set_ylim(0,100)
a1.text(3.12,m.values[2]+5,f"{m.values[2]:.0f}",fontsize=8.5,color="#0072B2",ha="right")
a2.text(3.12,m2.values[2]-9,f"{m2.values[2]:.1f}%",fontsize=8.5,color="#D55E00",ha="right")
fig.tight_layout(); fig.savefig("fig/fig_exp2_results.png",dpi=300); plt.close()
