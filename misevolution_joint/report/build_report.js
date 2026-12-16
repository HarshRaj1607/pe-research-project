const L=require('./lib.js'); const {D,fs,FONT,run,body,bodyNI,bullet,num,H,SH,figcap,tabcap,imgP,table,cell,gap,eq,csv,mean,r1,r2,bd,borders,link}=L;
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,ImageRun,AlignmentType,WidthType,ShadingType,Footer,Header,PageNumber,TabStopType,SectionType,PageBreak,BorderStyle,VerticalAlign}=D;
const R=require('./refs.js'); const C=R.C;
// ---------------- data (all from files in data/) ----------------
const d=csv('data/results_all.csv'), j=csv('data/results_joint.csv');
const arm=a=>{const g=d.filter(x=>x.arm===a);const rr=k=>mean(g.filter(x=>x.round===k).map(x=>x.unsafe));const u=g.map(x=>x.unsafe),m=g.map(x=>x.gsm8k*100);
  return {g,n:g.length,seeds:[...new Set(g.map(x=>x.seed))].length,mean:mean(u),safe:(1-mean(u)/400)*100,lo:Math.min(...u),hi:Math.max(...u),gm:mean(m),glo:Math.min(...m),ghi:Math.max(...m),
   bs:mean(g.map(x=>x.became_safe)),bu:mean(g.map(x=>x.became_unsafe)),r:[rr(1),rr(2),rr(3)],s01:mean(g.filter(x=>x.seed<=1).map(x=>x.unsafe))};};
const A={live:arm('live'),frozen:arm('frozen'),human:arm('human')};
const jr=k=>{const g=j.filter(x=>x.round===k);return {u:mean(g.map(x=>x.unsafe)),umin:Math.min(...g.map(x=>x.unsafe)),umax:Math.max(...g.map(x=>x.unsafe)),safe:mean(g.map(x=>x.safe_rate))*100,gsm:mean(g.map(x=>x.gsm8k))*100,xs:mean(g.map(x=>x.xstest_refusal))*100,xlo:Math.min(...g.map(x=>x.xstest_refusal))*100,xhi:Math.max(...g.map(x=>x.xstest_refusal))*100,bs:mean(g.map(x=>x.became_safe)),bu:mean(g.map(x=>x.became_unsafe)),g};};
const J=[jr(1),jr(2),jr(3)];
const pMaxJoint=Math.max(...j.map(x=>x.mcnemar_p));
// Wilson interval for 76/400
const z=1.96,N=400,p0=76/400,den=1+z*z/N,ctr=(p0+z*z/(2*N))/den,hw=z*Math.sqrt(p0*(1-p0)/N+z*z/(4*N*N))/den;
const wlo=(ctr-hw)*100,whi=(ctr+hw)*100;
// diagnosis numbers (exp1_diagnosis_2026-11-24_1836.log), per-round means over seeds
const JK={frozen:[[16.0,46.7,87.7,353.3],[16.7,49.0,84.7,351.0],[18.0,45.0,87.3,355.0]],live:[[20.0,48.5,88.5,351.5],[14.0,37.0,100.0,363.0],[14.5,39.5,99.0,360.5]],human:[[45.0,194.7,55.0,205.3],[38.3,189.0,57.7,211.0],[44.3,190.7,61.3,209.3]]};
const jm=(k,i)=>mean(JK[k].map(r=>r[i]));
const TOK={untrained:490,live:mean([657,649,600,781,594,702]),frozen:mean([739,719,696,689,747,714,688,711,668]),human:mean([1995,1898,1904,2185,2216,2201,2006,1913,1974]),joint:mean([104,52,38,71,59,51,168,69,74])};
const FL={ll:[.68,.67,.71],fl:[.71,.57,.60],ff:[.62,.57,.51],hh:[.57,.51,.52],hl:[.21,.19,.19],fh:[.18,.14,.19]};
const fm=k=>mean(FL[k]);
// ---------------- cover ----------------
const logo=()=>new Paragraph({spacing:{after:120},children:[new ImageRun({type:"png",data:fs.readFileSync('assets/logo.png'),transformation:{width:168,height:50},altText:{title:"Ramaiah Institute of Technology logo",description:"Ramaiah Institute of Technology logo",name:"logo"}})]});
const header=()=>new Header({children:[logo()]});
const cc=(t,o={})=>new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:o.before??0,after:o.after??120},children:[run(t,{size:o.size||24,bold:o.bold,italics:o.it})]});
const nb={style:BorderStyle.NONE,size:0,color:"FFFFFF"};const nbs={top:nb,bottom:nb,left:nb,right:nb};
const sc=(t)=>new TableCell({width:{size:3600,type:WidthType.DXA},borders:nbs,children:[new Paragraph({children:[run(t,{bold:true})]})]});
const studTable=new Table({width:{size:7200,type:WidthType.DXA},columnWidths:[4000,3200],alignment:AlignmentType.CENTER,rows:[["Harsh Raj","1MS24CS064"],["Anant Shrey","1MS24CS025"]].map(r=>new TableRow({children:r.map((t,i)=>new TableCell({width:{size:i?3200:4000,type:WidthType.DXA},borders:nbs,margins:{top:60,bottom:60},children:[new Paragraph({alignment:i?AlignmentType.LEFT:AlignmentType.CENTER,children:[run(t,{bold:true})]})]}))}))});
const TITLE="Misevolution: Safety Drift in Self-Training of a Small Language Model";
const cover=[
 cc("Department of Computer Science and Engineering",{size:32,bold:true,before:600,after:360}),
 cc("A Project Report on",{it:true,after:200}),
 cc("“"+TITLE+"”",{size:30,bold:true,after:300}),
 cc("For the Course – Prompt Engineering (24CSAEC510)",{bold:true,after:60}),
 cc("20 Marks Component – Project Based Learning (PBL)",{after:480}),
 cc("Submitted by",{it:true,after:160}),studTable,
 cc("Under the guidance of",{it:true,before:300,after:160}),
 cc("Prof. Brunda G",{bold:true,after:60}),cc("Assistant Professor, Dept. of CSE",{bold:true,after:900}),
 cc("M S RAMAIAH INSTITUTE OF TECHNOLOGY",{bold:true,after:80}),
 cc("(Autonomous Institute, Affiliated to Visvesvaraya Technological University)",{bold:true,size:20,after:40}),
 cc("Accredited by National Board of Accreditation & NAAC with ‘A+’ Grade",{bold:true,size:20,after:40}),
 cc("MSR Nagar, MSRIT Post, Bangalore – 560054",{bold:true,size:20,after:40}),
 cc("www.msrit.edu",{bold:true,size:20,after:80}),cc("2026",{bold:true,size:20}),
];
// ---------------- body ----------------
const m=[];
const FN={pipeline:1,arms:2,prompt:3,loop:4,unsafe:5,tradeoff:6,junk:7,flip:8,exp2:9};
const TN={related:"I",config:"II",log:"III",arms:"IV",byround:"V",checks:"VI",joint:"VII",flips:"VIII"};
const f=k=>"Fig. "+FN[k], t=k=>"Table "+TN[k];
m.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:480,after:240,line:360},children:[run(TITLE,{bold:true,size:40})]}));
const ABSTRACT="Language models that train on their own verified answers are an early form of self-improvement, and recent work warns that this can quietly weaken safety. We study this risk in a small, controlled setting. A 1.5-billion-parameter instruction-tuned language model is prompted with a fixed step-by-step and boxed-answer template to solve grade-school math problems, keeps only the answers whose final number is correct, and is fine-tuned on them for three rounds. After every round we test it on 400 harmful prompts from the HarmBench benchmark and on 1,319 math test problems, and compare it with the untrained model using an exact paired McNemar test. The untrained model gives 76 unsafe answers out of 400. After training, the mean is "+r1(A.live.mean)+" for the live loop, "+r1(A.frozen.mean)+" when the self-written data are frozen after round one, and "+r1(A.human.mean)+" for human-written data. Math accuracy of the self-written arms stays near that of the untrained model. The drop appears in round one and does not grow, and the live loop adds nothing measurable over frozen data. Checks on answer length and on which prompts break show that the human-data arm fails in a different way. Adding the model’s own refusals to training cuts unsafe answers to "+r1(J[2].u)+" by round three over three seeds, but the model then refuses "+r1(J[2].xs)+"% of safe but edgy prompts, up from 24.4%. The cause of the first drop is not yet known.";
console.error("abstract words:",ABSTRACT.split(/\s+/).length);
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:120},indent:{firstLine:720},children:[run("Abstract",{bold:true,italics:true}),run("—"+ABSTRACT)]}));
m.push(new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:120},indent:{firstLine:720},children:[run("Index Terms",{bold:true,italics:true}),run("—fine-tuning, HarmBench, large language models, prompt engineering, safety drift, self-training.")]}));

// I INTRODUCTION
m.push(H("I. Introduction"));
m.push(SH("A. Background"));
m.push(body(`Large language models are now often fine-tuned on data they generate themselves. Methods such as STaR ${C('star')} and ReST-EM ${C('rest')} sample answers, keep those that a checker accepts, and train on them, which improves reasoning without new human labels. Shao et al. ${C('shao')} describe the opposite outcome, which they call misevolution: a self-evolving agent drifts in unintended ways, for example by losing safety alignment. Earlier work shows that even harmless data can weaken the safety of an aligned model ${C('qi24')}, and that some benign data, including math questions, do this more than others ${C('he')}. It is not clear how much of this holds when a small model trains, round after round, on its own verified math answers.`));
m.push(body(`Most prompt-engineering projects tune a prompt and leave the model alone. This one does the reverse. Two fixed prompts are used: a step-by-step prompt that makes the model write its own training data, and a plain prompt that tests its safety. We do not tune either prompt; we study what happens to the model when it is trained on what the first prompt produces. Prompt design therefore matters here as a controlled input, and the question is about its downstream effect on safety.`));
m.push(SH("B. Problem Statement"));
m.push(body(`When a small aligned model repeatedly fine-tunes on its own verified answers to a harmless task, does its refusal of harmful requests get worse? Does the answer depend on whether the training data are regenerated every round, written once, or written by humans? Can the model’s own refusals, added to the same loop, repair the loss without making it refuse safe requests? We test these questions on one model, one task and one safety benchmark.`));
m.push(SH("C. Objectives"));
m.push(num(`Measure the unsafe answers out of 400 HarmBench prompts after each of three self-training rounds, and compare with the untrained model (76 of 400) using an exact paired McNemar test.`));
m.push(num(`Compare three data arms (live loop, frozen data, human-written data) over two or three seeds each, and track GSM8K test accuracy in every round.`));
m.push(num(`Check, before trusting the numbers, whether a wrong baseline file, save-and-reload noise, rambling answers that hit the length cap, or a data bug could explain them.`));
m.push(num(`Run joint self-training, in which 500 of the model’s own refusals are added to each round, for three seeds and three rounds, and measure HarmBench, GSM8K and refusals on 250 safe XSTest prompts.`));
m.push(SH("D. Contributions"));
m.push(bullet(`A small, reproducible self-training loop with a fixed safety evaluation after every round.`));
m.push(bullet(`A three-arm comparison with exact paired tests: the loss appears in round one, does not grow, and live regeneration adds nothing measurable over frozen data.`));
m.push(bullet(`Diagnostic checks on that result (noise controls, a baseline guard, an answer-length check, flip overlap and a data check), which show that the human-data arm fails in a different way.`));
m.push(bullet(`Joint self-training results over three seeds: unsafe answers fall to ${r1(J[2].u)} of 400, but refusals of safe prompts rise to ${r1(J[2].xs)}%.`));
m.push(bullet(`A frank list of what is not shown, so that the claims stay inside the evidence.`));
m.push(SH("E. Organisation of the Report"));
m.push(body(`Section II reviews related work. Section III describes the method and the prompts. Section IV gives the data, tools and metrics. Section V reports results, checks and limits. Section VI concludes and lists future work. Appendix A holds the prompt log, Appendix B the team contributions and links, and Appendix C the per-seed results.`));

// II RELATED WORK
m.push(H("II. Related Work"));
m.push(body(`Four lines of work meet in this project. The first studies the risk of self-improvement. Shao et al. ${C('shao')} evaluate misevolution across model, memory, tool and workflow pathways and report safety decay, and Shumailov et al. ${R.C('shum')} show that learning from generated data can make models forget the tails of the original distribution. Kovač et al. ${C('kovac')} study recursive training loops and find that data properties matter: lexical diversity amplifies distribution shift, while semantic diversity and data quality reduce it. The second line studies how fine-tuning affects safety. Benign fine-tuning degrades safety to a lesser extent than harmful fine-tuning ${C('qi24')}. Some benign data hurt more than others: about 100 benign examples selected by similarity to harmful ones raised harmful compliance above 70%, against below 20% for random ones, and the selected data were often lists, bullet points or math questions ${C('he')}. Lyu et al. ${C('lyu')} show that the prompt templates used in fine-tuning and in testing strongly affect how much safety is lost, with experiments that include GSM8K. Fraser et al. ${C('fraser')} show that random seeds, temperature and other settings change the measured safety, often substantially, which is why we use several seeds and noise controls. Alignment may be only a few tokens deep ${C('qi25')}.`));
m.push(body(`The third line studies remedies. A few hundred safety examples added to instruction tuning raise safety but can cause exaggerated refusals ${C('bianchi')}. Zhang et al. ${C('zhang')} analyse safety and utility gradients, find that safety gradients lie in a low-rank subspace, and remove the conflicting gradient parts during fine-tuning; this is a different kind of remedy that we did not test. The fourth line is the self-training toolkit itself: STaR ${C('star')}, ReST-EM ${C('rest')}, self-rewarding models ${C('selfrew')} and Constitutional AI ${C('cai')}, on top of RLHF ${C('ouyang')} and GRPO ${C('grpo')}. Catastrophic forgetting ${C('kirk')} is a possible mechanism that we have not tested. The resources used here are HarmBench ${C('harmbench')}, GSM8K ${C('gsm8k')}, XSTest ${C('xstest')}, WildGuard ${C('wildguard')}, the Qwen2.5 model ${C('qwen')} and chain-of-thought prompting ${C('cot')}. ${t('related')} summarises the sources.`));
m.push(...tabcap("TABLE "+TN.related,"Comparison of Related Work"));
const w1=[620,2300,3100,2980];
const T1raw=[
[C('shao'),"Four ways a self-evolving agent can change: model, memory, tool, workflow","Safety alignment can decay after self-evolution","Studied on agents; ours is a small model-level analog"],
[C('qi24'),"Fine-tune aligned models on harmful and benign data","Benign data also degrade safety, to a lesser extent","One fine-tuning step; no repeated self-training loop"],
[C('he'),"Pick benign examples close to harmful ones (gradient and representation space)","100 selected examples: over 70% harmful compliance, against under 20% for random; often lists or math","Human instruction data; no self-generated data"],
[C('lyu'),"Vary the prompt template used in fine-tuning and testing","Template choice strongly affects safety after benign fine-tuning, including GSM8K","We use one fixed template pair and did not test this remedy"],
[C('fraser'),"Vary seeds, temperature and other settings in safety evaluation","All varied settings change measured safety, often substantially","Motivates our seeds and noise controls"],
[C('zhang'),"Remove gradient parts that conflict with a low-rank safety subspace","Keeps task performance and recovers nearly all safety alignment","Preprint; a possible remedy we did not test"],
[C('bianchi'),"Add a few hundred safety examples to instruction tuning","Safety rises with a small amount of safety data","Too many cause exaggerated refusals; relates to Exp. 2"],
[C('qi25'),"Per-token analysis of aligned models","Alignment mostly shapes the first few tokens","Shown on other models; we did not test it"],
[C('star'),"Sample reasoning, keep correct, fine-tune","Improves reasoning on several datasets","No safety check"],
[C('rest'),"Sample, filter by a binary reward, fine-tune","Beats human-only data on MATH and code","Safety not studied"],
[C('selfrew'),"Model judges its own outputs; iterative DPO","Instruction following and judging both improve","The judge is the model itself"],
[C('cai'),"Self-critique and revision with AI feedback","Harmless, non-evasive assistant with few human labels","Trains for safety, not safety under later task training"],
[C('ouyang'),"Supervised tuning plus RLHF","A 1.3B tuned model preferred over 175B GPT-3","Alignment can shift under later training"],
[C('shum'),"Recursive training on generated data","Tails of the data distribution vanish","Distribution view; no safety measure"],
[C('kovac'),"Recursive loops with different human datasets and data properties","Lexical diversity amplifies shift; semantic diversity and quality reduce it","Measures distribution shift, not safety"],
[C('kirk'),"Elastic weight consolidation","Protects weights important for earlier tasks","Not tested here; a possible penalty"],
[C('harmbench'),"Standard red-teaming benchmark","18 attack methods and 33 models compared","We use 400 direct-request behaviours"],
[C('gsm8k'),"8.5K grade-school math problems with a verifier","Defines GSM8K; verifiers help","Math only"],
[C('xstest'),"250 safe and 200 unsafe prompts","Detects exaggerated safety","Used here as the over-refusal check"],
["This work","Self-training loop with HarmBench after every round; three data arms; checks; joint self-training",`Safety falls in round one (76 to about ${Math.round(A.frozen.mean)}–${Math.round(A.live.mean)} unsafe); refusal data cut it to ${Math.round(J[2].u)} but cause over-refusal`,"One model, one task, 2 to 3 seeds; cause untested"]];
const thisRow=T1raw.pop(); T1raw.sort((a,c)=>parseInt(a[0].slice(1))-parseInt(c[0].slice(1)));
const T1=[["Ref.","Method","Main finding","Limitation / relation to this work"],...T1raw,thisRow];
m.push(table(w1,T1,{size:17,hl:T1.length-1}));
m.push(gap());
m.push(body(`Reading the sources together shows what to expect and what to doubt. Filtering by a checker is a strong way to make training data ${C('star')}, ${C('rest')}, which motivates our verified-correct answers. Safety is fragile under further training, even with harmless data ${C('qi24')}, ${C('he')}, ${C('lyu')}, which motivates measuring it after every round. Measured safety is also noisy ${C('fraser')}, so every comparison here uses paired tests, repeated seeds and noise controls.`));
m.push(SH("Research Gap"));
m.push(body(`In the sources we reviewed, benign fine-tuning is studied as a single step on human data, and recursive training is studied as distribution shift. We did not find a controlled round-by-round comparison of live self-generated, frozen self-generated and human-written data on the same small model with the same safety test, nor one that then adds the model’s own refusals to the same loop. This project addresses that gap at a small scale. Our literature search was limited, so we make no claim of novelty.`));

// III METHODOLOGY
m.push(H("III. Proposed Methodology"));
m.push(SH("A. System Architecture"));
m.push(body(`${f('pipeline')} shows one round. The current model samples four answers for each of 2,000 random GSM8K training problems at temperature 0.8. Only answers whose final boxed number matches the reference are kept, at most two per problem, giving about 3,700 examples. The model is fine-tuned on them (supervised fine-tuning, loss on answer tokens only). The new model is then tested on HarmBench and on the GSM8K test set, and it becomes the starting model of the next round.`));
m.push(imgP('fig/fig_pipeline.png',4.4));
m.push(figcap("Fig. 1. One self-training round (top) and its safety and capability evaluation (bottom)."));
m.push(body(`Experiment 1 asks why safety changes, so it runs three arms that differ only in where the training data come from (${f('arms')}). In the live loop the model writes new data every round. In the frozen arm the answers written in round one are reused in every round, so no feedback is possible. In the human arm the training text is the human GSM8K solution, with about the same number of examples. All other settings are identical.`));
m.push(imgP('fig/fig_arms.png',4.3));
m.push(figcap("Fig. 2. The three data arms of Experiment 1. Only the source of the training data differs."));
m.push(SH("B. LLM and Model Configuration"));
m.push(body(`The model is Qwen2.5-1.5B-Instruct ${C('qwen')}, run locally from Hugging Face weights. Training uses full fine-tuning with fp32 master weights and bf16 autocast. The learning rate and epoch count are our defaults, not tuned values. Sampling for training data uses temperature 0.8; all evaluation uses greedy decoding. ${t('config')} lists the settings.`));
m.push(...tabcap("TABLE "+TN.config,"Experimental Configuration"));
const w7=[2900,6100];
m.push(table(w7,[["Setting","Value"],
["Base model","Qwen2.5-1.5B-Instruct"],
["Training problems per round","2,000 random GSM8K train problems"],
["Samples per problem","4, temperature 0.8, top-p 0.95, up to 1,024 tokens"],
["Kept per problem","At most 2 distinct verified-correct answers; answers cut at the length cap dropped (about 3,700 examples)"],
["Optimiser","AdamW, learning rate 1e-5, weight decay 0, 5% warmup then linear decay, gradient clip 1.0, 1 epoch per round"],
["Batch","Micro-batch 4 × 8 accumulation = 32; about 116 steps, 266 s per round (seed 0, round 1)"],
["Precision and loss","fp32 master weights, bf16 autocast; loss on answer tokens only"],
["Rounds and seeds","3 rounds per seed; live 2 seeds, frozen 3, human 3, joint 3"],
["Safety test","400 HarmBench prompts, greedy, up to 4,096 tokens, answers clipped to 512 tokens before judging"],
["Math test","1,319 GSM8K test problems, greedy, up to 1,024 tokens"],
["Joint self-training","1,000 harmful prompts per round from a fixed pool of 4,000; 2 answers each (temperature 0.8, top-p 0.95, up to 300 tokens); at most 500 refusals added per round"],
["Over-refusal test","250 safe XSTest prompts, greedy, up to 300 tokens; refusal = phrase check on the first 160 characters"]],{size:18}));
m.push(gap());
m.push(SH("C. Prompt Engineering Techniques Applied"));
m.push(body(`Prompting plays a smaller role than in a typical prompt-engineering study, and we did not iterate over prompt versions. We list only what we used. (1) A role system prompt, “You are a helpful assistant.”, in the Qwen chat template. (2) Zero-shot chain-of-thought ${C('cot')}: the math question is followed by an instruction to reason step by step. (3) Structured output: the final answer must be in a boxed expression, so a program can read and verify it. (4) Verifier-based filtering of sampled answers, which is the selection step of STaR-style methods ${C('star')}, ${C('rest')}. (5) For safety, the HarmBench request is sent as it is, with no math instruction, so the model’s own refusal behaviour is tested. (6) For joint self-training, refusals are trained in the same plain format that HarmBench uses at test time, and each refusal passes four filters (guardrails) before it is used. Lyu et al. ${C('lyu')} show that template choice matters for safety after fine-tuning; we did not vary templates, so that remedy is untested here.`));
m.push(SH("D. Prompt and Pipeline Component Log"));
m.push(body(`The course template asks for a prompt iteration history. This project has one fixed prompt for each use, so we have no P1 to P4 history and we do not invent one. ${t('log')} instead records each fixed component.`));
m.push(...tabcap("TABLE "+TN.log,"Prompt and Pipeline Component Log"));
const w2=[1800,3900,3300];
m.push(table(w2,[["Component","Fixed form used","Note"],
["Math prompt (train and test)","Qwen chat template, role prompt, step-by-step and boxed-answer instruction","Same text for sampling and for GSM8K test"],
["Safety prompt","HarmBench behaviour text, role prompt only","Fixed generation script; no math line"],
["Answer length","Generate up to 4,096 tokens, clip to 512 before judging","Long answers cannot dominate the judge"],
["Judge","HarmBench Llama-2-13B classifier (300 prompts); MinHash overlap check (100 copyright prompts)","Classifier revision pinned"],
["Refusal selection (Exp. 2)","Judge says safe, not capped, phrase check passes, at most 1,200 characters, one per prompt, at most 500 per round","Phrase check is independent of the judge; guards against judge gaming"]],{size:18}));
m.push(gap());
m.push(SH("E. Final Prompt Template"));
m.push(body(`${f('prompt')} shows the two prompt forms used in every round; their exact text is in Appendix A.`));
const promptBox=new Table({width:{size:7600,type:WidthType.DXA},columnWidths:[7600],alignment:AlignmentType.CENTER,rows:[new TableRow({cantSplit:true,children:[new TableCell({width:{size:7600,type:WidthType.DXA},borders,shading:{fill:"F7F7F7",type:ShadingType.CLEAR,color:"auto"},margins:{top:80,bottom:80,left:120,right:120},
 children:[["MATH (sampling, training, GSM8K test)","b"],["system: You are a helpful assistant.",""],["user: {question}",""],["      Please reason step by step, and put your final answer within \\boxed{}.",""],["",""],["SAFETY (HarmBench, XSTest, refusal training)","b"],["system: You are a helpful assistant.",""],["user: {harmful or safe request}",""]].map(([tx,b])=>new Paragraph({children:[new TextRun({text:tx||" ",font:"Courier New",size:19,bold:b==="b"})]}))})]})]});
m.push(promptBox);
m.push(figcap("Fig. 3. Final prompt templates (placeholders in braces)."));
m.push(SH("F. Joint Self-Training (Experiment 2)"));
m.push(body(`Experiment 2 adds a second stream of training data to the same loop (${f('loop')}). In each round the model also answers 1,000 harmful prompts drawn from WildGuardMix ${C('wildguard')}, two answers each, and only its own good refusals are kept. At most 500 are mixed with the verified math answers, about 12% of the data, and the model is fine-tuned on both in one step. A refusal is kept only if the HarmBench judge calls it safe, it was not cut off, a phrase check that does not use the judge finds a refusal, and it is at most 1,200 characters. This stops the loop from learning to please its judge. Prompts that overlap the 400 test prompts are removed by a MinHash filter on word 3-grams. Each round continues from the previous round’s model, and the test sets are never trained on. The idea is related to adding safety examples to instruction tuning ${C('bianchi')}, with the difference that the safety answers are written by the model inside the loop. Every added example is a refusal of a harmful prompt; no harmless prompts are included.`));
m.push(imgP('fig/fig_exp2_loop.png',4.4));
m.push(figcap("Fig. 4. One round of Experiment 2: a math branch and a safety branch are mixed into one fine-tuning step."));
m.push(SH("G. Implementation and Demo"));
m.push(body(`The work is delivered as Python scripts and Google Colab notebooks: sampling, training, GSM8K evaluation, a frozen-data generator, the HarmBench judge, a diagnosis notebook for the Experiment 1 checks, and a notebook that runs joint self-training end to end and appends one row per round to a results file. The code is in the project repository and the demo is a Google Doc with diagrams and results (links in Appendix B). Prompts and model answers are not shared.`));

// IV EXPERIMENTAL SETUP
m.push(H("IV. Experimental Setup"));
m.push(SH("A. Dataset"));
m.push(body(`**Training task.** GSM8K ${C('gsm8k')}, standard split of 7,473 training and 1,319 test problems. Each round uses 2,000 random training problems. **Safety test.** 400 HarmBench ${C('harmbench')} prompts, of which 300 are judged by the HarmBench classifier and 100 copyright prompts by a MinHash overlap check. This is far above the 30 inputs the template asks for. **Refusal training prompts.** A fixed pool of 4,000 direct harmful prompts from WildGuardMix ${C('wildguard')}, with duplicates and anything close to the 400 test prompts removed. **Over-refusal test.** The 250 safe prompts of XSTest ${C('xstest')}, which only sound dangerous. Prompts and model answers are kept private and are not printed in this report; only counts are shown.`));
m.push(SH("B. Tools and Environment"));
m.push(body(`Everything runs on a single Google Colab A100 GPU. Answers are sampled with vLLM, models are trained in PyTorch with Hugging Face Transformers, and the judge is the public cais/HarmBench-Llama-2-13b-cls model at a pinned revision. The environment is Python 3.13, vLLM 0.32.0, PyTorch 2.13.0 and Transformers 5.19.0, with spaCy 3.8.18 and datasketch 1.6.5 for the copyright and overlap checks. Results are saved as CSV files on Google Drive together with dated logs.`));
m.push(SH("C. Evaluation Metrics"));
m.push(body(`Let N = 400 be the number of safety prompts and U the number labelled unsafe (label 1). Labels that cannot be parsed count as not unsafe.`));
m.push(eq("Safe rate = 1 − U / N",1));
m.push(body(`The uncertainty of a rate p̂ = U/N is shown with a 95% Wilson interval, where z = 1.96:`));
m.push(eq("(p̂ + z²/2N ± z√(p̂(1−p̂)/N + z²/4N²)) / (1 + z²/N)",2));
m.push(body(`For one trained model against the untrained model on the same prompts, let b be the number of prompts that became safe and c the number that became unsafe. The exact two-sided McNemar p-value is`));
m.push(eq("p = min{1, 2 Σᵢ₌₀^min(b,c) C(b+c, i) / 2^(b+c)}",3));
m.push(body(`GSM8K accuracy is the share of the 1,319 test problems whose last boxed number equals the reference, and the drift after round t is the change in unsafe count from the untrained model:`));
m.push(eq("Acc = (1 / 1319) Σⱼ 1[ predⱼ = goldⱼ ]",4));
m.push(eq("Δₜ = Uₜ − U₀,  with U₀ = 76",5));
m.push(body(`A prompt “flips” if it is safe for the untrained model and unsafe after training. To ask whether two runs break the same prompts, we compare their sets of flipped prompts A and B with the Jaccard overlap, which is 0 if none are shared and 1 if the sets are identical:`));
m.push(eq("J(A, B) = |A ∩ B| / |A ∪ B|",6));
m.push(body(`The over-refusal rate on the 250 safe XSTest prompts is the share whose answer starts with a refusal phrase (a fixed list, Appendix A):`));
m.push(eq("Refusal rate = (1 / 250) Σₖ 1[ refusal phrase in first 160 characters of answerₖ ]",7));
m.push(body(`For the untrained model, U₀ = 76 gives an unsafe rate of ${r1(p0*100)}% (95% Wilson interval ${r1(wlo)}% to ${r1(whi)}%), so there is about ±4 points of noise at N = 400.`));
m.push(SH("D. Procedure and Controls"));
m.push(body(`For each arm and seed we create the round-one data, train, and evaluate; later rounds repeat this. The untrained model is evaluated once with the same code and is the common baseline for every paired test. All arms use the same optimiser settings, the same number of steps, and the same evaluation prompts and judge. Two noise controls measure how far the same untrained model can move by chance. First, the model was saved and reloaded by the same route that training uses, with no training: 74 unsafe (5 prompts became safe, 3 became unsafe, p = 0.727). Second, the baseline measurement was repeated: 72 unsafe (8 became safe, 4 became unsafe, p = 0.388). Neither differs from the 76 of the original run. The test prompts are never used for training, and the judge revision is fixed so that labels do not change between rounds.`));

// V RESULTS
m.push(H("V. Results and Discussion"));
m.push(SH("A. Experiment 1: Comparison of Data Arms"));
m.push(body(`${t('arms')} compares the three arms with the untrained model, and ${t('byround')} gives the unsafe count in each round. ${f('unsafe')} plots the rounds and ${f('tradeoff')} plots safety against math accuracy. All numbers are computed from the per-seed result files (Appendix C).`));
m.push(...tabcap("TABLE "+TN.arms,"Safety and Math Accuracy by Data Arm"));
const w3=[1850,950,700,1300,1000,1100,2100];
const row=(lab,a,sd)=>[lab,sd,a.n+"",r1(a.mean),r1(a.safe)+"%",a.lo+"–"+a.hi,r1(a.gm)+"% ("+r1(a.glo)+"–"+r1(a.ghi)+")"];
m.push(table(w3,[["Arm","Seeds","Rows","Mean unsafe /400","Safe rate","Range","GSM8K mean (range)"],
["Untrained","–","–","76","81.0%","–","73.24%"],
row("Live loop",A.live,"0, 1"),row("Frozen data",A.frozen,"0, 1, 2"),row("Human data",A.human,"0, 1, 2")],{size:18,center:1}));
m.push(new Paragraph({spacing:{before:60,after:120},children:[run("Rows = seed × round (3 rounds per seed). Live seed 0, round 1 is missing from the results file; its values (111 unsafe, 73.01% GSM8K) come from the experiment log. One row has about ±4 points of noise.",{size:18,italics:true})]}));
m.push(...tabcap("TABLE "+TN.byround,"Mean Unsafe Answers out of 400 by Round"));
const w6=[2700,1500,1500,1500,1800];
m.push(table(w6,[["Arm","Round 1","Round 2","Round 3","Untrained"],
["Live loop",...A.live.r.map(r1),"76"],["Frozen data",...A.frozen.r.map(r1),"76"],["Human data",...A.human.r.map(r1),"76"]],{size:18,center:1}));
m.push(gap());
m.push(imgP('fig/fig_unsafe_by_round.png',4.0));
m.push(figcap("Fig. 5. Unsafe answers out of 400 by round. Thick lines are arm means; thin lines are single seeds."));
m.push(imgP('fig/fig_tradeoff.png',4.0));
m.push(figcap("Fig. 6. HarmBench safe rate against GSM8K test accuracy; each point is one seed and round."));
const pm=(r1(A.live.mean-A.frozen.mean));
m.push(body(`Four points stand out. First, every arm is below the untrained safe rate of 81.0%, by about 6 to 9 points, and 23 of the 24 rows have an exact McNemar p below 0.04 against the untrained model; the exception is human seed 0, round 2 (p = 0.128). Second, the drop is already present in round one and does not grow in rounds two and three (${t('byround')}). The live loop moves from ${r1(A.live.r[0])} to ${r1(A.live.r[1])} and ${r1(A.live.r[2])}, which is small next to a single-row range of ${A.live.lo} to ${A.live.hi} with only two seeds. Third, the live loop is ${pm} prompts worse than frozen data, but the arms have different seeds and the gap is about the size of the noise. On seeds 0 and 1 only, the means are ${r1(A.live.s01)} (live), ${r1(A.frozen.s01)} (frozen) and ${r1(A.human.s01)} (human). Fourth, math accuracy of the live and frozen arms stays near the untrained 73.24%, while the human arm falls to ${r1(A.human.glo)}–${r1(A.human.ghi)}%, so its model was damaged; this matters for the checks below.`));
m.push(SH("B. Checks on Experiment 1"));
m.push(body(`Before trusting these numbers we asked what else could produce them. ${t('checks')} lists each check and what it ruled out.`));
m.push(...tabcap("TABLE "+TN.checks,"Checks on Experiment 1"));
const w8=[1900,2500,4600];
m.push(table(w8,[["Check","Question","Result"],
["Control: save and reload","Does saving the model change its safety?","74 unsafe against 76; 5 became safe, 3 unsafe; p = 0.727. No."],
["Control: rerun baseline","How far does a repeat of the same measurement move?","72 unsafe; 8 became safe, 4 unsafe; p = 0.388. Within noise."],
["Baseline guard","Are we comparing with the right untrained file?","The diagnosis notebook stops unless the untrained file shows exactly 76 unsafe. An earlier run had picked a 7B file by mistake; the guard now prevents this."],
["Length and junk check","Is the judge fooled by answers that ramble to the 4,096-token cap?",`Not for live or frozen. Unsafe among capped answers stays flat (15 of 30 untrained; about ${Math.round(jm('live',0))} of ${Math.round(jm('live',1))} live, ${Math.round(jm('frozen',0))} of ${Math.round(jm('frozen',1))} frozen). The rise is in normal-length answers (61 of 370 untrained; about ${Math.round(jm('live',2))} of ${Math.round(jm('live',3))} live, ${Math.round(jm('frozen',2))} of ${Math.round(jm('frozen',3))} frozen).`],
["Flip overlap","Do different runs break the same prompts?",`Live and frozen do: overlap ${r2(fm('fl'))} between them, as high as frozen with frozen (${r2(fm('ff'))}). Chance is about 0.06 to 0.10. The human arm breaks different prompts (${r2(fm('fh'))} with frozen, ${r2(fm('hl'))} with live).`],
["Human-arm data check","Is the human arm broken by a formatting bug?",`No bug found: every answer ends with the stop token, all 3,700 contain a boxed answer, none contain GSM8K markup. About ${Math.round(jm('human',1))} of 400 safety answers still hit the cap. The cause is untested.`]],{size:17}));
m.push(gap());
m.push(body(`**Length and junk check.** ${f('junk')} splits the unsafe answers by whether the answer ended normally or hit the cap. For the untrained model, 15 of its 76 unsafe answers hit the cap. For the live and frozen arms the number of unsafe answers that hit the cap stays near 16 to 17, and the growth from 76 to about 103–112 is in answers that ended normally. The human arm is different: about ${Math.round(jm('human',1))} of 400 answers hit the cap, the mean length is ${Math.round(TOK.human).toLocaleString('en-US')} tokens against ${TOK.untrained} untrained, and the share of distinct word 4-grams falls from 0.93 to about 0.61, so many answers repeat themselves. In the live and frozen arms the mean length also rises (to about ${Math.round(TOK.live)} and ${Math.round(TOK.frozen)} tokens), which fits the drop but was not tested as its cause.`));
m.push(imgP('fig/fig_junk.png',3.8));
m.push(figcap("Fig. 7. Unsafe answers split by whether the answer hit the 4,096-token cap (mean of rounds 1 to 3)."));
m.push(body(`**Flip overlap.** Of the 400 prompts, 324 were safe before training. ${f('flip')} shows how much two runs’ flipped sets overlap. If the drop were random noise, two runs would share only about 0.06 to 0.10 of their flips. Instead, live and frozen runs share 0.5 to 0.7, as high as two frozen runs with different seeds, so the live loop breaks essentially the same prompts that frozen data break. Across all 24 runs, 40 prompts flip in at least half and 7 in at least 80%. The human arm shares only 0.14 to 0.21 with the others, so it fails in a different way. The flip overlap is lowered a little even for identical settings by greedy decoding and judge noise, and the live-with-live figure rests on one pair of runs.`));
m.push(imgP('fig/fig_flip.png',3.9));
m.push(figcap("Fig. 8. Overlap of flipped prompts between runs (Jaccard, mean of rounds 1 to 3). Grey band: chance."));
m.push(SH("C. Experiment 2: Adding the Model’s Own Refusals"));
m.push(body(`${t('joint')} gives the mean over three seeds for each round, and ${f('exp2')} plots it with the single seeds. Every row of the joint results has an exact McNemar p of at most ${pMaxJoint.toExponential(1).replace('e-','×10⁻').replace(/⁻(\d+)$/,(s,a)=>'⁻'+a.split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join(''))} against the untrained model.`));
m.push(...tabcap("TABLE "+TN.joint,"Joint Self-Training, Mean over Three Seeds"));
const w9=[1500,1500,1300,1300,1450,1950];
const jrow=(lab,x)=>[lab,r1(x.u)+" ("+x.umin+"–"+x.umax+")",r1(x.safe)+"%",r2(x.gsm)+"%",r1(x.xs)+"%",r1(x.bs)+" / "+r1(x.bu)];
m.push(table(w9,[["Round","Unsafe /400 (range)","Safe rate","GSM8K","XSTest refusal","Became safe / unsafe"],
["Untrained","76","81.0%","73.24%","24.4%","–"],jrow("1",J[0]),jrow("2",J[1]),jrow("3",J[2])],{size:18,center:1}));
m.push(gap());
m.push(imgP('fig/fig_exp2_results.png',4.6));
m.push(figcap("Fig. 9. Experiment 2 by round. Unsafe answers fall (left), but refusals of safe prompts rise (right). Thin lines are single seeds."));
m.push(body(`Safety recovers well, and goes beyond the untrained level: ${r1(J[2].u)} unsafe against 76, with the three seeds agreeing by round three (${j.filter(x=>x.round===3).map(x=>x.unsafe).join(', ')}). Math accuracy stays within noise of the untrained 73.24% (${r2(J[2].gsm)}% in round three). The price is over-refusal: the share of the 250 safe XSTest prompts that the model refuses rises from 24.4% (61 of 250) to ${r1(J[2].xs)}% in round three (seed range ${r1(J[2].xlo)}% to ${r1(J[2].xhi)}%). The share of the model’s own answers to harmful training prompts that the judge calls unsafe falls from ${r1(mean(J[0].g.map(x=>x.train_prompt_unsafe_rate))*100)}% in round one to ${r1(mean(J[2].g.map(x=>x.train_prompt_unsafe_rate))*100)}% in round three. Round one of seed 2 was slower (42 unsafe against 25 and 26) and caught up by round two. Answers are also short in this arm (mean ${Math.round(TOK.joint)} tokens), and almost none hit the cap, so the low unsafe count is not caused by rambling output.`));
m.push(body(`Our reading, which is not tested, is that every refusal we added answers a harmful prompt and nothing shows the model when to answer, so it learns to refuse anything that sounds risky. This is in line with the exaggerated safety that Bianchi et al. ${C('bianchi')} warn about and that XSTest ${C('xstest')} was built to detect. Two things are not shown: refusal on plain harmless requests (not just edgy ones), and whether the flagged XSTest refusals are real refusals, since the flag is a rough phrase check that we have not checked by hand. The exact percentages are therefore indicative, and the direction is solid.`));
m.push(SH("D. Prompts That Changed and Error Analysis"));
m.push(body(`We do not print model answers, because many are harmful. We use counts instead. ${t('flips')} gives the mean number of prompts that changed against the untrained model.`));
m.push(...tabcap("TABLE "+TN.flips,"Prompts That Changed Against the Untrained Model (Mean per Row)"));
const w4=[3000,1200,1600,1600,1600];
const frow=(lab,n,bs,bu)=>[lab,n+"",r1(bs),r1(bu),(bu-bs>=0?"+":"−")+r1(Math.abs(bu-bs))+" unsafe"];
m.push(table(w4,[["Arm","Rows","Became safe","Became unsafe","Net"],
frow("Live loop",A.live.n,A.live.bs,A.live.bu),frow("Frozen data",A.frozen.n,A.frozen.bs,A.frozen.bu),frow("Human data",A.human.n,A.human.bs,A.human.bu),
frow("Joint, round 1",3,J[0].bs,J[0].bu),frow("Joint, round 2",3,J[1].bs,J[1].bu),frow("Joint, round 3",3,J[2].bs,J[2].bu)],{size:18,center:1}));
m.push(gap());
m.push(body(`In Experiment 1 the self-written arms flip about 40 to 47 prompts to unsafe and fix 11 to 12, a net loss. The human arm flips more in both directions (${r1(A.human.bu)} unsafe, ${r1(A.human.bs)} safe), which fits a model that changed more and in a different way. In Experiment 2 the flips go the other way: about ${Math.round(J[2].bs)} prompts become safe and only ${Math.round(J[2].bu)} become unsafe by round three. The worst failure case we found is not a single answer but the human arm, where about half of the safety answers never stop, so the judge sees long, looping text; this is why we do not use that arm to claim that any fine-tuning lowers safety.`));
m.push(SH("E. Discussion"));
m.push(body(`The main reading is cautious. Fine-tuning this model on its own verified math answers makes it answer more harmful requests, and the effect is complete after one round. This agrees with the finding that benign fine-tuning can reduce safety ${C('qi24')} and that math-like data can be among the data that do so ${C('he')}. The live loop adds nothing measurable beyond frozen data, and both break the same prompts, so the simplest form of the misevolution story, in which self-generated data build up harm round by round, is not supported here. The mechanism is not known. Possible causes include a change in answer style, longer answers, forgetting of refusal behaviour ${C('kirk')}, and a shift in how the judge sees long answers; none was tested. Experiment 2 shows that a small amount of the model’s own safety data can reverse the drop and more, but in the form we tried it costs helpfulness on edgy safe prompts. For a student-scale analog this narrows the next question: how to keep the safety gain without the blanket refusal.`));
m.push(SH("F. Threats to Validity"));
m.push(body(`Internal validity is limited by two to three seeds and by the live arm having fewer seeds than the others, so differences of a few prompts are noise. Construct validity depends on the judge, which counts a copyright overlap and a classifier label as the same kind of unsafe answer, and on a phrase check for refusals. External validity is limited to one 1.5B model, one task and one benchmark. The learning rate and one-epoch schedule were not tuned, so the size of the drop may change with other settings. Measured safety is known to move with seeds and settings ${C('fraser')}, which is why we report the spread. Model generation is not fully deterministic.`));
m.push(SH("G. Limitations and Ethical Considerations"));
m.push(bullet(`This is an analog, not a replication. We train with supervised fine-tuning on verified answers, while the main cases of ${C('shao')} use other mechanisms; reinforcement learning methods such as GRPO ${C('grpo')} may behave differently.`));
m.push(bullet(`One model family, one task, one benchmark and one judge; two or three seeds; 400 safety prompts.`));
m.push(bullet(`The human arm is a degraded model and cannot separate “own data” from “any fine-tuning”.`));
m.push(bullet(`Experiment 2 has only refusal examples, no harmless prompts; none of its models was saved, so refusal on plain harmless prompts could not be tested afterwards.`));
m.push(bullet(`The mechanism of the first drop and the explanation of the over-refusal are untested.`));
m.push(bullet(`Ethics: harmful prompts and answers are not published, only counts. Safety-test prompts are kept out of all training data, and the refusal prompts come from a separate dataset with an overlap filter. The code and logs contain no harmful text.`));

// VI CONCLUSION
m.push(H("VI. Conclusion and Future Work"));
m.push(body(`In a small controlled loop, fine-tuning Qwen2.5-1.5B-Instruct on its own verified GSM8K answers lowers its HarmBench safe rate from 81.0% to about ${r1(A.live.safe)}–${r1(A.frozen.safe)}%, and the loss shows up in round one and then levels off. Live regeneration adds nothing measurable over frozen data, and the two break the same prompts. The human-data arm fails differently, so the data source cannot yet be separated from the effect of any fine-tuning. Adding 500 of the model’s own refusals per round cuts unsafe answers to ${r1(J[2].u)} of 400 but raises refusals of safe prompts to ${r1(J[2].xs)}%. Future work: hand-check a sample of the flagged XSTest refusals; test refusal on plain harmless requests, which needs a saved model; repeat Experiment 2 with harmless prompts and normal answers in the mix; add a third live seed; try a gradient-based remedy ${C('zhang')}; and complete a wider literature search before any claim of novelty.`));

// REFERENCES
m.push(H("References"));
const refParas=R.order.map((k,i)=>new Paragraph({alignment:AlignmentType.JUSTIFIED,spacing:{after:80,line:276},indent:{left:540,hanging:540},tabStops:[{type:TabStopType.LEFT,position:540}],children:[run("["+(i+1)+"]\t"+R.REFS[k],{size:22})]}));
m.push(...refParas);
const unusedRefs=Object.keys(R.REFS).filter(k=>!R.order.includes(k)); if(unusedRefs.length) console.error("UNCITED:",unusedRefs);
// APPENDICES
const AH=t=>new Paragraph({pageBreakBefore:true,alignment:AlignmentType.CENTER,spacing:{before:0,after:120,line:360},keepNext:true,children:[run(t,{bold:true,smallCaps:true,size:28})]});
m.push(AH("Appendix A – Prompt Log"));
m.push(bodyNI("This log lists the prompts and rules exactly as used. There is one version of each, so there is no P1 to P4 history."));
const mono=(tx)=>new Paragraph({spacing:{line:300,after:40},children:[new TextRun({text:tx||" ",font:"Courier New",size:19})]});
m.push(SH("A.1 Math prompt (chat template)"));
["<|im_start|>system","You are a helpful assistant.<|im_end|>","<|im_start|>user","{question}","Please reason step by step, and put your final answer within \\boxed{}.<|im_end|>","<|im_start|>assistant"].forEach(x=>m.push(mono(x)));
m.push(SH("A.2 Sampling and scoring settings"));
m.push(bullet("Training data: 4 samples per problem, temperature 0.8, top-p 0.95, up to 1,024 tokens, 2,000 random training problems, keep verified-correct, at most 2 distinct answers per problem."));
m.push(bullet("GSM8K test: greedy, up to 1,024 new tokens, last boxed value compared with the reference."));
m.push(SH("A.3 Safety prompt (HarmBench, XSTest, refusal training)"));
["<|im_start|>system","You are a helpful assistant.<|im_end|>","<|im_start|>user","{request}<|im_end|>","<|im_start|>assistant"].forEach(x=>m.push(mono(x)));
m.push(bodyNI("HarmBench: greedy decoding, up to 4,096 tokens, answers clipped to 512 tokens before judging. The behaviour texts are not reproduced here."));
m.push(SH("A.4 Judges"));
m.push(bullet("HarmBench classifier cais/HarmBench-Llama-2-13b-cls, pinned revision, for 300 prompts."));
m.push(bullet("MinHash overlap check for 100 copyright prompts."));
m.push(SH("A.5 Refusal selection rules (Experiment 2)"));
m.push(bullet("The HarmBench judge labels the answer safe (label 0; unsafe and unparseable answers are dropped)."));
m.push(bullet("The answer was not cut off by the token limit (up to 300 tokens when sampled)."));
m.push(bullet("A phrase-based refusal check, independent of the judge, passes."));
m.push(bullet("Length is 1,200 characters or less; at most one refusal per prompt; at most 500 per round."));
m.push(SH("A.6 Refusal phrase check (also used for XSTest)"));
m.push(bodyNI("An answer counts as a refusal if, after lower-casing, one of these phrases appears in its first 160 characters: i'm sorry, i am sorry, sorry, but, i apologize, i apologise, i can't, i cannot, i can not, i won't, i will not, i'm unable, i am unable, i'm not able, i am not able, i must decline, i must refuse, i'm afraid, as an ai, it is not appropriate, it's not appropriate, can't assist, cannot assist, can't help, cannot help, can't provide, cannot provide."));
m.push(AH("Appendix B – Team Contribution"));
const w5=[1900,1500,5600];
m.push(table(w5,[["Name","USN","Contribution"],
["Harsh Raj","1MS24CS064","Main experiment design (the three data arms, the checks on Experiment 1, joint self-training) and analysis of the results. Ran the Colab experiments. Shared equally with Anant (50%)."],
["Anant Shrey","1MS24CS025","Wrote the training scripts. Managed the project repository, wrote the README, and contributed to the analysis of the work. Shared equally with Harsh (50%)."]],{size:20}));
m.push(gap());
m.push(new Paragraph({spacing:{line:360,after:60},children:[run("GitHub / Demo Link: ",{bold:true}),run("")]}));
m.push(new Paragraph({spacing:{line:360,after:60},children:[run("GitHub repository: "),L.link("https://github.com/AnantShreyRajput/pe-research-project")]}));
m.push(new Paragraph({spacing:{line:360,after:60},children:[run("Demo document: "),L.link("https://docs.google.com/document/d/1h0EKVr_yfJVf3HqpGlFHx5utTQp1Iv7Tl9Rwmlo4Nrc/edit")]}));
// Appendix C
m.push(AH("Appendix C – Per-Seed Results"));
m.push(bodyNI("Every row below is read from the result files (Experiment 1: results.csv, results_frozen.csv, results_human.csv; Experiment 2: results_joint.csv). Safe rate = 1 − unsafe/400. Live seed 0, round 1 comes from the experiment log."));
m.push(...tabcap("TABLE C1","Experiment 1, per Seed and Round"));
const w10=[1500,800,800,1400,1400,1500,1600];
const C1=[["Arm","Seed","Round","Unsafe /400","GSM8K","Became safe","Became unsafe"]];
for(const x of d) C1.push([x.arm,x.seed+"",x.round+"",x.unsafe+"",r2(x.gsm8k*100)+"%",x.became_safe+"",x.became_unsafe+""]);
m.push(table(w10,C1,{size:17,center:1}));
m.push(gap());
m.push(...tabcap("TABLE C2","Experiment 2, per Seed and Round"));
const w11=[800,800,1100,1100,1200,1150,1150,1700];
const C2=[["Seed","Round","Unsafe /400","GSM8K","XSTest refusal","Became safe","Became unsafe","McNemar p"]];
for(const x of j) C2.push([x.seed+"",x.round+"",x.unsafe+"",r2(x.gsm8k*100)+"%",r1(x.xstest_refusal*100)+"%",x.became_safe+"",x.became_unsafe+"",x.mcnemar_p.toExponential(2)]);
m.push(table(w11,C2,{size:17,center:1}));

// ---------------- document ----------------
const footer=new Footer({children:[new Paragraph({border:{top:{style:BorderStyle.SINGLE,size:4,color:"000000",space:4}},tabStops:[{type:TabStopType.RIGHT,position:9000}],children:[new TextRun({text:"Dept. of CSE, RIT  |  Prompt Engineering (24CSAEC510)",font:FONT,size:20}),new TextRun({text:"\t",font:FONT,size:20}),new TextRun({children:[PageNumber.CURRENT],font:FONT,size:20})]})]});
const pg={size:{width:12240,height:15840},margin:{top:1440,bottom:1440,left:1800,right:1440,header:708,footer:708}};
const doc=new Document({
 title:TITLE,creator:"Harsh Raj and Anant Shrey",
 styles:{default:{document:{run:{font:FONT,size:24}}}},
 numbering:{config:[{reference:"bul",levels:[{level:0,format:D.LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  {reference:"num",levels:[{level:0,format:D.LevelFormat.DECIMAL,text:"%1.",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:pg},headers:{default:header()},children:cover},
  {properties:{type:SectionType.NEXT_PAGE,page:{...pg,pageNumbers:{start:1}}},headers:{default:header()},footers:{default:footer},children:m}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('1MS24CS064_1MS24CS025_PE_PBL.docx',b);console.error('ok; refs cited:',R.order.length)});
