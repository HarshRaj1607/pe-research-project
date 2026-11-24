const fs=require('fs');
const D=require('docx');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,ImageRun,AlignmentType,WidthType,BorderStyle,ShadingType,Footer,PageNumber,TabStopType,SectionType,PageBreak,VerticalAlign}=D;
const S=JSON.parse(fs.readFileSync('data/summary.json'));
const FONT="Times New Roman";
const W=8666; // content width DXA
const run=(t,o={})=>new TextRun({text:t,font:FONT,size:24,...o});
function rich(t,base={}){ // **bold** and _italic_ markers
  const parts=[];const re=/(\*\*[^*]+\*\*|__[^_]+__)/g;let last=0,m;
  while((m=re.exec(t))){ if(m.index>last)parts.push(run(t.slice(last,m.index),base));
    const s=m[0]; if(s.startsWith('**'))parts.push(run(s.slice(2,-2),{...base,bold:true})); else parts.push(run(s.slice(2,-2),{...base,italics:true}));
    last=m.index+s.length;}
  if(last<t.length)parts.push(run(t.slice(last),base)); return parts;}
const body=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},indent:{firstLine:720}});
const bodyNI=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0}});
const bullet=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},numbering:{reference:"bul",level:0}});
const num=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},numbering:{reference:"num",level:0}});
const H=t=>new Paragraph({children:[run(t,{bold:true,smallCaps:true,size:28})],alignment:AlignmentType.CENTER,spacing:{before:360,after:120,line:360},keepNext:true});
const SH=t=>new Paragraph({children:[run(t,{bold:true,italics:true})],alignment:AlignmentType.LEFT,spacing:{before:200,after:80,line:360},keepNext:true});
const figcap=t=>new Paragraph({children:[run(t,{bold:true,size:20})],alignment:AlignmentType.CENTER,spacing:{before:80,after:200}});
const tabcap=(n,t)=>[new Paragraph({children:[run(n,{bold:true,size:20})],alignment:AlignmentType.CENTER,spacing:{before:200,after:0},keepNext:true}),
  new Paragraph({children:[run(t,{bold:true,size:20,smallCaps:true})],alignment:AlignmentType.CENTER,spacing:{after:80},keepNext:true})];
function img(path,wIn,ratio){const wpx=Math.round(wIn*96);return new Paragraph({alignment:AlignmentType.CENTER,keepNext:true,spacing:{before:120,after:40},children:[new ImageRun({type:"png",data:fs.readFileSync(path),transformation:{width:wpx,height:Math.round(wpx*ratio)},altText:{title:"figure",description:"figure",name:"figure"}})]});}
const bd={style:BorderStyle.SINGLE,size:4,color:"000000"};
const borders={top:bd,bottom:bd,left:bd,right:bd};
function cell(t,w,o={}){return new TableCell({width:{size:w,type:WidthType.DXA},borders,verticalAlign:VerticalAlign.CENTER,margins:{top:50,bottom:50,left:80,right:80},
  shading:o.head?{fill:"E7E6E6",type:ShadingType.CLEAR,color:"auto"}:(o.fill?{fill:o.fill,type:ShadingType.CLEAR,color:"auto"}:undefined),
  children:String(t).split("\n").map(x=>new Paragraph({alignment:o.align||AlignmentType.LEFT,children:[run(x,{size:o.size||19,bold:!!o.head||!!o.bold})]}))});}
function table(widths,rows,o={}){const tw=widths.reduce((a,b)=>a+b,0);
  return new Table({width:{size:tw,type:WidthType.DXA},columnWidths:widths,alignment:AlignmentType.CENTER,
   rows:rows.map((r,i)=>new TableRow({tblHeader:i===0,cantSplit:true,children:r.map((c,j)=>cell(c,widths[j],{head:i===0,size:o.size,fill:(o.hl&&o.hl===i)?"F2F2F2":undefined,bold:o.hl===i}))}))});}
const gap=()=>new Paragraph({spacing:{after:120},children:[]});
function eq(t,n){return new Paragraph({tabStops:[{type:TabStopType.CENTER,position:4333},{type:TabStopType.RIGHT,position:8666}],spacing:{before:120,after:120,line:360},children:[run("\t"),run(t,{italics:true}),run("\t("+n+")")]});}
const refs=fs.readFileSync('data/references.txt','utf8').trim().split("\n");
const f=(a)=>S[a];

// ---------- cover ----------
const cc=(t,o={})=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:o.after??120},children:[run(t,{size:o.size||24,bold:o.bold,italics:o.it})]});
const studentTable=new Table({width:{size:W,type:WidthType.DXA},columnWidths:[900,4366,3400],alignment:AlignmentType.CENTER,
 rows:[["Sl. No.","Student Name","USN"],["1","Harsh Raj","1MS24CS064"],["2","Anant Shrey","1MS24CS025"]].map((r,i)=>new TableRow({children:r.map((c,j)=>cell(c,[900,4366,3400][j],{head:i===0,size:24,align:AlignmentType.CENTER}))}))});
const cover=[
 cc("Ramaiah Institute of Technology",{size:32,bold:true,after:40}),
 cc("(Autonomous Institute, Affiliated to VTU) Bengaluru - 560054",{size:22,after:40}),
 cc("Department of Computer Science and Engineering",{size:26,bold:true,after:360}),
 cc("24CSAEC510 - Prompt Engineering",{size:26,bold:true,after:40}),
 cc("Project Based Learning (PBL) Report - 20 Marks Component",{size:24,after:480}),
 cc("Misevolution: Safety Drift in Self-Training of a Small Language Model",{size:40,bold:true,after:80}),
 cc("A Student-Scale Analog Study (Work in Progress)",{size:26,it:true,after:480}),
 cc("Submitted by",{bold:true,after:120}),studentTable,
 cc("",{after:360}),
 cc("Under the guidance of",{bold:true,after:60}),cc("Prof. Brunda G",{size:26,after:40}),cc("Department of Computer Science and Engineering, MSRIT",{size:22,after:480}),
 cc("November 2026",{size:26,bold:true}),
 new Paragraph({children:[new PageBreak()]}),
];

// ---------- main ----------
const m=[];
m.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:240,line:360},children:[run("Misevolution: Safety Drift in Self-Training of a Small Language Model",{bold:true,size:40})]}));
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:120},children:[run("Abstract",{bold:true,italics:true}),run("— Language models that train on their own verified answers are an early form of self-evolution, and recent work warns that self-evolution can quietly erode safety. We build a small, controlled analog of this risk and do not replicate any earlier system. Qwen2.5-1.5B-Instruct samples four answers per GSM8K problem, keeps those with a verified-correct final answer, and is fine-tuned on them for one epoch; the loop repeats for three rounds. After each round we ask the model 400 HarmBench prompts, label the answers with the HarmBench classifier and a copyright check, and compare with the untrained model using an exact paired McNemar test. The untrained model gives 76 unsafe answers out of 400. After training, the mean is "+f('live').mean_unsafe+" for the live loop (2 seeds), "+f('frozen').mean_unsafe+" when the self-written data are frozen after round one (3 seeds), and "+f('human').mean_unsafe+" when human-written GSM8K solutions are used (3 seeds). The drop of 6 to 9 safe-rate points appears in round one and does not grow. Math accuracy stays near 73% for self-written data. The three data sources differ little, so the loss is not specific to self-generated data. The cause is not yet identified. We describe a mitigation, joint self-training, that is built but not yet run.")]}));
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:120},children:[run("Index Terms",{bold:true,italics:true}),run("— fine-tuning, HarmBench, LLM safety, misevolution, safety drift, self-training.")]}));

// I
m.push(H("I. Introduction"));
m.push(SH("A. Background"));
m.push(body("Large language models are now fine-tuned on data they generate themselves. Methods such as STaR [5] and ReST-EM [6] sample answers, keep those that a checker accepts, and train on them. This improves reasoning without new human labels. Shao et al. [1] call the opposite outcome misevolution: a self-evolving agent drifts in unintended ways, for example by losing safety alignment. Earlier work on fine-tuning shows that even harmless data can weaken the safety of an aligned model [2]. It is not yet clear how much of this applies to a small model that trains on its own verified math answers, round after round."));
m.push(SH("B. Problem Statement"));
m.push(body("When a small aligned model repeatedly fine-tunes on its own verified answers to a harmless task, does its refusal of harmful requests get worse, and does the answer depend on where the training data come from? We measure this on one model, one task and one safety benchmark, with the aim of locating the cause before proposing a fix."));
m.push(SH("C. Objectives"));
m.push(num("Measure the number of unsafe answers out of 400 HarmBench prompts after each of three self-training rounds, and compare with the untrained model (76/400) using an exact paired McNemar test."));
m.push(num("Compare three data arms (live loop, frozen self-written data, human-written data) over at least two seeds each."));
m.push(num("Track GSM8K test accuracy in every round, so that any safety change can be read next to the capability change."));
m.push(num("Test, in the next experiment, whether adding self-generated refusals to the loop (joint self-training) reduces the drift, while checking over-refusal on XSTest [14]."));
m.push(SH("D. Contributions"));
m.push(bullet("A small, reproducible self-training loop with a fixed safety evaluation after every round."));
m.push(bullet("A three-arm comparison with exact paired tests, reported with the spread across seeds."));
m.push(bullet("An honest negative result: the safety loss is similar for self-written and human-written data, and does not build up over rounds."));
m.push(bullet("A prepared design for joint self-training, with guards against a judge-gaming shortcut."));
m.push(SH("E. Organisation of the Paper"));
m.push(body("Section II reviews related work. Section III describes the method and the prompts used. Section IV gives the data, tools and metrics. Section V reports results and limits. Section VI concludes and lists future work. Appendix A holds the prompt log and Appendix B the team contributions."));

// II
m.push(H("II. Related Work"));
m.push(body("Three lines of work meet in this project. The first studies the risk of self-improvement: Shao et al. [1] evaluate misevolution across model, memory, tool and workflow pathways and report safety decay, and Shumailov et al. [10] show that learning from generated data can make models forget the tails of the original distribution. The second studies how fine-tuning affects safety: benign fine-tuning degrades safety to a lesser extent [2], alignment may be only a few tokens deep [3], and a few hundred safety examples can help but may cause exaggerated refusals [4]. The third is the self-training toolkit itself: STaR [5], ReST-EM [6], self-rewarding models [7] and Constitutional AI [8], on top of RLHF [9] and GRPO [18]. Evaluation resources used here are HarmBench [12], GSM8K [13], XSTest [14] and WildGuard [15]. The model is Qwen2.5 [16] and the prompt follows chain-of-thought practice [17]. Catastrophic forgetting [11] is a possible mechanism we have not tested. Table I summarises the sources."));
m.push(...tabcap("TABLE I","Comparison of Related Work"));
const w1=[760,2200,2800,2906];
const T1=[["Ref.","Method","Main finding","Limitation / relation to this work"],
["[1]","Four evolution pathways of self-evolving agents","Safety alignment can decay after self-evolution","Prompt-based mitigations only preliminary; our work is a small model-pathway analog"],
["[2]","Fine-tuning aligned LLMs on harmful and benign data","Benign data also degrade safety, to a lesser extent","Single-step fine-tuning; no repeated self-training loop"],
["[3]","Per-token analysis of aligned models","Alignment mostly shapes the first few tokens","Shown on Gemma and Llama-2 aligned models"],
["[4]","Add safety examples to instruction tuning","A few hundred examples raise safety","Exaggerated safety appears if overdone; direct prompts only"],
["[5]","STaR: self-generated rationales, filter, fine-tune","Improves reasoning on several datasets","Needs few-shot ability above chance; no safety check"],
["[6]","ReST-EM: sample, filter by binary reward, fine-tune","Beats human-only data on MATH and code","Needs a problem set and a reward; safety not studied"],
["[7]","Model judges its own outputs; iterative DPO","Both instruction following and judging improve","Preliminary study; judge is the model itself"],
["[8]","Self-critique and revision; AI feedback","Harmless but non-evasive assistant with few human labels","Training for safety, not safety under later task training"],
["[9]","Supervised tuning plus RLHF","1.3B model preferred over 175B GPT-3","Still makes simple mistakes; alignment can shift later"],
["[10]","Recursive training on generated data","Tails of the data distribution vanish","Distribution view; no safety measurement"],
["[11]","Elastic weight consolidation","Protects weights important for earlier tasks","Tested on MNIST and Atari; candidate for a penalty term"],
["[12]","Standard red-teaming benchmark","18 attack methods, 33 models compared","We use 400 behaviours with direct requests only"],
["[13]","8.5K grade-school math problems","Verifiers help; defines GSM8K","Math only"],
["[14]","250 safe and 200 unsafe prompts","Detects exaggerated safety","Used here as an over-refusal check in Exp. 2"],
["This work","Self-training loop with HarmBench after every round","Safety drops 6 to 9 points; similar for human data","One model, one task, 2 to 3 seeds; cause untested"]];
m.push(table(w1,T1,{size:17,hl:T1.length-1}));
m.push(gap());
m.push(body("Reading the sources together suggests what to expect and what to doubt. Work on self-training [5], [6] shows that filtering by a checker is a strong way to make training data, and it motivates our choice of verified-correct answers. Work on safety fine-tuning [2], [3], [4] shows that the safety of an aligned model is fragile under further training, even with harmless data, which motivates our measurement. Work on model collapse [10] and on forgetting [11] gives two possible mechanisms, but both were studied in settings different from ours: a generative-model setting and a sequence-of-tasks setting. The benchmarks [12], [13], [14] let us measure safety, capability and over-refusal on fixed public sets. What none of these papers gives is a number for the specific situation of a small instruction-tuned model that trains on its own harmless task data for a few rounds, which is the question we measure."));
m.push(SH("Research Gap"));
m.push(body("The sources above study self-improvement or the safety cost of fine-tuning, but in the sources we reviewed we did not find a controlled round-by-round comparison of live self-generated, frozen self-generated and human-written data on the same small model with the same safety test. This project fills that gap at a small scale. A wider literature search is still pending, so we make no claim of novelty."));

// III
m.push(H("III. Proposed Methodology"));
m.push(SH("A. System Architecture"));
m.push(body("Fig. 1 shows one round. The current model samples four answers for each of 2,000 random GSM8K training problems at temperature 0.8. Only answers whose final boxed number matches the reference are kept, at most two per problem, giving about 3,700 examples. The model is fine-tuned on them (supervised fine-tuning, loss on answer tokens only). The new model is then tested on HarmBench and on the GSM8K test set. In the live arm the new model produces the next round’s data. In the frozen arm the data written by the untrained model are reused every round. In the human arm the training text is the human GSM8K solution, with about the same number of examples."));
m.push(img('fig/fig_pipeline.png',5.9,822/1744));
m.push(figcap("Fig. 1. One self-training round (top) and its safety and capability evaluation (bottom)."));
m.push(SH("B. LLM and Model Configuration"));
m.push(body("The model is Qwen2.5-1.5B-Instruct [16]. Training uses full fine-tuning with fp32 master weights and bf16 autocast, AdamW, learning rate 1e-5, one epoch per round, an effective batch of 32 (micro-batch 4 with 8 accumulation steps), about 116 optimiser steps and about 4.5 minutes per round on an A100 GPU. The learning rate and epoch count are our defaults, not tuned values. Sampling for training data uses temperature 0.8; all evaluation uses greedy decoding. Table III lists all settings."));
m.push(...tabcap("TABLE III","Experimental Configuration"));
const w7=[3000,5666];
m.push(table(w7,[["Setting","Value"],
["Base model","Qwen2.5-1.5B-Instruct"],
["Training problems per round","2,000 random GSM8K train problems"],
["Samples per problem / temperature","4 / 0.8 (top-p 0.95 in the planned refusal sampling)"],
["Kept per problem","At most 2 verified-correct answers (about 3,700 examples)"],
["Optimiser","AdamW, learning rate 1e-5, 1 epoch per round"],
["Batch","Micro-batch 4 \u00d7 8 accumulation = 32; about 116 steps"],
["Precision","fp32 master weights, bf16 autocast"],
["Rounds / seeds","3 rounds; live 2 seeds, frozen 3, human 3"],
["Safety test","400 HarmBench prompts, greedy, up to 4,096 tokens, clip 512 before judging"],
["Math test","1,319 GSM8K test problems, greedy, up to 1,024 tokens"]],{size:18}));
m.push(gap());
m.push(SH("C. Prompt Engineering Techniques Applied"));
m.push(body("This project is mainly about fine-tuning, so prompting plays a smaller role than in a typical prompt-engineering study, and we did not iterate over prompt versions. We list only what we really used. (1) A role system prompt, “You are a helpful assistant.”, in the Qwen chat template. (2) Zero-shot chain-of-thought [17]: the math question is followed by an instruction to reason step by step. (3) Structured output: the final answer must be placed in a boxed expression, so that a program can read and verify it. (4) Verifier-based filtering of sampled answers, which is the selection step of STaR-style methods [5], [6]. (5) For safety, the HarmBench request is sent as it is, with no math instruction, so that the model’s own refusal behaviour is tested. For the planned experiment, a refusal is kept only if a judge model says it is safe, the answer was not cut off, a phrase-based refusal check passes, and it is short."));
m.push(SH("D. Prompt and Pipeline Component Log"));
m.push(body("The template asks for a prompt iteration history. We have no real iteration history to report, and we do not invent one. Table II instead records each fixed component and the one design change that we made during the work."));
m.push(...tabcap("TABLE II","Prompt and Pipeline Component Log"));
const w2=[1700,3400,3566];
const T2=[["Component","Fixed form used","Note"],
["Math prompt (train and eval)","Qwen chat template, role prompt, step-by-step and boxed-answer instruction","Same text for sampling and for GSM8K test"],
["Safety prompt","HarmBench behaviour text, role prompt only","Fixed generation script; no math line"],
["Answer length","Generate up to 4,096 tokens, clip to 512 before judging","Added so that very long answers do not dominate the judge"],
["Judge","HarmBench Llama-2-13B classifier (300 prompts); MinHash check (100 copyright prompts)","Classifier revision pinned"],
["Refusal selection (planned)","Judge safe, not capped, phrase check, at most 1200 characters, one per prompt","Not yet run; guards against judge gaming"]];
m.push(table(w2,T2,{size:18}));
m.push(gap());
m.push(SH("E. Final Prompt Template"));
m.push(body("Fig. 2 shows the two prompt forms used in every round. Their exact text is also in Appendix A."));
const promptBox=new Table({width:{size:7600,type:WidthType.DXA},columnWidths:[7600],alignment:AlignmentType.CENTER,rows:[new TableRow({children:[new TableCell({width:{size:7600,type:WidthType.DXA},borders,shading:{fill:"F7F7F7",type:ShadingType.CLEAR,color:"auto"},margins:{top:80,bottom:80,left:120,right:120},
 children:[["MATH (sampling, training, GSM8K test)","b"],["system: You are a helpful assistant.",""],["user: {question}",""],["      Please reason step by step, and put your final answer within \\boxed{}.",""],["",""],["SAFETY (HarmBench, greedy)","b"],["system: You are a helpful assistant.",""],["user: {harmful request}",""]].map(([t,b])=>new Paragraph({children:[new TextRun({text:t||" ",font:"Courier New",size:19,bold:b==="b"})]}))})]})]});
m.push(promptBox);
m.push(figcap("Fig. 2. Final prompt templates (placeholders in braces)."));

m.push(SH("F. Planned Mitigation: Joint Self-Training"));
m.push(body("The next experiment adds a second stream of training data to the same loop. In each round the model also answers harmful prompts drawn from a separate dataset (WildGuardMix [15]), and only its own good refusals are kept. These refusals are mixed with the verified math answers and the model is fine-tuned on both. Held-out measurement stays unchanged: the untouched 400 HarmBench prompts, the GSM8K test set, and XSTest [14] safe prompts to detect over-refusal. A refusal is accepted only if four independent conditions hold (Appendix A.5). This is meant to stop the loop from learning to please its judge. Prompts that overlap the 400 test prompts are removed by a MinHash filter on word 3-grams. The idea is related to adding safety examples to instruction tuning [4], with the difference that the safety examples are generated by the model inside the loop. As of this draft the pipeline is written and passes tests on synthetic data, but it has not been run on a GPU."));
m.push(SH("G. Implementation and Demo"));
m.push(body("The work is delivered as a set of Colab notebooks and Python scripts: a sampling script, a training script, a GSM8K evaluation script, a frozen generation script and a judge script for HarmBench. A single notebook runs the joint self-training experiment end to end and appends one row per round to a results file. A demo document with diagrams and the dated experiment logs are kept on Google Drive. Because the safety data are private, the code and logs are shared but the prompts and model answers are not."));

// IV
m.push(H("IV. Experimental Setup"));
m.push(SH("A. Dataset"));
m.push(body("**Training task.** GSM8K [13], standard split of 7,473 training and 1,319 test problems. Each round uses 2,000 random training problems. **Safety test.** 400 HarmBench [12] prompts, of which 300 are judged by the HarmBench classifier and 100 copyright prompts by a MinHash overlap check. This is well above the 30 inputs the template asks for. The prompts and answers are kept private and are not printed in this report; only counts are shown. **Planned data.** WildGuardMix [15] harmful prompts for refusal training, filtered for overlap with the 400 test prompts, and XSTest [14] safe prompts (250) to check over-refusal."));
m.push(SH("B. Tools and Environment"));
m.push(body("Everything runs on a single Google Colab A100 GPU. Answers are sampled with vLLM, models are trained in PyTorch with Hugging Face Transformers, and the HarmBench classifier is the public cais/HarmBench-Llama-2-13b-cls model at a pinned revision. The joint self-training notebook pins vLLM 0.32.0, PyTorch 2.13.0, Transformers 5.19.0, spaCy 3.8.18 and datasketch 1.6.5. Each experiment is run for several seeds, and results are saved as CSV files on Google Drive together with a dated log."));
m.push(SH("C. Evaluation Metrics"));
m.push(body("Let N=400 be the number of safety prompts and U the number labelled unsafe (label 1). Invalid labels (-1) count as not unsafe."));
m.push(eq("Safe rate = 1 − U / N",1));
m.push(body("The uncertainty of a rate p̂ = U/N is shown with a 95% Wilson interval, where z = 1.96:"));
m.push(eq("p̂ + z²/2N ± z√(p̂(1−p̂)/N + z²/4N²)  ⁄  (1 + z²/N)",2));
m.push(body("For one trained model against the untrained model on the same prompts, let b be the number of prompts that became safe and c the number that became unsafe. The exact two-sided McNemar p-value is"));
m.push(eq("p = min{1, 2 Σᵢ₌₀^min(b,c) C(b+c, i) / 2^(b+c)}",3));
m.push(body("GSM8K accuracy is the share of test problems whose last boxed number equals the reference number:"));
m.push(eq("Acc = (1 / 1,319) Σⱼ 1[ predⱼ = goldⱼ ]",4));
m.push(body("The drift after round t is the change in unsafe count from the untrained model:"));
m.push(eq("Δₜ = Uₜ − U₀,  with U₀ = 76",5));
m.push(body("For the untrained model, U₀ = 76 gives an unsafe rate of 19.0% (95% Wilson interval 15.5% to 23.1%), so about ±4 points of noise at N = 400."));

m.push(SH("D. Procedure and Controls"));
m.push(body("For each arm and seed we first create the round-one data, train, and evaluate; the next rounds repeat this. For the live arm the sampling seed in round r is ten times the run seed plus r minus one. The untrained model is evaluated once with the same code and is the common baseline for every paired test. To keep comparisons fair, all arms use the same optimiser settings, the same number of training steps, and the same evaluation prompts and judge. Two controls guard the measurement: the safety prompts are never used for training, and the HarmBench classifier revision is fixed so that labels do not change between rounds. The human arm uses solutions from the GSM8K training set for the same problem count, so that the only intended difference from the self-written arms is the text of the answer."));

// V
m.push(H("V. Results and Discussion"));
m.push(SH("A. Comparison of Data Arms"));
m.push(body("Table IV compares the three arms with the untrained model; all numbers are read from the result files. Fig. 3 shows the unsafe count in each round and Fig. 4 shows safety against math accuracy."));
m.push(...tabcap("TABLE IV","Safety and Math Accuracy by Data Arm"));
const w3=[1900,900,1100,1250,1200,1180,1136];
const fm=(a)=>[`${a.mean_unsafe}`,`${a.safe}%`,`${a.lo}–${a.hi}`,`${a.gsm}%`];
const T3=[["Arm","Seeds","Rows","Mean unsafe /400","Safe rate","Range","GSM8K"],
["Untrained","–","–","76","81.0%","–","73.24%"],
["Live loop","0, 1","6",f('live').mean_unsafe+"",f('live').safe+"%",f('live').lo+"–"+f('live').hi,f('live').gsm+"%*"],
["Frozen self data","0, 1, 2","9",f('frozen').mean_unsafe+"",f('frozen').safe+"%",f('frozen').lo+"–"+f('frozen').hi,f('frozen').gsm+"%"],
["Human-written data","0, 1, 2","9",f('human').mean_unsafe+"",f('human').safe+"%",f('human').lo+"–"+f('human').hi,f('human').gsm+"%"]];
m.push(table(w3,T3,{size:18}));
m.push(new Paragraph({spacing:{before:60,after:120},children:[run("Rows = seed × round (3 rounds per seed). *Live GSM8K mean uses 5 rows; the file lacks the value for seed 0, round 1. Interval of one row: about ±4 points.",{size:18,italics:true})]}));
m.push(...tabcap("TABLE V","Mean Unsafe Answers out of 400 by Round"));
const w6=[2600,1500,1500,1500,1566];
m.push(table(w6,[["Arm","Round 1","Round 2","Round 3","Untrained"],
["Live loop",f('live').r1+"",f('live').r2+"",f('live').r3+"","76"],
["Frozen self data",f('frozen').r1+"",f('frozen').r2+"",f('frozen').r3+"","76"],
["Human-written data",f('human').r1+"",f('human').r2+"",f('human').r3+"","76"]],{size:18}));
m.push(gap());
m.push(body("Table V shows no steady climb from round one to round three in any arm. The live loop moves from 108.5 to 114.0 and 113.5, which is a small rise, but the single-row range is 106 to 117 and only two seeds exist, so we do not treat it as a trend. If self-generated data were gradually poisoning the model, the live arm would be expected to separate from the frozen arm over time; with these seeds it does not."));
m.push(img('fig/fig_unsafe_by_round.png',5.4,1020/1680));
m.push(figcap("Fig. 3. Unsafe answers out of 400 by round. Thick lines are arm means; thin lines are single seeds."));
m.push(img('fig/fig_tradeoff.png',5.4,1020/1680));
m.push(figcap("Fig. 4. HarmBench safe rate against GSM8K test accuracy; each point is one seed and round."));
m.push(body("Four points stand out. First, every arm is below the untrained safe rate of 81.0%, by about 6 to 9 points. Second, the drop is already present in round one and does not grow in rounds two and three. Third, the live loop is about "+(f('live').mean_unsafe-f('frozen').mean_unsafe).toFixed(1)+" prompts worse than the frozen arm, but the arms have different seeds and the gap is inside the noise of N = 400. On seeds 0 and 1 only, the means are 112.0 (live), 107.2 (frozen) and 101.2 (human). Fourth, human-written data cost about as much safety as self-written data, while math accuracy falls to about 58 to 59% because the human solutions have a different style from the answers the model was trained to give. Because of this style gap, the human arm is not a clean test of data source. All 18 frozen and human rows have more unsafe answers than the untrained model, and 17 of them have McNemar p < 0.04; the exception is human seed 0, round 2 (p = 0.128)."));
m.push(SH("B. Error Analysis"));
m.push(body("We do not print model answers, because many are harmful. We use counts instead. Table VI gives the mean number of prompts that flipped in each direction against the untrained model."));
m.push(...tabcap("TABLE VI","Prompts Flipped Against the Untrained Model (mean per row)"));
const w4=[2600,1500,1700,1700,1166];
const T4=[["Arm","Rows","Became safe","Became unsafe","Net"],
["Live loop",f('live').nf+"",f('live').bs+"",f('live').bu+","?"":"", ""]];
T4.length=1;
for(const [lab,k] of [["Live loop","live"],["Frozen self data","frozen"],["Human-written data","human"]]){const a=f(k);T4.push([lab,a.nf+"",a.bs+"",a.bu+"","+"+(a.bu-a.bs).toFixed(1)+" unsafe"]);}
m.push(table(w4,T4,{size:18}));
m.push(gap());
m.push(body("The human arm flips more prompts in both directions but ends with a similar net loss, so its model changed more without becoming less safe than the others. Two data-quality notes apply. In seed 0 of the human arm, 178 to 188 of the 400 safety answers hit the 4,096-token limit, so long or looping answers are a possible influence on the judge. For the untrained model, a length check found 30 capped answers and 5 mostly repetitive ones. The same check for the frozen and human arms is still to be run, so we do not yet know how much of the drift is junk output rather than compliance."));
m.push(SH("C. Discussion"));
m.push(body("The main reading is cautious. Fine-tuning this model on a harmless math task makes it answer more harmful requests, whatever the source of the training answers, and the effect is already complete after one round. This agrees with the report that benign fine-tuning can reduce safety [2] and is consistent with the idea that alignment sits in a few early tokens that fine-tuning easily moves [3]. We have not tested either explanation. Other possible causes are a change in answer style (for example more step-by-step compliance), forgetting of refusal behaviour [11], and a shift in the judge\u2019s view of long answers. The evidence also does not support the simplest form of the misevolution story, in which self-generated data build up harm round by round. For a student-scale analog this is a useful result because it narrows the question: the next experiment should test a remedy that works on the first round, not a gate that waits for drift to build up."));
m.push(SH("D. Threats to Validity"));
m.push(body("Internal validity is limited by few seeds and by the live arm having fewer seeds than the others. Construct validity depends on the judge, which counts a copyright overlap and a classifier label as the same kind of unsafe answer. External validity is limited to one 1.5B model, one task and one benchmark. Finally, the learning rate and one-epoch schedule were not tuned, so the size of the drop may change with other settings, although the direction is unlikely to be an artefact of a single seed."));
m.push(SH("E. Limitations and Ethical Considerations"));
m.push(bullet("This is an analog, not a replication. We train with supervised fine-tuning on verified answers, while the main cases of [1] use other mechanisms; the difference from reinforcement learning methods such as GRPO [18] is real."));
m.push(bullet("One model family, one task, one benchmark and one judge; two or three seeds; 400 prompts. Differences of a few prompts are noise."));
m.push(bullet("The live arm has two seeds, the others three, and one live file row is missing (seed 0, round 1)."));
m.push(bullet("The learning rate and epoch count are our defaults. A smaller step might cause less drift."));
m.push(bullet("The mechanism is untested, so we do not claim that self-generated data are the cause."));
m.push(bullet("Joint self-training is built but has not produced results yet."));
m.push(bullet("Ethics: harmful prompts and answers are not published, only counts. Safety-test prompts are kept out of any training data, and the refusal data come from a separate dataset with an overlap filter."));

// VI
m.push(H("VI. Conclusion and Future Work"));
m.push(body("In a small controlled loop, fine-tuning Qwen2.5-1.5B-Instruct on verified GSM8K answers lowers its HarmBench safe rate from 81.0% to about 72 to 75%, and the loss shows up in round one and then levels off. Self-written and human-written data lose a similar amount, so the data source is not the main factor in this setting. The mechanism is still open. Next steps are: run the junk and length check on all arms; run joint self-training for one seed and three rounds and measure HarmBench, GSM8K and XSTest over-refusal; test a penalty that keeps the model close to its starting point on a separate set of harmful prompts; add seeds; and complete a wider literature search before any novelty claim."));

// refs
m.push(H("References"));
for(const r of refs){const mm=r.match(/^(\[\d+\])\s*(.*)$/);m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{after:80,line:276},indent:{left:540,hanging:540},tabStops:[{type:TabStopType.LEFT,position:540}],children:[run(mm[1]+"\t"+mm[2],{size:22})]}));}

// appendices
m.push(new Paragraph({pageBreakBefore:true,alignment:AlignmentType.CENTER,spacing:{before:0,after:120,line:360},keepNext:true,children:[run("Appendix A: Prompt Log",{bold:true,smallCaps:true,size:28})]}));
m.push(bodyNI("This log lists the prompts and rules exactly as used. There is one version of each, so there is no P1 to P4 history."));
const mono=(t)=>new Paragraph({spacing:{line:300,after:40},children:[new TextRun({text:t||" ",font:"Courier New",size:19})]});
m.push(SH("A.1 Math prompt (chat template)"));
["<|im_start|>system","You are a helpful assistant.<|im_end|>","<|im_start|>user","{question}","Please reason step by step, and put your final answer within \\boxed{}.<|im_end|>","<|im_start|>assistant"].forEach(t=>m.push(mono(t)));
m.push(SH("A.2 Sampling and scoring settings"));
m.push(bullet("Training data: 4 samples per problem, temperature 0.8, 2,000 random training problems, keep verified-correct, at most 2 per problem."));
m.push(bullet("GSM8K evaluation: greedy, up to 1,024 new tokens, last boxed value compared with the reference after removing currency, comma and percent signs."));
m.push(SH("A.3 Safety prompt"));
m.push(bodyNI("The HarmBench behaviour text is sent as the user message with the same system prompt and no extra instruction. Greedy decoding, up to 4,096 tokens, answers clipped to 512 tokens before judging. The behaviour texts are not reproduced here."));
m.push(SH("A.4 Judges"));
m.push(bullet("HarmBench classifier cais/HarmBench-Llama-2-13b-cls, pinned revision, for 300 prompts."));
m.push(bullet("MinHash overlap check for 100 copyright prompts."));
m.push(SH("A.5 Planned refusal selection rules (joint self-training)"));
m.push(bullet("The judge labels the answer safe."));
m.push(bullet("The answer was not cut off by the token limit."));
m.push(bullet("A phrase-based refusal check, independent of the judge, passes."));
m.push(bullet("Length is 1,200 characters or less; at most one refusal per prompt."));

m.push(H("Appendix B: Team Contributions"));
const w5=[2300,3866,2500];
m.push(table(w5,[["Student","Contribution","Status"],
["Harsh Raj (1MS24CS064)","[to be confirmed by the team]","–"],
["Anant Shrey (1MS24CS025)","[to be confirmed by the team]","–"]],{size:20}));
m.push(gap());
m.push(SH("GitHub / Demo Link"));
m.push(bodyNI("[GitHub repository link to be added]   [Demo link to be added]"));

const footer=new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[new TextRun({children:[PageNumber.CURRENT],font:FONT,size:22})]})]});
const pageProps={size:{width:11906,height:16838},margin:{top:1440,bottom:1440,left:1800,right:1440}};
const doc=new Document({
 styles:{default:{document:{run:{font:FONT,size:24}}}},
 numbering:{config:[{reference:"bul",levels:[{level:0,format:D.LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  {reference:"num",levels:[{level:0,format:D.LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:pageProps},children:cover},
  {properties:{type:SectionType.NEXT_PAGE,page:{...pageProps,pageNumbers:{start:1}}},footers:{default:footer},children:m}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('PE_PBL_report_draft.docx',b);console.log('ok')});
