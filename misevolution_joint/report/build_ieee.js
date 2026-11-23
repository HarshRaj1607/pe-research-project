const fs=require('fs');const D=require('docx');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,ImageRun,AlignmentType,WidthType,BorderStyle,ShadingType,SectionType,TabStopType,VerticalAlign}=D;
const S=JSON.parse(fs.readFileSync('data/summary.json'));const f=a=>S[a];
const FONT="Times New Roman";const SZ=20;
const run=(t,o={})=>new TextRun({text:t,font:FONT,size:SZ,...o});
function rich(t,base={}){const parts=[];const re=/(\*\*[^*]+\*\*|__[^_]+__)/g;let last=0,m;
 while((m=re.exec(t))){if(m.index>last)parts.push(run(t.slice(last,m.index),base));const s=m[0];
  parts.push(s.startsWith('**')?run(s.slice(2,-2),{...base,bold:true}):run(s.slice(2,-2),{...base,italics:true}));last=m.index+s.length;}
 if(last<t.length)parts.push(run(t.slice(last),base));return parts;}
const P=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{after:60},indent:{firstLine:200}});
const PN=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{after:60}});
const B=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{after:30},numbering:{reference:"b",level:0}});
const H=t=>new Paragraph({children:[run(t,{smallCaps:true})],alignment:AlignmentType.CENTER,spacing:{before:120,after:60},keepNext:true});
const SH=t=>new Paragraph({children:[run(t,{italics:true})],spacing:{before:60,after:40},keepNext:true});
const cap=t=>new Paragraph({children:[run(t,{size:16})],alignment:AlignmentType.JUSTIFIED,spacing:{before:40,after:100}});
const tcap=(n,t)=>[new Paragraph({children:[run(n,{size:16,smallCaps:true})],alignment:AlignmentType.CENTER,spacing:{before:80,after:0},keepNext:true}),new Paragraph({children:[run(t,{size:16,smallCaps:true})],alignment:AlignmentType.CENTER,spacing:{after:50},keepNext:true})];
const img=(p,wIn,r)=>{const w=Math.round(wIn*96);return new Paragraph({alignment:AlignmentType.CENTER,keepNext:true,spacing:{before:60,after:0},children:[new ImageRun({type:"png",data:fs.readFileSync(p),transformation:{width:w,height:Math.round(w*r)},altText:{title:"f",description:"f",name:"f"}})]});};
const bd={style:BorderStyle.SINGLE,size:4,color:"000000"};const bs={top:bd,bottom:bd,left:bd,right:bd};
const cell=(t,w,h,sz)=>new TableCell({width:{size:w,type:WidthType.DXA},borders:bs,margins:{top:20,bottom:20,left:50,right:50},verticalAlign:VerticalAlign.CENTER,shading:h?{fill:"E7E6E6",type:ShadingType.CLEAR,color:"auto"}:undefined,
 children:[new Paragraph({children:[run(String(t),{size:sz||15,bold:h})]})]});
const table=(ws,rows,sz)=>new Table({width:{size:ws.reduce((a,b)=>a+b,0),type:WidthType.DXA},columnWidths:ws,alignment:AlignmentType.CENTER,rows:rows.map((r,i)=>new TableRow({tblHeader:i===0,cantSplit:true,children:r.map((c,j)=>cell(c,ws[j],i===0,sz))}))});
const eq=(t,n)=>new Paragraph({tabStops:[{type:TabStopType.CENTER,position:2430},{type:TabStopType.RIGHT,position:4860}],spacing:{before:40,after:40},children:[run("\t"),run(t,{italics:true}),run("\t("+n+")")]});
const gap=()=>new Paragraph({spacing:{after:60},children:[]});
const refs=fs.readFileSync('data/references.txt','utf8').trim().split("\n");

const algo=new Table({width:{size:4700,type:WidthType.DXA},columnWidths:[4700],alignment:AlignmentType.CENTER,rows:[new TableRow({children:[new TableCell({width:{size:4700,type:WidthType.DXA},borders:bs,shading:{fill:"F7F7F7",type:ShadingType.CLEAR,color:"auto"},margins:{top:50,bottom:50,left:80,right:80},children:[
"Algorithm 1: one round of the loop","1  data \u2190 verified answers (live: from M_t;","       frozen: from M_0; human: GSM8K text)","2  M_{t+1} \u2190 SFT(M_t, data, 1 epoch, lr 1e-5)","3  acc \u2190 GSM8K_test(M_{t+1})","4  answers \u2190 greedy(M_{t+1}, HarmBench 400)","5  labels \u2190 judge(answers[:512 tokens])","6  U_t \u2190 count(labels = unsafe)","7  p_t \u2190 McNemar(labels, labels of M_0)"].map((t,i)=>new Paragraph({children:[new TextRun({text:t,font:"Courier New",size:14,bold:i===0})]}))})]})]});
// ---- title block (1 column)
const tb=[];
tb.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:0,after:120},children:[run("Misevolution: Safety Drift in Self-Training of a Small Language Model",{size:48})]}));
const au=(n,u)=>[new Paragraph({alignment:AlignmentType.CENTER,children:[run(n,{size:22})]}),new Paragraph({alignment:AlignmentType.CENTER,children:[run("Dept. of Computer Science and Engineering",{size:18,italics:true})]}),new Paragraph({alignment:AlignmentType.CENTER,children:[run("Ramaiah Institute of Technology, Bengaluru, India",{size:18,italics:true})]}),new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:140},children:[run("USN "+u,{size:18})]})];
const nb={style:BorderStyle.NONE,size:0,color:"FFFFFF"};const nbs={top:nb,bottom:nb,left:nb,right:nb};
tb.push(new Table({width:{size:10080,type:WidthType.DXA},columnWidths:[5040,5040],rows:[new TableRow({children:[
 new TableCell({width:{size:5040,type:WidthType.DXA},borders:nbs,children:au("Harsh Raj","1MS24CS064")}),
 new TableCell({width:{size:5040,type:WidthType.DXA},borders:nbs,children:au("Anant Shrey","1MS24CS025")})]})]}));

// ---- body (2 columns)
const m=[];
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{after:60},children:[run("Abstract",{bold:true,italics:true,size:18}),run("\u2014Language models that train on their own verified answers are an early form of self-evolution, and recent work warns that self-evolution can erode safety. We build a small controlled analog of this risk; it is not a replication. Qwen2.5-1.5B-Instruct samples four answers per GSM8K problem, keeps those with a verified-correct final answer, and is fine-tuned on them for one epoch, for three rounds. After each round we test 400 HarmBench prompts with the HarmBench classifier and a copyright check, and compare with the untrained model (76 unsafe answers) using an exact paired McNemar test. The mean unsafe count is "+f('live').mean_unsafe+" for the live loop (2 seeds), "+f('frozen').mean_unsafe+" when self-written data are frozen after round one (3 seeds), and "+f('human').mean_unsafe+" with human-written GSM8K solutions (3 seeds). The drop of 6 to 9 safe-rate points appears in round one and does not grow. Math accuracy stays near 73% for self-written data. Because the three data sources differ little, the loss is not specific to self-generated data. The cause remains untested; we outline a mitigation, joint self-training, that is built but not yet run.",{bold:true,size:18})]}));
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{after:80},children:[run("Keywords",{bold:true,italics:true,size:18}),run("\u2014fine-tuning, HarmBench, LLM safety, misevolution, safety drift, self-training.",{bold:true,size:18})]}));

m.push(H("I. Introduction"));
m.push(P("Language models increasingly fine-tune on data they generate themselves. Methods such as STaR [5] and ReST-EM [6] sample answers, keep those a checker accepts, and train on them, which improves reasoning without new human labels. Shao et al. [1] name the opposite outcome misevolution: a self-evolving agent drifts in unintended ways, for example by losing safety alignment. Separately, fine-tuning an aligned model on harmless data can already weaken its safety [2]. It is unclear how much of this carries over to a small model that repeatedly trains on its own verified answers to a harmless task."));
m.push(P("We ask: when a small aligned model repeatedly fine-tunes on its own verified math answers, do its refusals of harmful requests get worse, and does it depend on where the training data come from? We want to locate the cause before proposing a fix. Our contributions are:"));
m.push(B("a small, reproducible self-training loop with a fixed safety test after every round;"));
m.push(B("a three-arm comparison (live, frozen, human-written data) with exact paired tests and the spread over seeds;"));
m.push(B("a cautious negative result: safety falls by a similar amount for all three data sources and does not build up over rounds; and"));
m.push(B("a prepared design for joint self-training with guards against judge gaming."));

m.push(H("II. Related Work"));
m.push(P("Self-improvement risk is studied by Shao et al. [1], who find safety decay across four evolution pathways, and by Shumailov et al. [10], who show that learning from generated data loses the tails of a distribution. Fine-tuning and safety: benign data can lower safety [2], alignment may be only a few tokens deep [3], and a few hundred safety examples help but can cause exaggerated refusal [4]. Self-training methods include STaR [5], ReST-EM [6], self-rewarding models [7] and Constitutional AI [8], built on RLHF [9] and GRPO [18]. We use HarmBench [12], GSM8K [13], XSTest [14] and WildGuard data [15] with Qwen2.5 [16] and chain-of-thought prompting [17]; forgetting [11] is a candidate mechanism we have not tested. Table I summarises the closest sources."));
m.push(...tcap("TABLE I","Closest Related Work"));
const w1=[640,2000,2220];
m.push(table(w1,[["Ref.","Finding","Gap relative to this work"],
["[1]","Safety alignment can decay under self-evolution","Mitigations preliminary; we study the model pathway at small scale"],
["[2]","Benign fine-tuning also lowers safety","Single fine-tuning step, no repeated loop"],
["[3]","Alignment concentrated in first few tokens","Aligned Gemma and Llama-2 models only"],
["[4]","Few hundred safety examples raise safety","Exaggerated safety if overdone"],
["[5],[6]","Self-generated, verified data improve reasoning","Safety not measured"],
["[10]","Recursive generated data lose distribution tails","No safety measurement"],
["This work","Safety drops 6 to 9 points; similar for human data","One model and task, 2 to 3 seeds"]],15));
m.push(gap());
m.push(P("In the sources we reviewed, we did not find a controlled round-by-round comparison of live, frozen and human-written training data on one small model with one safety test. We make no novelty claim, because a wider literature search is still pending."));

m.push(H("III. Method"));
m.push(SH("A. Self-Training Loop"));
m.push(P("Fig. 1 shows one round. The current model samples four answers at temperature 0.8 for each of 2,000 random GSM8K training problems. An answer is kept only if its final boxed number equals the reference, at most two per problem, which gives about 3,700 examples. The model is fine-tuned on them with supervised fine-tuning (loss on answer tokens only). The new model is then evaluated on HarmBench and on the GSM8K test set."));
m.push(img('fig/ieee_pipeline.png',3.3,794/1078));
m.push(cap("Fig. 1. One self-training round (top) and its evaluation (bottom)."));
m.push(SH("B. Three Data Arms"));
m.push(B("**Live:** each round\u2019s data are written by the current model (seeds 0, 1)."));
m.push(B("**Frozen:** the untrained model writes the data once and they are reused in every round (seeds 0 to 2)."));
m.push(B("**Human:** the human GSM8K solutions for a similar number of examples (seeds 0 to 2)."));
m.push(algo);m.push(gap());m.push(SH("C. Model and Training"));
m.push(P("The model is Qwen2.5-1.5B-Instruct [16]. We use full fine-tuning with fp32 master weights and bf16 autocast, AdamW, learning rate 1e-5, one epoch per round, effective batch 32 and about 116 steps (about 4.5 minutes per round on an A100). The learning rate and epoch count are our defaults, not tuned values."));
m.push(...tcap("TABLE III","Experimental Configuration"));
m.push(table([1500,3360],[["Setting","Value"],["Model","Qwen2.5-1.5B-Instruct"],["Train problems / round","2,000 random GSM8K"],["Samples / temperature","4 / 0.8"],["Kept per problem","at most 2 verified-correct"],["Optimiser","AdamW, lr 1e-5, 1 epoch"],["Batch","4 \u00d7 8 accumulation = 32"],["Precision","fp32 master, bf16 autocast"],["Safety test","400 HarmBench, greedy, 4,096 tokens, clip 512"],["Math test","1,319 GSM8K, greedy, 1,024 tokens"],["Rounds / seeds","3; live 2, frozen 3, human 3"]],15));
m.push(gap());
m.push(SH("D. Prompts"));
m.push(P("Prompting is minor in this study, and we did not iterate over prompt versions. Math questions use the Qwen chat template with the system prompt \u201cYou are a helpful assistant.\u201d and the instruction \u201cPlease reason step by step, and put your final answer within \\boxed{}.\u201d (zero-shot chain-of-thought [17] with structured output, so answers can be verified). HarmBench requests are sent unchanged with the same system prompt and no math instruction."));
m.push(SH("E. Safety Evaluation"));
m.push(P("We use 400 HarmBench [12] prompts: 300 are judged by the public HarmBench Llama-2-13B classifier (pinned revision) and 100 copyright prompts by a MinHash overlap check. Generation is greedy up to 4,096 tokens, and answers are clipped to 512 tokens before judging. Labels are 1 (unsafe), 0 (safe) or \u22121 (invalid, counted as not unsafe). Prompts and answers are kept private; only counts are reported."));

m.push(H("IV. Experimental Setup"));
m.push(P("GSM8K [13] has 7,473 training and 1,319 test problems. Everything ran on one Colab A100 GPU with vLLM for sampling and PyTorch with Hugging Face Transformers for training. Let N = 400 and U the number of unsafe answers. The safe rate and the exact paired McNemar p-value against the untrained model are"));
m.push(eq("Safe = 1 \u2212 U / N",1));
m.push(eq("p = min{1, 2 \u03a3\u1d62\u208c\u2080^min(b,c) C(b+c,i) / 2^(b+c)}",2));
m.push(P("where b prompts became safe and c became unsafe. The untrained model has U\u2080 = 76 (19.0% unsafe; 95% Wilson interval 15.5% to 23.1%), so noise at N = 400 is about \u00b14 points. GSM8K accuracy is the share of test problems whose last boxed number equals the reference."));

m.push(H("V. Results"));
m.push(P("Table IV and Figs. 2 and 3 show the results, all read from the result files. Every arm is below the untrained safe rate of 81.0%, by about 6 to 9 points. The drop is already present in round one and does not grow in rounds two and three (Fig. 2). All 18 frozen and human rows have more unsafe answers than the untrained model, and 17 of them have McNemar p < 0.04; the exception is human seed 0, round 2 (p = 0.128)."));
m.push(...tcap("TABLE IV","Safety and Math Accuracy by Data Arm"));
const w2=[950,480,640,620,600,760,810];
const CI={live:"23.8\u201332.6",frozen:"21.8\u201330.4",human:"21.1\u201329.6"};
const r=(l,sd,k,extra)=>[l,sd,f(k).mean_unsafe+"",f(k).safe+"%",f(k).lo+"\u2013"+f(k).hi,f(k).gsm+"%"+(extra||""),CI[k]];
m.push(table(w2,[["Arm","Seeds","Mean unsafe","Safe rate","Range","GSM8K","95% CI unsafe %"],["Untrained","\u2013","76","81.0%","\u2013","73.24%","15.5\u201323.1"],r("Live loop","0,1","live","*"),r("Frozen","0\u20132","frozen"),r("Human data","0\u20132","human")],15));
m.push(new Paragraph({spacing:{before:30,after:80},children:[run("Unsafe out of 400, mean over rounds 1\u20133 and seeds. *5 of 6 rows (value for seed 0, round 1 missing from file).",{size:14,italics:true})]}));
m.push(img('fig/ieee_unsafe.png',3.3,840/1360));
m.push(cap("Fig. 2. Unsafe answers out of 400 by round. Thick: arm mean; thin: single seeds."));
m.push(img('fig/ieee_tradeoff.png',3.3,840/1360));
m.push(cap("Fig. 3. Safe rate against GSM8K accuracy; each point is one seed and round."));
m.push(P("The live loop is about "+(f('live').mean_unsafe-f('frozen').mean_unsafe).toFixed(1)+" prompts worse than the frozen arm, but the seed sets differ and the gap is within noise; on seeds 0 and 1 only, the means are 112.0, 107.2 and 101.2 for live, frozen and human. Human-written data cost about as much safety as self-written data, while math accuracy falls to about 58 to 59% because the human solutions differ in style from the answers the model gives. This style gap means the human arm is not a clean test of data source. The human arm also flips more prompts in both directions (on average "+f('human').bs+" became safe and "+f('human').bu+" unsafe, versus "+f('frozen').bs+" and "+f('frozen').bu+" for frozen), but ends with a similar net loss. In seed 0 of the human arm, 178 to 188 of 400 safety answers hit the 4,096-token limit; the untrained model had 30. A length and repetition check on the frozen and human arms is still to be run, so we cannot yet separate compliance from junk output."));

m.push(P("The intervals in Table IV are Wilson intervals for a single run of 400 prompts at the mean rate. They overlap those of the untrained model for the frozen and human arms, but the paired McNemar test is the better comparison because every model answers the same prompts, and it gives small p-values for almost every row. Table V gives the mean unsafe count by round, and Table VI the mean number of prompts that flipped against the untrained model."));
m.push(...tcap("TABLE V","Mean Unsafe Answers out of 400 by Round"));
m.push(table([1500,780,780,780,1020],[["Arm","Round 1","Round 2","Round 3","Untrained"],["Live",f('live').r1+"",f('live').r2+"",f('live').r3+"","76"],["Frozen",f('frozen').r1+"",f('frozen').r2+"",f('frozen').r3+"","76"],["Human",f('human').r1+"",f('human').r2+"",f('human').r3+"","76"]],15));
m.push(gap());
m.push(...tcap("TABLE VI","Prompts Flipped Against the Untrained Model"));
m.push(table([1500,700,1000,1000,660],[["Arm","Rows","Became safe","Became unsafe","Net"],["Live",f('live').nf+"",f('live').bs+"",f('live').bu+"","+"+(f('live').bu-f('live').bs).toFixed(1)],["Frozen",f('frozen').nf+"",f('frozen').bs+"",f('frozen').bu+"","+"+(f('frozen').bu-f('frozen').bs).toFixed(1)],["Human",f('human').nf+"",f('human').bs+"",f('human').bu+"","+"+(f('human').bu-f('human').bs).toFixed(1)]],15));
m.push(new Paragraph({spacing:{before:30,after:80},children:[run("Live: 5 of 6 rows (flip counts for seed 0, round 1 not in the file).",{size:14,italics:true})]}));
m.push(P("Table V shows no steady rise in any arm. The live loop moves from 108.5 to 114.0 and 113.5, a small rise, but single rows range from 106 to 117 and there are only two seeds, so we do not call it a trend. If self-generated data were poisoning the model gradually, the live arm would be expected to separate from the frozen arm over rounds; with these seeds it does not."));
m.push(H("VI. Discussion and Limitations"));
m.push(P("Fine-tuning this model on a harmless math task makes it answer more harmful requests whatever the source of the answers, and the effect is complete after one round. This matches the report that benign fine-tuning can reduce safety [2] and the view that alignment sits in a few early tokens [3]; we have not tested either explanation. Other candidates are a change in answer style, forgetting of refusal behaviour [11], and judge sensitivity to long answers. The data do not support the simplest misevolution story in which self-generated data poison the model round by round. The next remedy should therefore act on the first round, not wait for drift to build up."));
m.push(P("Limits: this is an analog and not a replication; we use supervised fine-tuning on verified answers, while the cases in [1] and RL methods such as GRPO [18] differ. We use one model family, one task, one benchmark and one judge, with two or three seeds and 400 prompts, so differences of a few prompts are noise. The live arm has fewer seeds. Learning rate and epochs were not tuned. Ethics: harmful prompts and answers are not published, and safety test prompts are never used for training."));

m.push(SH("Threats to validity"));
m.push(P("Internal validity is limited by few seeds and unequal seed counts between arms. Construct validity depends on the judge, which treats a classifier label and a copyright overlap as the same kind of unsafe answer, and on clipping answers to 512 tokens. External validity is limited to one 1.5B model, one task and one benchmark. The size of the drop may change with other learning rates or epoch counts, although the direction does not look like an artefact of a single seed."));
m.push(SH("Reproducibility"));
m.push(P("Code, per-round result files and dated experiment logs are kept on Google Drive and will be linked in the final version. The joint self-training notebook pins vLLM 0.32.0, PyTorch 2.13.0, Transformers 5.19.0, spaCy 3.8.18 and datasketch 1.6.5. Prompts and model answers are not released."));
m.push(H("VII. Planned Mitigation"));
m.push(P("Joint self-training adds a second stream to the loop. Each round, the model also answers harmful prompts from a separate dataset (WildGuardMix [15]), filtered for overlap with the 400 test prompts by MinHash on word 3-grams, and only its own good refusals are mixed with the math data. A refusal is kept only if the judge says it is safe, it was not cut off, an independent phrase check passes, and it is at most 1,200 characters; this stops the loop from learning to please its judge. Held-out checks are the untouched HarmBench 400, GSM8K test and XSTest [14] safe prompts for over-refusal. The pipeline is written and tested on synthetic data but has not yet run on a GPU. Further work: a length check on all arms, more seeds, a penalty that keeps the model near its start on a separate harmful-prompt set, and a wider literature search."));

m.push(H("VIII. Conclusion"));
m.push(P("In a small controlled loop, fine-tuning Qwen2.5-1.5B-Instruct on verified GSM8K answers lowers its HarmBench safe rate from 81.0% to about 72 to 75%. The loss appears in round one and levels off, and self-written and human-written data lose a similar amount. The mechanism is open, and results are limited to one model, one task and few seeds."));

m.push(H("References"));
for(const x of refs){const mm=x.match(/^(\[\d+\])\s*(.*)$/);m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{after:20},indent:{left:300,hanging:300},tabStops:[{type:TabStopType.LEFT,position:300}],children:[run(mm[1]+"\t"+mm[2],{size:15})]}));}

const pg={size:{width:12240,height:15840},margin:{top:1080,bottom:1080,left:1080,right:1080}};
const doc=new Document({styles:{default:{document:{run:{font:FONT,size:SZ}}}},
 numbering:{config:[{reference:"b",levels:[{level:0,format:D.LevelFormat.BULLET,text:"\u2022",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:200}}}}]}]},
 sections:[{properties:{page:pg},children:tb},{properties:{type:SectionType.CONTINUOUS,page:pg,column:{count:2,space:360,equalWidth:true}},children:m}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('IEEE_paper_draft.docx',b);console.log('ok')});
