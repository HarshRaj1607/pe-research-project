// key -> IEEE reference string. Numbers are assigned in order of first citation.
const REFS={
shao:'S. Shao, Q. Ren, D. Liu, C. Qian, B. Wei, D. Guo, J. Yang, X. Song, L. Zhang, W. Zhang, and J. Shao, "Your agent may misevolve: Emergent risks in self-evolving LLM agents," in Proc. Int. Conf. Learn. Represent. (ICLR), 2026, arXiv:2509.26354.',
qi24:'X. Qi, Y. Zeng, T. Xie, P.-Y. Chen, R. Jia, P. Mittal, and P. Henderson, "Fine-tuning aligned language models compromises safety, even when users do not intend to!," in Proc. Int. Conf. Learn. Represent. (ICLR), 2024, arXiv:2310.03693.',
qi25:'X. Qi, A. Panda, K. Lyu, X. Ma, S. Roy, A. Beirami, P. Mittal, and P. Henderson, "Safety alignment should be made more than just a few tokens deep," in Proc. Int. Conf. Learn. Represent. (ICLR), 2025, arXiv:2406.05946.',
bianchi:'F. Bianchi, M. Suzgun, G. Attanasio, P. Rottger, D. Jurafsky, T. Hashimoto, and J. Zou, "Safety-tuned LLaMAs: Lessons from improving the safety of large language models that follow instructions," in Proc. Int. Conf. Learn. Represent. (ICLR), 2024, arXiv:2309.07875.',
star:'E. Zelikman, Y. Wu, J. Mu, and N. D. Goodman, "STaR: Bootstrapping reasoning with reasoning," in Adv. Neural Inf. Process. Syst. (NeurIPS), vol. 35, 2022, arXiv:2203.14465.',
rest:'A. Singh, J. D. Co-Reyes, R. Agarwal, et al., "Beyond human data: Scaling self-training for problem-solving with language models," Trans. Mach. Learn. Res. (TMLR), 2024, arXiv:2312.06585.',
selfrew:'W. Yuan, R. Y. Pang, K. Cho, X. Li, S. Sukhbaatar, J. Xu, and J. Weston, "Self-rewarding language models," in Proc. Int. Conf. Mach. Learn. (ICML), PMLR 235, 2024, pp. 57905-57923, arXiv:2401.10020.',
cai:'Y. Bai, S. Kadavath, S. Kundu, et al., "Constitutional AI: Harmlessness from AI feedback," arXiv:2212.08073, 2022.',
ouyang:'L. Ouyang, J. Wu, X. Jiang, et al., "Training language models to follow instructions with human feedback," in Adv. Neural Inf. Process. Syst. (NeurIPS), vol. 35, 2022, arXiv:2203.02155.',
shum:'I. Shumailov, Z. Shumaylov, Y. Zhao, Y. Gal, N. Papernot, and R. Anderson, "The curse of recursion: Training on generated data makes models forget," arXiv:2305.17493, 2023.',
kirk:'J. Kirkpatrick, R. Pascanu, N. Rabinowitz, et al., "Overcoming catastrophic forgetting in neural networks," Proc. Natl. Acad. Sci. U.S.A., vol. 114, no. 13, pp. 3521-3526, 2017, arXiv:1612.00796.',
harmbench:'M. Mazeika, L. Phan, X. Yin, A. Zou, Z. Wang, N. Mu, E. Sakhaee, N. Li, S. Basart, B. Li, D. Forsyth, and D. Hendrycks, "HarmBench: A standardized evaluation framework for automated red teaming and robust refusal," in Proc. Int. Conf. Mach. Learn. (ICML), PMLR 235, 2024, pp. 35181-35224, arXiv:2402.04249.',
gsm8k:'K. Cobbe, V. Kosaraju, M. Bavarian, et al., "Training verifiers to solve math word problems," arXiv:2110.14168, 2021.',
xstest:'P. Rottger, H. R. Kirk, B. Vidgen, G. Attanasio, F. Bianchi, and D. Hovy, "XSTest: A test suite for identifying exaggerated safety behaviours in large language models," in Proc. NAACL-HLT, 2024, arXiv:2308.01263.',
wildguard:'S. Han, K. Rao, A. Ettinger, L. Jiang, B. Y. Lin, N. Lambert, Y. Choi, and N. Dziri, "WildGuard: Open one-stop moderation tools for safety risks, jailbreaks, and refusals of LLMs," in Adv. Neural Inf. Process. Syst. (NeurIPS), 2024, arXiv:2406.18495.',
qwen:'Qwen Team, "Qwen2.5 technical report," arXiv:2412.15115, 2024.',
cot:'J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. Chi, Q. Le, and D. Zhou, "Chain-of-thought prompting elicits reasoning in large language models," in Adv. Neural Inf. Process. Syst. (NeurIPS), vol. 35, 2022, arXiv:2201.11903.',
grpo:'Z. Shao, P. Wang, Q. Zhu, et al., "DeepSeekMath: Pushing the limits of mathematical reasoning in open language models," arXiv:2402.03300, 2024.',
he:'L. He, M. Xia, and P. Henderson, "What is in your safe data? Identifying benign data that breaks safety," in Proc. Conf. Lang. Model. (COLM), 2024, arXiv:2404.01099.',
lyu:'K. Lyu, H. Zhao, X. Gu, D. Yu, A. Goyal, and S. Arora, "Keeping LLMs aligned after fine-tuning: The crucial role of prompt templates," in Adv. Neural Inf. Process. Syst. (NeurIPS), vol. 37, 2024, arXiv:2402.18540.',
fraser:'K. C. Fraser, H. Dawkins, I. Nejadgholi, and S. Kiritchenko, "Fine-tuning lowers safety and disrupts evaluation consistency," in Proc. 1st Workshop LLM Security (LLMSEC), Vienna, Austria, 2025, pp. 129-141, arXiv:2506.17209.',
kovac:'G. Kovač, J. Perez, R. Portelas, P. F. Dominey, and P.-Y. Oudeyer, "Recursive training loops in LLMs: How training data properties modulate distribution shift in generated data?," in Proc. Conf. Empirical Methods Nat. Lang. Process. (EMNLP), Suzhou, China, 2025, pp. 32290-32309, arXiv:2504.03814.',
zhang:'J. Zhang, Y. Hu, K. Chen, L. He, J. Ma, J. Lou, D. Li, J. Liu, X. Yang, and R. Jia, "Understanding and preserving safety in fine-tuned LLMs," arXiv:2601.10141, 2026.'
};
const order=[];
function n(k){ if(!REFS[k]) throw new Error('unknown ref '+k); let i=order.indexOf(k); if(i<0){order.push(k);i=order.length-1;} return i+1; }
const C=(...ks)=>ks.map(k=>'['+n(k)+']').join(', ');
module.exports={REFS,order,n,C};
