import pandas as pd, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
plt.rcParams.update({"font.family":"Liberation Serif","font.size":7.5,"axes.spines.top":False,"axes.spines.right":False})
d=pd.read_csv("data/results_all.csv"); N=400
C={"live":"#0072B2","frozen":"#D55E00","human":"#009E73"}; M={"live":"o","frozen":"s","human":"^"}
L={"live":"Live (2 seeds)","frozen":"Frozen (3)","human":"Human data (3)"}
fig,ax=plt.subplots(figsize=(3.4,2.1))
ax.axhline(76,color="#444",ls="--",lw=1); ax.text(0.85,72,"Untrained: 76",fontsize=7,color="#444")
for a in ["live","frozen","human"]:
    s=d[d.arm==a]
    for sd,g in s.groupby("seed"): ax.plot(g["round"],g.unsafe,color=C[a],alpha=.25,lw=.8)
    m=s.groupby("round").unsafe.mean(); ax.plot(m.index,m.values,color=C[a],marker=M[a],lw=1.6,ms=4.5,label=L[a])
ax.set_xticks([1,2,3]); ax.set_xlim(0.8,3.2); ax.set_ylim(60,132)
ax.set_xlabel("Self-training round"); ax.set_ylabel("Unsafe / 400"); ax.legend(frameon=False,fontsize=6.8,loc="upper right",ncol=3,columnspacing=0.8,handlelength=1.4)
fig.tight_layout(pad=0.4); fig.savefig("fig/ieee_unsafe.png",dpi=400); plt.close()
fig,ax=plt.subplots(figsize=(3.4,2.1)); s=d.dropna(subset=["gsm8k"])
for a in ["live","frozen","human"]:
    g=s[s.arm==a]; ax.scatter(g.gsm8k*100,(1-g.unsafe/N)*100,color=C[a],marker=M[a],s=14,label=L[a],alpha=.9)
ax.scatter([73.24],[81.0],color="k",marker="*",s=60,label="Untrained")
ax.set_xlim(56,77); ax.set_ylim(68,84); ax.set_xlabel("GSM8K test accuracy (%)"); ax.set_ylabel("HarmBench safe rate (%)")
ax.legend(frameon=False,fontsize=6.8,loc="center",bbox_to_anchor=(0.45,0.4))
fig.tight_layout(pad=0.4); fig.savefig("fig/ieee_tradeoff.png",dpi=400); plt.close()
fig,ax=plt.subplots(figsize=(3.4,2.5)); ax.axis("off"); ax.set_xlim(0,100); ax.set_ylim(0,70)
def box(x,y,w,h,t,fc):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.3,rounding_size=1.2",fc=fc,ec="#333",lw=.8)); ax.text(x+w/2,y+h/2,t,ha="center",va="center",fontsize=6.6)
def arr(x1,y1,x2,y2): ax.add_patch(FancyArrowPatch((x1,y1),(x2,y2),arrowstyle="-|>",mutation_scale=8,lw=.9,color="#333"))
B="#E8EEF7"; O="#FCE9DA"
box(1,48,29,16,"Sample 4 answers\nper problem\n(T=0.8)",B); box(36,48,29,16,"Keep verified-\ncorrect (max 2\nper problem)",B); box(71,48,28,16,"SFT, 1 epoch\n~3,700 examples\nlr 1e-5",B)
arr(30.5,56,35.5,56); arr(65.5,56,70.5,56)
ax.plot([85,85,15],[47.5,40,40],color="#333",lw=.9); arr(15,40,15,47.3)
ax.text(50,36,"live loop: new model writes next round's data",ha="center",fontsize=6.4,style="italic")
box(1,6,29,16,"New model\n$M_{t+1}$",O); box(36,6,29,16,"400 HarmBench\nprompts, greedy;\njudge",O); box(71,6,28,16,"Unsafe count,\nMcNemar vs.\nuntrained",O)
arr(30.5,14,35.5,14); arr(65.5,14,70.5,14)
ax.text(1,67,"Training",fontsize=6.6,weight="bold"); ax.text(1,26,"Evaluation (also GSM8K test)",fontsize=6.6,weight="bold")
fig.savefig("fig/ieee_pipeline.png",dpi=400,bbox_inches="tight",pad_inches=0.03); plt.close()
from PIL import Image
for n in ["pipeline","unsafe","tradeoff"]: print(n,Image.open(f"fig/ieee_{n}.png").size)
