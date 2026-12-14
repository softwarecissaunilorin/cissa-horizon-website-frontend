import { COURSE_BY_CODE, COURSE_CATALOG } from "@/lib/cbt/courses";
import {
  generateScopedComputing,
  generateScopedLis,
  generateScopedMathOrStats,
  generateScopedMcm,
  generateScopedPhysics,
} from "@/lib/cbt/course-generators";
import {
  generateInteractiveQuestion,
  getTheoryQuestionsForCourse,
  type UniversalGeneratedPayload,
} from "@/lib/cbt/interactive-generators";
import { PDF_CURATED_QUESTIONS } from "@/lib/cbt/pdf-curated-questions";
import {
  buildQuestion,
  type GeneratedPayload,
  generateSpecializedCourseQuestion,
  randInt,
  SYLLABUS_CONCEPTS,
} from "@/lib/cbt/syllabus-generators";
import type {
  CourseSummary,
  Difficulty,
  QuestionKind,
  QuestionPublic,
  QuestionWithAnswer,
} from "@/lib/cbt/types";

export interface BankQuestion extends QuestionWithAnswer {
  seqNum: number;
}

const FLAGSHIP_COURSES = new Set([
  "COS 101",
  "COS 102",
  "CSC 202",
  "MTH 101",
  "STA 111",
  "PHY 101",
  "IFT 212",
  "GST 111",
]);

const COURSE_INDEX_BY_CODE = new Map(
  COURSE_CATALOG.map((c, idx) => [c.code, idx + 1]),
);

export function getCourseTargetCount(courseCode: string): number {
  return FLAGSHIP_COURSES.has(courseCode) ? 2400 : 2000;
}

/** Deterministic PRNG (Mulberry32) so question IDs and content are identical across Vercel lambdas. */
function makeRng(seedInput: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedInput.length; i++) {
    h ^= seedInput.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CURATED_BY_COURSE: Record<string, GeneratedPayload[]> = {
  "COS 101": [
    {
      topic: "Computer Architecture",
      difficulty: "easy",
      stem: "Which unit of the CPU coordinates the fetching, decoding, and execution of instructions?",
      options: ["Arithmetic Logic Unit", "Control Unit", "Cache Memory", "System Bus"],
      correctIndex: 1,
      explanation: "The Control Unit (CU) directs the instruction fetch-decode-execute cycle.",
    },
    {
      topic: "Memory Hierarchy",
      difficulty: "medium",
      stem: "Which memory type sits closest to CPU execution units and provides the lowest access latency?",
      options: ["SSD Storage", "DRAM", "CPU Registers", "L3 Cache"],
      correctIndex: 2,
      explanation: "Registers are built directly into the CPU core and operate at processor clock speed.",
    },
    {
      topic: "Logic Gates",
      difficulty: "easy",
      stem: "Which logic gate outputs TRUE only when all of its inputs are FALSE?",
      options: ["NAND", "NOR", "XOR", "XNOR"],
      correctIndex: 1,
      explanation: "NOR is NOT-OR: it outputs 1 only when every input is 0.",
    },
  ],
  "COS 102": [
    {
      topic: "Algorithms",
      difficulty: "easy",
      stem: "Which property requires that an algorithm must always terminate after a finite number of steps?",
      options: ["Definiteness", "Finiteness", "Effectiveness", "Input"],
      correctIndex: 1,
      explanation: "Finiteness guarantees termination for all valid inputs.",
    },
    {
      topic: "Flowcharts",
      difficulty: "easy",
      stem: "In standard flowchart notation, which shape represents a conditional decision branch?",
      options: ["Rectangle", "Oval", "Diamond", "Parallelogram"],
      correctIndex: 2,
      explanation: "A diamond denotes a decision/branching point; rectangles represent processes.",
    },
    {
      topic: "Recursion",
      difficulty: "medium",
      stem: "What happens when a recursive function lacks a reachable base case?",
      options: [
        "It automatically converts into a loop",
        "It returns undefined immediately",
        "It causes infinite recursion leading to a stack overflow",
        "The compiler optimizes it away",
      ],
      correctIndex: 2,
      explanation: "Each call pushes a frame onto the call stack until stack memory is exhausted.",
    },
  ],
  "CSC 102": [
    {
      topic: "Process Scheduling",
      difficulty: "medium",
      stem: "Which CPU scheduling algorithm assigns each ready process a fixed time quantum in cyclic order?",
      options: ["First-Come, First-Served", "Shortest Job First", "Round Robin", "Priority Non-Preemptive"],
      correctIndex: 2,
      explanation: "Round Robin cycles through ready processes using fixed time slices (quanta).",
    },
    {
      topic: "Virtual Memory",
      difficulty: "medium",
      stem: "What is the primary purpose of virtual memory in modern operating systems?",
      options: [
        "To eliminate the need for secondary storage",
        "To allow programs to address more memory than physically installed RAM",
        "To increase CPU clock frequency",
        "To encrypt network packets automatically",
      ],
      correctIndex: 1,
      explanation: "Virtual memory maps virtual addresses to physical RAM and disk swap space.",
    },
  ],
  "COS 202": [
    {
      topic: "Linear Data Structures",
      difficulty: "easy",
      stem: "Which data structure follows the Last-In, First-Out (LIFO) access order?",
      options: ["Queue", "Stack", "Priority Heap", "Linked List"],
      correctIndex: 1,
      explanation: "A stack pushes and pops from the same top end (LIFO).",
    },
    {
      topic: "Trees & Traversals",
      difficulty: "medium",
      stem: "Which traversal of a Binary Search Tree (BST) yields node keys in non-decreasing sorted order?",
      options: ["Pre-order", "In-order", "Post-order", "Level-order"],
      correctIndex: 1,
      explanation: "In-order traversal visits Left -> Root -> Right, matching BST ordering.",
    },
    {
      topic: "Sorting",
      difficulty: "medium",
      stem: "Which sorting algorithm guarantees O(n log n) worst-case time complexity without relying on pivot selection?",
      options: ["Quick Sort", "Insertion Sort", "Merge Sort", "Bubble Sort"],
      correctIndex: 2,
      explanation: "Merge Sort always divides the array evenly, giving O(n log n) worst-case time.",
    },
    {
      topic: "Graphs",
      difficulty: "hard",
      stem: "Which algorithm finds shortest paths from a single source in a graph with non-negative edge weights?",
      options: ["Kruskal's Algorithm", "Dijkstra's Algorithm", "Prim's Algorithm", "Kosaraju's Algorithm"],
      correctIndex: 1,
      explanation: "Dijkstra's greedy relaxation finds single-source shortest paths for weights ≥ 0.",
    },
  ],
  "IFT 212": [
    {
      topic: "Boolean Algebra",
      difficulty: "medium",
      stem: "According to De Morgan's Law, the expression (A · B)' simplifies to:",
      options: ["A' · B'", "A' + B'", "A + B", "(A + B)'"],
      correctIndex: 1,
      explanation: "De Morgan's theorem states (A · B)' = A' + B'.",
    },
    {
      topic: "CPU Architecture",
      difficulty: "medium",
      stem: "Which register holds the memory address of the next instruction to be fetched?",
      options: ["Instruction Register (IR)", "Program Counter (PC)", "Accumulator (AC)", "Memory Buffer Register (MBR)"],
      correctIndex: 1,
      explanation: "The Program Counter tracks the address of the next instruction in sequence.",
    },
  ],
  "SEN 201": [
    {
      topic: "SDLC Models",
      difficulty: "easy",
      stem: "Which software process model emphasizes iterative delivery, customer collaboration, and responding to change?",
      options: ["Waterfall Model", "Agile Methodology", "Big Bang Model", "Code-and-Fix"],
      correctIndex: 1,
      explanation: "Agile prioritizes working software iterations and adaptability over rigid upfront plans.",
    },
    {
      topic: "Testing",
      difficulty: "medium",
      stem: "Testing individual functions or classes in isolation from external dependencies is called:",
      options: ["System Testing", "Acceptance Testing", "Unit Testing", "Stress Testing"],
      correctIndex: 2,
      explanation: "Unit tests verify individual modules or functions independently.",
    },
  ],
  "TCS 101": [
    {
      topic: "Transmission Media",
      difficulty: "easy",
      stem: "Which guided transmission medium uses pulses of light and is immune to electromagnetic interference?",
      options: ["Coaxial Cable", "Unshielded Twisted Pair", "Optical Fiber", "Waveguide Copper"],
      correctIndex: 2,
      explanation: "Fiber-optic cables transmit light signals through glass/plastic cores, avoiding EMI.",
    },
    {
      topic: "Modulation",
      difficulty: "medium",
      stem: "In Amplitude Modulation (AM), which property of the carrier wave varies in proportion to the message signal?",
      options: ["Frequency", "Phase", "Amplitude", "Wavelength only"],
      correctIndex: 2,
      explanation: "AM encodes the baseband message in the instantaneous amplitude of the carrier.",
    },
  ],
  "LIS 213": [
    {
      topic: "Dewey Decimal Classification",
      difficulty: "easy",
      stem: "Who developed the Dewey Decimal Classification (DDC) system in 1876?",
      options: ["S. R. Ranganathan", "Melvil Dewey", "Charles Ammi Cutter", "Paul Otlet"],
      correctIndex: 1,
      explanation: "Melvil Dewey published the Dewey Decimal Classification in 1876.",
    },
  ],
  "IFT 203": [
    {
      topic: "JavaScript & DOM",
      difficulty: "easy",
      stem: "Which DOM method returns the first Element within the document that matches the specified CSS selector?",
      options: ["document.getByTag()", "document.querySelector()", "document.selectAll()", "window.matchSelector()"],
      correctIndex: 1,
      explanation: "`document.querySelector(selector)` returns the first matching Element in document order.",
    },
  ],
  "IFT 205": [
    {
      topic: "Internet Protocols & Services",
      difficulty: "easy",
      stem: "Which protocol converts human-friendly web domain names into routable IP addresses?",
      options: ["DHCP", "DNS (Domain Name System)", "SMTP", "FTP"],
      correctIndex: 1,
      explanation: "DNS resolves domain names into IP addresses.",
    },
  ],
};

function generateBiology(template: number, rng: () => number): GeneratedPayload {
  switch (template % 8) {
    case 0: {
      const producer = randInt(rng, 15, 250) * 1000;
      const steps = randInt(rng, 2, 3);
      const levelName = steps === 2 ? "secondary consumers" : "tertiary consumers";
      const energy = producer / 10 ** steps;
      return buildQuestion({
        topic: "Ecology & Energy Flow",
        difficulty: "medium",
        stem: `Using the 10% trophic transfer rule, if primary producers capture ${producer.toLocaleString()} kcal, how much energy reaches ${levelName}?`,
        correct: `${energy.toLocaleString()} kcal`,
        distractors: [
          `${(energy * 10).toLocaleString()} kcal`,
          `${(energy / 10).toLocaleString()} kcal`,
          `${(producer / (steps * 10)).toLocaleString()} kcal`,
        ],
        explanation: `Each trophic step retains 10%: ${producer.toLocaleString()} / 10^${steps} = ${energy.toLocaleString()} kcal.`,
        rng,
      });
    }
    case 1: {
      const n = randInt(rng, 4, 48);
      const diploid = 2 * n;
      const askMeiosis = randInt(rng, 0, 1) === 1;
      return askMeiosis
        ? buildQuestion({
            topic: "Cell Division",
            difficulty: "easy",
            stem: `An organism has a diploid chromosome number of 2n = ${diploid}. How many chromosomes are present in each gamete after meiosis?`,
            correct: `${n}`,
            distractors: [`${diploid}`, `${diploid * 2}`, `${Math.max(1, n - 2)}`],
            explanation: `Meiosis halves the diploid count (${diploid}) to haploid n = ${n}.`,
            rng,
          })
        : buildQuestion({
            topic: "Cell Division",
            difficulty: "easy",
            stem: `A somatic cell with 2n = ${diploid} chromosomes undergoes mitosis. How many chromosomes does each daughter cell receive?`,
            correct: `${diploid}`,
            distractors: [`${n}`, `${diploid * 2}`, `${n + 2}`],
            explanation: `Mitosis preserves the diploid chromosome number (${diploid}).`,
            rng,
          });
    }
    case 2: {
      const pctA = randInt(rng, 12, 38);
      const pctG = 50 - pctA;
      return buildQuestion({
        topic: "Molecular Genetics",
        difficulty: "medium",
        stem: `According to Chargaff's rule, if a double-stranded DNA molecule contains ${pctA}% Adenine (A), what percentage is Guanine (G)?`,
        correct: `${pctG}%`,
        distractors: [`${pctA}%`, `${100 - pctA}%`, `${pctG * 2}%`],
        explanation: `A = T = ${pctA}%, leaving ${100 - 2 * pctA}% split equally between G and C (${pctG}% each).`,
        rng,
      });
    }
    case 3: {
      const aa = randInt(rng, 25, 450);
      const bases = aa * 3;
      return buildQuestion({
        topic: "Protein Synthesis",
        difficulty: "medium",
        stem: `How many mRNA nucleotides (excluding stop codon) encode a polypeptide chain of ${aa} amino acids?`,
        correct: `${bases}`,
        distractors: [`${aa}`, `${aa * 2}`, `${aa * 4}`],
        explanation: `Each codon consists of 3 nucleotides: ${aa} × 3 = ${bases} nucleotides.`,
        rng,
      });
    }
    case 4: {
      const total = randInt(rng, 8, 80) * 4;
      const recessive = total / 4;
      const dominant = total - recessive;
      return buildQuestion({
        topic: "Mendelian Genetics",
        difficulty: "medium",
        stem: `In a monohybrid cross between two heterozygotes (Tt × Tt) yielding ${total} offspring, approximately how many are expected to show the dominant phenotype?`,
        correct: `${dominant}`,
        distractors: [`${recessive}`, `${total / 2}`, `${total}`],
        explanation: `A 3:1 phenotypic ratio gives (3/4) × ${total} = ${dominant} dominant offspring.`,
        rng,
      });
    }
    case 5: {
      const n0 = randInt(rng, 1, 15) * 10;
      const gens = randInt(rng, 3, 7);
      const finalCount = n0 * 2 ** gens;
      return buildQuestion({
        topic: "Microbial Growth",
        difficulty: "medium",
        stem: `A bacterial culture starts with ${n0} cells and doubles every 20 minutes. How many cells exist after ${gens * 20} minutes?`,
        correct: `${finalCount.toLocaleString()}`,
        distractors: [
          `${(n0 * gens * 2).toLocaleString()}`,
          `${(finalCount / 2).toLocaleString()}`,
          `${(finalCount * 2).toLocaleString()}`,
        ],
        explanation: `${gens * 20} min = ${gens} generations → ${n0} × 2^${gens} = ${finalCount.toLocaleString()} cells.`,
        rng,
      });
    }
    case 6: {
      const side = randInt(rng, 2, 18);
      const simplified = 6 / side;
      return buildQuestion({
        topic: "Cell Structure",
        difficulty: "hard",
        stem: `A cuboidal cell has side length ${side} µm. What is its surface-area-to-volume ratio (SA/V)?`,
        correct: Number.isInteger(simplified) ? `${simplified}:1` : `${simplified.toFixed(2)}:1`,
        distractors: [`${side}:1`, `${(6 * side).toFixed(1)}:1`, `${(1 / side).toFixed(2)}:1`],
        explanation: `SA = 6L², V = L³, so SA/V = 6/L = 6:${side}.`,
        rng,
      });
    }
    default: {
      const r0 = randInt(rng, 4, 40);
      const steps = randInt(rng, 1, 3);
      const t1 = randInt(rng, 10, 22);
      const t2 = t1 + steps * 10;
      const rFinal = r0 * 2 ** steps;
      return buildQuestion({
        topic: "Enzyme Kinetics",
        difficulty: "medium",
        stem: `Assuming Q₁₀ = 2 for an enzyme-catalyzed reaction, if the rate is ${r0} units/min at ${t1}°C, what is the expected rate at ${t2}°C?`,
        correct: `${rFinal} units/min`,
        distractors: [
          `${r0 * steps * 2} units/min`,
          `${rFinal * 2} units/min`,
          `${r0 + steps * 10} units/min`,
        ],
        explanation: `Every 10°C rise doubles the rate: ${steps} intervals → ${r0} × 2^${steps} = ${rFinal} units/min.`,
        rng,
      });
    }
  }
}

function generateEnt(template: number, rng: () => number): GeneratedPayload {
  switch (template % 6) {
    case 0: {
      const margin = randInt(rng, 5, 45) * 100;
      const units = randInt(rng, 15, 250);
      const fixedCost = margin * units;
      const varCost = randInt(rng, 5, 40) * 100;
      const price = varCost + margin;
      return buildQuestion({
        topic: "Break-Even Analysis",
        difficulty: "medium",
        stem: `A student startup has fixed costs of ₦${fixedCost.toLocaleString()}, variable cost ₦${varCost.toLocaleString()}/unit, and sells at ₦${price.toLocaleString()}/unit. Find the break-even volume.`,
        correct: `${units} units`,
        distractors: [
          `${units + 20} units`,
          `${Math.round(fixedCost / price)} units`,
          `${units * 2} units`,
        ],
        explanation: `Break-even units = Fixed Cost / (Price - Variable Cost) = ${fixedCost} / ${margin} = ${units} units.`,
        rng,
      });
    }
    case 1: {
      const cost = randInt(rng, 10, 200) * 1000;
      const pct = [10, 15, 20, 25, 30, 40, 50][randInt(rng, 0, 6)];
      const profit = (cost * pct) / 100;
      const returnVal = cost + profit;
      return buildQuestion({
        topic: "Financial Management",
        difficulty: "easy",
        stem: `An investment of ₦${cost.toLocaleString()} yields a total return of ₦${returnVal.toLocaleString()}. What is the Return on Investment (ROI)?`,
        correct: `${pct}%`,
        distractors: [`${pct + 10}%`, `${Math.max(5, pct - 5)}%`, `${pct * 2}%`],
        explanation: `ROI = (₦${profit.toLocaleString()} / ₦${cost.toLocaleString()}) × 100 = ${pct}%.`,
        rng,
      });
    }
    case 2: {
      const assets = randInt(rng, 40, 350) * 10000;
      const liab = randInt(rng, 10, 35) * 10000;
      const wc = assets - liab;
      return buildQuestion({
        topic: "Working Capital",
        difficulty: "easy",
        stem: `A venture reports current assets of ₦${assets.toLocaleString()} and current liabilities of ₦${liab.toLocaleString()}. Calculate its net working capital.`,
        correct: `₦${wc.toLocaleString()}`,
        distractors: [
          `₦${(assets + liab).toLocaleString()}`,
          `₦${(wc - 50000).toLocaleString()}`,
          `₦${liab.toLocaleString()}`,
        ],
        explanation: `Working Capital = Current Assets - Current Liabilities = ₦${wc.toLocaleString()}.`,
        rng,
      });
    }
    case 3: {
      const spend = randInt(rng, 10, 150) * 1000;
      const customers = [10, 20, 25, 40, 50, 100][randInt(rng, 0, 5)];
      const cac = spend / customers;
      return buildQuestion({
        topic: "Startup Metrics",
        difficulty: "easy",
        stem: `A digital business spent ₦${spend.toLocaleString()} on marketing in one month and acquired ${customers} paying customers. What is its CAC?`,
        correct: `₦${cac.toLocaleString()}`,
        distractors: [
          `₦${(cac * 2).toLocaleString()}`,
          `₦${(cac / 2).toLocaleString()}`,
          `₦${(spend / (customers + 10)).toFixed(0)}`,
        ],
        explanation: `CAC = Total Acquisition Spend / New Customers = ₦${cac.toLocaleString()}.`,
        rng,
      });
    }
    case 4: {
      const rev = randInt(rng, 20, 200) * 10000;
      const marginPct = [20, 25, 30, 40, 50, 60][randInt(rng, 0, 5)];
      const grossProfit = (rev * marginPct) / 100;
      const cogs = rev - grossProfit;
      return buildQuestion({
        topic: "Profitability",
        difficulty: "medium",
        stem: `With revenue of ₦${rev.toLocaleString()} and cost of goods sold (COGS) of ₦${cogs.toLocaleString()}, what is the Gross Profit Margin?`,
        correct: `${marginPct}%`,
        distractors: [`${100 - marginPct}%`, `${marginPct + 10}%`, `${Math.max(5, marginPct - 10)}%`],
        explanation: `Gross Margin = (Revenue - COGS) / Revenue = ${marginPct}%.`,
        rng,
      });
    }
    default: {
      const unitPrice = randInt(rng, 15, 95) * 100;
      const varUnit = randInt(rng, 5, 14) * 100;
      const contrib = unitPrice - varUnit;
      return buildQuestion({
        topic: "Pricing & Unit Economics",
        difficulty: "easy",
        stem: `A product sells for ₦${unitPrice.toLocaleString()} and has a variable cost of ₦${varUnit.toLocaleString()} per unit. What is the unit contribution margin?`,
        correct: `₦${contrib.toLocaleString()}`,
        distractors: [
          `₦${(unitPrice + varUnit).toLocaleString()}`,
          `₦${unitPrice.toLocaleString()}`,
          `₦${(contrib + 200).toLocaleString()}`,
        ],
        explanation: `Unit contribution = Selling Price - Variable Cost = ₦${contrib.toLocaleString()}.`,
        rng,
      });
    }
  }
}

function generateGst(courseCode: string, template: number, rng: () => number): GeneratedPayload {
  if (courseCode === "GST 212") {
    const mode = template % 5;
    if (mode === 0) {
      const varSets: [string, string, string][] = [
        ["p", "q", "r"],
        ["A", "B", "C"],
        ["X", "Y", "Z"],
        ["u", "v", "w"],
      ];
      const [v1, v2, v3] = varSets[randInt(rng, 0, varSets.length - 1)];
      const a = randInt(rng, 0, 1) === 1;
      const b = randInt(rng, 0, 1) === 1;
      const c = randInt(rng, 0, 1) === 1;
      const formulas: { expr: string; evalFn: (x: boolean, y: boolean, z: boolean) => boolean }[] = [
        { expr: `(${v1} ∧ ${v2}) → ${v3}`, evalFn: (x, y, z) => !(x && y) || z },
        { expr: `(${v1} ∨ ¬${v2}) → ${v3}`, evalFn: (x, y, z) => !(x || !y) || z },
        { expr: `(${v1} → ${v2}) ∧ (${v2} ∨ ${v3})`, evalFn: (x, y, z) => (!x || y) && (y || z) },
        { expr: `¬(${v1} ∧ ${v2}) ↔ ${v3}`, evalFn: (x, y, z) => !(x && y) === z },
        { expr: `(${v1} ↔ ${v2}) ∨ ¬${v3}`, evalFn: (x, y, z) => x === y || !z },
        { expr: `(${v1} ∨ ${v2}) ∧ ¬(${v2} ∧ ${v3})`, evalFn: (x, y, z) => (x || y) && !(y && z) },
        { expr: `¬${v1} → (${v2} ∧ ${v3})`, evalFn: (x, y, z) => x || (y && z) },
        { expr: `((${v1} → ${v2}) ∧ ${v1}) → ${v3}`, evalFn: (x, y, z) => !((!x || y) && x) || z },
      ];
      const f = formulas[randInt(rng, 0, formulas.length - 1)];
      const val = f.evalFn(a, b, c);
      return buildQuestion({
        topic: "Formal Logic & Reasoning",
        difficulty: "medium",
        stem: `Given truth values ${v1}=${a ? "T" : "F"}, ${v2}=${b ? "T" : "F"}, and ${v3}=${c ? "T" : "F"}, what is the truth value of the compound proposition ${f.expr}?`,
        correct: val ? "TRUE" : "FALSE",
        distractors: [val ? "FALSE" : "TRUE", "Self-contradictory", "Undecidable"],
        explanation: `Evaluating ${f.expr} under the given assignment yields ${val ? "TRUE" : "FALSE"}.`,
        rng,
      });
    }
    if (mode === 1) {
      const pairs: [string, string][] = [
        ["a person acts morally", "the action respects human dignity"],
        ["an argument is sound", "it is valid and has true premises"],
        ["empirical evidence supports a theory", "rational observers accept it tentatively"],
        ["a proposition is contradictory", "it cannot be true in any state of affairs"],
        ["wisdom governs ambition", "citizens pursue justice peacefully"],
        ["a belief qualifies as knowledge", "it is justified and true"],
        ["justice is upheld in society", "fundamental rights are protected"],
        ["a premise is false", "soundness of the argument fails"],
        ["a proposition is a tautology", "it holds true in every row of its truth table"],
        ["an inference is deductive", "the premises necessitate the conclusion"],
      ];
      const contexts = ["In formal philosophy", "In introductory logic", "In critical analysis", "In propositional calculus", "During a logic seminar"];
      const form = randInt(rng, 0, 2);
      const pick = pairs[randInt(rng, 0, pairs.length - 1)];
      const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
      const formLabel = form === 0 ? "contrapositive" : form === 1 ? "converse" : "inverse";
      const ans =
        form === 0
          ? `If not (${pick[1]}), then not (${pick[0]}).`
          : form === 1
            ? `If ${pick[1]}, then ${pick[0]}.`
            : `If not (${pick[0]}), then not (${pick[1]}).`;
      const allForms = [
        `If not (${pick[1]}), then not (${pick[0]}).`,
        `If ${pick[1]}, then ${pick[0]}.`,
        `If not (${pick[0]}), then not (${pick[1]}).`,
        `${pick[0]} if and only if ${pick[1]}.`,
      ];
      const distractors = allForms.filter((s) => s !== ans) as [string, string, string];
      return buildQuestion({
        topic: "Formal Logic & Reasoning",
        difficulty: "medium",
        stem: `${ctx}, identify the ${formLabel} of: "If ${pick[0]}, then ${pick[1]}."`,
        correct: ans,
        distractors,
        explanation: `For P → Q, the ${formLabel} is "${ans}".`,
        rng,
      });
    }
    if (mode === 2) {
      const categories: [string, string, string][] = [
        ["rationalists", "philosophical thinkers", "systematic inquirers"],
        ["moral philosophers", "ethical theorists", "scholars of value"],
        ["logicians", "critical reasoners", "dialectical analysts"],
        ["epistemologists", "knowledge theorists", "truth seekers"],
        ["humanists", "reflective thinkers", "social critics"],
        ["all valid arguments", "structured inferences", "coherent reasonings"],
      ];
      const [s, m, p] = categories[randInt(rng, 0, categories.length - 1)];
      const nAll = randInt(rng, 25, 160);
      const nSub = randInt(rng, 4, nAll - 2);
      return buildQuestion({
        topic: "Formal Logic & Reasoning",
        difficulty: "easy",
        stem: `If all ${s} are ${m}, and ${nSub} out of ${nAll} ${s} are also ${p}, which conclusion MUST follow deductively?`,
        correct: `At least ${nSub} ${m} are ${p}.`,
        distractors: [`All ${m} are ${s}.`, `No ${p} are ${m}.`, `Only ${nSub} ${s} are ${m}.`],
        explanation: `Every one of those ${nSub} ${s} belongs to both ${m} and ${p}.`,
        rng,
      });
    }
    if (mode === 3) {
      const concepts: [string, string, string, [string, string, string], string][] = [
        ["Meaning & Branches of Philosophy", "What are the two Greek root words from which Philosophy is derived?", "Philo (love) and Sophia (wisdom)", ["Logos (word) and Ethos (habit)", "Meta (beyond) and Physis (nature)", "Demos (people) and Kratos (rule)"], "Philosophy comes from Greek 'philo' (love) + 'sophia' (wisdom)."],
        ["Epistemology & Metaphysics", "Which core branch of philosophy investigates the nature, sources, and limits of human knowledge?", "Epistemology", ["Aesthetics", "Axiology", "Metaphysics"], "Epistemology is the philosophical study of knowledge and justification."],
        ["Epistemology & Metaphysics", "Which branch of philosophy studies ultimate reality, being, and existence beyond physical appearances?", "Metaphysics", ["Epistemology", "Logic", "Ethics"], "Metaphysics (ontology and cosmology) studies the fundamental nature of being and reality."],
        ["Ethics & Aesthetics", "Moral philosophy dealing with right and wrong human conduct is properly termed:", "Ethics", ["Epistemology", "Ontology", "Semantics"], "Ethics (moral philosophy) examines moral values, duty, and right conduct."],
        ["Ethics & Aesthetics", "Which branch of philosophy examines the nature of beauty, art, taste, and sensory appreciation?", "Aesthetics", ["Ethics", "Cosmology", "Empiricism"], "Aesthetics investigates beauty, artistic value, and aesthetic judgment."],
        ["Meaning & Branches of Philosophy", "Philosophy's mode that clarifies concepts, language, and arguments critically is known as:", "Analytic philosophy", ["Speculative philosophy", "Metaphysical dogmatism", "Mythic thought"], "The analytic mode focuses on conceptual clarity and logical linguistic analysis."],
        ["Meaning & Branches of Philosophy", "Which school of epistemology holds that sense experience is the primary foundation of all knowledge?", "Empiricism", ["Rationalism", "Solipsism", "Fatalism"], "Empiricism stresses observation and sensory experience as the source of knowledge."],
        ["Meaning & Branches of Philosophy", "Which epistemological position claims reason, independent of sense experience, is the chief source of knowledge?", "Rationalism", ["Empiricism", "Phenomenalism", "Materialism"], "Rationalism (Descartes, Spinoza, Leibniz) prioritizes innate reason over sensory observation."],
      ];
      const frames = ["In introductory GST 212,", "According to philosophy course notes,", "When classifying philosophical inquiry,", "During an examination review,"];
      const c = concepts[randInt(rng, 0, concepts.length - 1)];
      const frame = frames[randInt(rng, 0, frames.length - 1)];
      const extraTag = ["", " Identify the accurate concept:", " Choose the best option:", " Select the right answer:"][randInt(rng, 0, 3)];
      return buildQuestion({
        topic: c[0],
        difficulty: "easy",
        stem: `${frame} ${c[1].charAt(0).toLowerCase() + c[1].slice(1)}${extraTag}`,
        correct: c[2],
        distractors: c[3],
        explanation: c[4],
        rng,
      });
    }
    const fallacies: [string, string, string][] = [
      ["attacking a speaker's character or personal background rather than their argument", "Ad Hominem", "Straw Man"],
      ["misrepresenting an opponent's position into an absurd caricature before refuting it", "Straw Man", "Red Herring"],
      ["concluding X caused Y purely because X happened before Y", "Post Hoc Ergo Propter Hoc", "Circular Reasoning"],
      ["assuming the very conclusion to be proven inside one of the premises", "Circular Reasoning (Begging the Question)", "False Dilemma"],
      ["presenting only two extreme alternatives when middle options exist", "False Dilemma", "Appeal to Authority"],
      ["claiming a belief is true solely because the majority accepts it", "Bandwagon (Ad Populum)", "Equivocation"],
      ["shifting a key term's meaning midway through an argument", "Equivocation", "Slippery Slope"],
      ["claiming a chain of extreme disasters will follow one modest step without evidence", "Slippery Slope", "Tu Quoque"],
      ["introducing an irrelevant distraction to divert attention from the thesis", "Red Herring", "Ad Ignorantiam"],
      ["claiming a proposition is true simply because no one has disproven it", "Appeal to Ignorance (Ad Ignorantiam)", "Hasty Generalization"],
    ];
    const contexts = [
      "In a public debate",
      "In a philosophical essay",
      "During an ethics seminar",
      "In a policy forum",
      "In a newspaper editorial",
      "During an academic defense",
      "In a public lecture",
      "In a critical thinking exercise",
    ];
    const actions = ["commits which informal fallacy?", "illustrates which fallacy of relevance or ambiguity?", "exemplifies which reasoning error?"];
    const f = fallacies[randInt(rng, 0, fallacies.length - 1)];
    const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
    const act = actions[randInt(rng, 0, actions.length - 1)];
    return buildQuestion({
      topic: "Informal Fallacies",
      difficulty: "easy",
      stem: `${ctx}, ${f[0]} ${act}`,
      correct: f[1],
      distractors: [f[2], "Modus Ponens", "Deductive Validity"],
      explanation: `${f[1]} occurs when someone argues by ${f[0]}.`,
      rng,
    });
  }

  if (courseCode === "GST 112") {
    const mode = template % 5;
    const statesByZone: [string, string][] = [
      ["Kwara", "North Central"],
      ["Kogi", "North Central"],
      ["Benue", "North Central"],
      ["Niger", "North Central"],
      ["Plateau", "North Central"],
      ["Nasarawa", "North Central"],
      ["Lagos", "South West"],
      ["Oyo", "South West"],
      ["Ogun", "South West"],
      ["Osun", "South West"],
      ["Ondo", "South West"],
      ["Ekiti", "South West"],
      ["Enugu", "South East"],
      ["Anambra", "South East"],
      ["Imo", "South East"],
      ["Abia", "South East"],
      ["Ebonyi", "South East"],
      ["Rivers", "South South"],
      ["Delta", "South South"],
      ["Edo", "South South"],
      ["Cross River", "South South"],
      ["Akwa Ibom", "South South"],
      ["Bayelsa", "South South"],
      ["Kano", "North West"],
      ["Kaduna", "North West"],
      ["Katsina", "North West"],
      ["Sokoto", "North West"],
      ["Kebbi", "North West"],
      ["Zamfara", "North West"],
      ["Jigawa", "North West"],
      ["Borno", "North East"],
      ["Adamawa", "North East"],
      ["Bauchi", "North East"],
      ["Gombe", "North East"],
      ["Taraba", "North East"],
      ["Yobe", "North East"],
    ];
    const zones = ["North Central", "North East", "North West", "South East", "South South", "South West"];

    if (mode === 0) {
      const [state, zone] = statesByZone[randInt(rng, 0, statesByZone.length - 1)];
      const others = zones.filter((z) => z !== zone);
      const stems = [
        `Under Nigeria's six geopolitical zone structure, which zone includes ${state} State?`,
        `To which Nigerian geopolitical zone does ${state} State belong?`,
        `Identify the geopolitical zone where ${state} State is located.`,
        `Within Nigerian civic geography, ${state} State forms part of which zone?`,
        `If a delegate represents ${state} State at a national conference, they come from:`,
      ];
      return buildQuestion({
        topic: "Nigerian Peoples & Cultures",
        difficulty: "easy",
        stem: stems[randInt(rng, 0, stems.length - 1)],
        correct: zone,
        distractors: [others[0], others[2], others[4]],
        explanation: `${state} State is located in the ${zone} geopolitical zone.`,
        rng,
      });
    }

    if (mode === 1) {
      // Paired Nigerian geopolitical comparison questions (1,000+ unique state pairs)
      const i1 = randInt(rng, 0, statesByZone.length - 1);
      let i2 = randInt(rng, 0, statesByZone.length - 1);
      while (i2 === i1) i2 = randInt(rng, 0, statesByZone.length - 1);
      const [s1, z1] = statesByZone[i1];
      const [s2, z2] = statesByZone[i2];
      if (z1 === z2) {
        const diffZones = zones.filter((z) => z !== z1);
        return buildQuestion({
          topic: "Nigerian Peoples & Cultures",
          difficulty: "easy",
          stem: `Which Nigerian geopolitical zone contains BOTH ${s1} State and ${s2} State?`,
          correct: z1,
          distractors: [diffZones[0], diffZones[2], diffZones[4]],
          explanation: `Both ${s1} State and ${s2} State are situated in Nigeria's ${z1} zone.`,
          rng,
        });
      }
      const correctPair = `${z1} & ${z2}`;
      const wrong1 = `${z2} & ${z1}`;
      const altA = zones.find((z) => z !== z1 && z !== z2) ?? "North Central";
      const altB = zones.find((z) => z !== z1 && z !== z2 && z !== altA) ?? "South West";
      return buildQuestion({
        topic: "Nigerian Peoples & Cultures",
        difficulty: "medium",
        stem: `Identifying geopolitical pairs in order: ${s1} State and ${s2} State belong respectively to:`,
        correct: correctPair,
        distractors: [wrong1, `${z1} & ${altA}`, `${altB} & ${z2}`],
        explanation: `${s1} State is in ${z1} while ${s2} State is in ${z2}.`,
        rng,
      });
    }

    if (mode === 2) {
      const milestones: [string, number][] = [
        ["the amalgamation of Northern and Southern Nigeria", 1914],
        ["the Clifford Constitution", 1922],
        ["the Richards Constitution", 1946],
        ["the Macpherson Constitution", 1951],
        ["the Lyttleton Constitution", 1954],
        ["Nigeria's political independence", 1960],
        ["Nigeria becoming a Federal Republic", 1963],
        ["the creation of 12 states in Nigeria", 1967],
        ["the establishment of NYSC", 1973],
        ["the Second Republic transition", 1979],
        ["the relocation of the Federal Capital to Abuja", 1991],
        ["the National Orientation Agency (NOA) establishment", 1993],
        ["the start of the Fourth Republic", 1999],
      ];
      const i1 = randInt(rng, 0, milestones.length - 2);
      const i2 = randInt(rng, i1 + 1, milestones.length - 1);
      const [e1, y1] = milestones[i1];
      const [e2, y2] = milestones[i2];
      const diff = y2 - y1;
      return buildQuestion({
        topic: "Constitutional Development & Governance",
        difficulty: "medium",
        stem: `How many years elapsed between ${e1} (${y1}) and ${e2} (${y2})?`,
        correct: `${diff} years`,
        distractors: [`${diff + 4} years`, `${Math.max(1, diff - 3)} years`, `${diff + 10} years`],
        explanation: `${y2} - ${y1} = ${diff} years.`,
        rng,
      });
    }

    if (mode === 3) {
      const initiatives: [string, string, string, [string, string, string], string][] = [
        ["Re-orientation & National Values", "In Nigeria's post-conflict moral framework, what do the 3R's stand for?", "Reconstruction, Rehabilitation, and Reconciliation", ["Reform, Regulation, and Representation", "Revenue, Resources, and Redistribution", "Renewal, Resilience, and Republic"], "The 3R's represent Reconstruction, Rehabilitation, and Reconciliation."],
        ["Re-orientation & National Values", "Which agency was created in 1993 to harmonize public enlightenment and national value re-orientation in Nigeria?", "National Orientation Agency (NOA)", ["Federal Character Commission", "INEC", "EFCC"], "NOA was established in 1993, building on earlier MAMSER mobilization."],
        ["Re-orientation & National Values", "The War Against Indiscipline (WAI) civic campaign was launched in Nigeria during which period?", "1984 under Buhari/Idiagbon administration", ["1960 Independence Cabinet", "1976 Operation Feed the Nation", "2003 NEEDS Reform"], "WAI was introduced in 1984 to foster queue culture, environmental sanitation, and civic order."],
        ["Re-orientation & National Values", "Operation Feed the Nation (OFN) in 1976 aimed primarily to:", "Boost domestic agricultural production and food self-sufficiency", ["Create 12 federal states", "Establish local government councils", "Introduce federal character quotas"], "OFN mobilized Nigerians toward farming and domestic food self-reliance."],
        ["Re-orientation & National Values", "MAMSER stands for Mass Mobilization for Self-Reliance, Social Justice, and:", "Economic Recovery", ["Educational Reform", "Electoral Registration", "Ecological Restoration"], "MAMSER stood for Mass Mobilization for Self-Reliance, Social Justice, and Economic Recovery."],
        ["Colonial Rule & Nationalism", "Which anti-colonial protest in southeastern Nigeria erupted in 1929 against warrant chiefs and taxation rumors?", "Aba Women's Riot (Ogu Umunwanyi)", ["Ekumeku War", "Kano Riots", "Agbekoya Revolt"], "The 1929 Aba Women's War challenged colonial taxation and warrant chief abuses."],
        ["Colonial Rule & Nationalism", "The British system of governing Northern and Western Nigeria through existing indigenous rulers was:", "Indirect Rule", ["Policy of Assimilation", "Direct Crown Administration", "Confederal Autonomy"], "Lord Lugard adopted Indirect Rule using Emirs, Obas, and native authorities."],
        ["Constitutional Development & Governance", "Which 1922 colonial constitution first introduced the elective principle in Nigeria (Lagos and Calabar)?", "Clifford Constitution", ["Richards Constitution", "Lyttleton Constitution", "Macpherson Constitution"], "The 1922 Clifford Constitution introduced the elective principle for four Legislative Council seats."],
        ["Constitutional Development & Governance", "Which 1954 constitution firmly established a federal system partitioning powers between central and regional governments?", "Lyttleton Constitution", ["Clifford Constitution", "Macpherson Constitution", "Independence Constitution"], "The 1954 Lyttleton Constitution introduced true federalism with Exclusive and Concurrent lists."],
      ];
      const frames = ["In GST 112 studies,", "According to Nigerian Heritage lectures,", "From Nigerian history & governance,", "In civic studies,"];
      const pick = initiatives[randInt(rng, 0, initiatives.length - 1)];
      const frame = frames[randInt(rng, 0, frames.length - 1)];
      return buildQuestion({
        topic: pick[0],
        difficulty: "medium",
        stem: `${frame} ${pick[1].charAt(0).toLowerCase() + pick[1].slice(1)}`,
        correct: pick[2],
        distractors: pick[3],
        explanation: pick[4],
        rng,
      });
    }

    const heritageFacts: [string, string, [string, string, string], string][] = [
      ["ancient civilization celebrated for terracotta sculptures and early iron smelting in central Nigeria", "Nok Culture", ["Benin Kingdom", "Bornu Empire", "Aro Confederacy"], "The Nok civilization produced renowned terracotta art and early ironwork."],
      ["Nigerian confluence town where the Niger and Benue rivers meet", "Lokoja", ["Minna", "Makurdi", "Onitsha"], "Lokoja sits at the confluence of the Niger and Benue rivers in Kogi State."],
      ["council of seven chiefs that checked the power of the Alaafin in the old Oyo Empire", "Oyomesi", ["Ogboni", "Ekpe", "Emirate Council"], "The Oyomesi were kingmakers and checks on the Alaafin's authority in Oyo."],
      ["historic kingdom famous for lost-wax bronze and brass royal plaques", "Benin Kingdom", ["Nupe Kingdom", "Bornu Empire", "Tiv Confederation"], "Benin brass casters produced historic lost-wax plaques and royal heads."],
      ["pre-colonial southeastern trading network linked to the Ibini Ukpabi oracle", "Aro Confederacy", ["Kanem-Bornu", "Hausa Bakwai", "Igala Kingdom"], "The Aro Confederacy built extensive commercial links across southeastern Nigeria."],
      ["annual UNESCO-recognized fishing festival in Kebbi State", "Argungu Fishing Festival", ["Osun-Osogbo", "Durbar", "Eyo Festival"], "The Argungu International Fishing Festival holds yearly in Kebbi State."],
      ["Nigeria's first ceremonial President when the nation became a Republic in 1963", "Dr. Nnamdi Azikiwe", ["Sir Abubakar Tafawa Balewa", "Chief Obafemi Awolowo", "Sir Ahmadu Bello"], "Dr. Nnamdi Azikiwe served as ceremonial President in the First Republic (1963–1966)."],
      ["Nigeria's Prime Minister at independence on October 1, 1960", "Sir Abubakar Tafawa Balewa", ["Nnamdi Azikiwe", "Herbert Macaulay", "Michael Okpara"], "Sir Abubakar Tafawa Balewa led the federal government as Prime Minister from 1957 to 1966."],
      ["ancient Igbo archaeological site discovered in Anambra State famed for intricate leaded-bronze vessels", "Igbo-Ukwu", ["Nok", "Daima", "Kukuruku"], "Igbo-Ukwu bronzes date back to around the 9th century CE."],
      ["historic Yoruba spiritual homeland renowned for naturalistic bronze and terracotta heads", "Ile-Ife", ["Badagry", "Abeokuta", "Ogbomoso"], "Ile-Ife art tradition is world-famous for refined brass and terracotta sculptures."],
    ];
    const leadIns = [
      "Identify the",
      "Which historic Nigerian heritage feature corresponds to the",
      "Under Nigerian Peoples & Culture, name the",
      "Students study which famous",
    ];
    const pick = heritageFacts[randInt(rng, 0, heritageFacts.length - 1)];
    const lead = leadIns[randInt(rng, 0, leadIns.length - 1)];
    return buildQuestion({
      topic: "Nigerian Peoples & Cultures",
      difficulty: "easy",
      stem: `${lead} ${pick[0]}:`,
      correct: pick[1],
      distractors: pick[2],
      explanation: pick[3],
      rng,
    });
  }

  // GST 111: Strictly aligned to Unilorin Curriculum Modules 1 to 13 (100% MCQ)
  const mode = template % 10;

  // Mode 0: Module 4 — Grammar & Verb Concord (varied tense cues & subjects → 1,000+ unique stems)
  if (mode === 0) {
    const nouns: [string, string][] = [
      ["lecturer", "students"],
      ["dean", "delegates"],
      ["captain", "players"],
      ["editor", "reporters"],
      ["chairperson", "committee members"],
      ["mentor", "freshmen"],
      ["coordinator", "volunteers"],
      ["director", "observers"],
      ["speaker", "delegates"],
      ["instructor", "candidates"],
      ["supervisor", "interns"],
      ["librarian", "readers"],
      ["coach", "athletes"],
      ["registrar", "clerks"],
      ["moderator", "panelists"],
      ["principal", "tutors"],
      ["provost", "scholars"],
      ["secretary", "representatives"],
      ["host", "guests"],
      ["counselor", "advisees"],
    ];
    const verbSuites: [string, string, string][] = [
      ["yesterday", "was", "were"],
      ["last semester", "was", "were"],
      ["already", "has submitted", "have submitted"],
      ["recently", "has reviewed", "have reviewed"],
      ["right now", "is preparing", "are preparing"],
      ["currently", "is attending", "are attending"],
      ["every week", "attends", "attend"],
      ["each semester", "endorses", "endorse"],
    ];
    const correlative = randInt(rng, 0, 1) === 0 ? ["Neither", "nor"] : ["Either", "or"];
    const endings = [
      "the morning lecture",
      "the faculty briefing",
      "the seminar presentation",
      "the auditorium orientation",
      "the assessment timetable",
      "the essay guidelines",
      "the committee minutes",
      "the final communiqué",
      "the reading assignment",
      "the annual symposium",
    ];
    const [sing, plur] = nouns[randInt(rng, 0, nouns.length - 1)];
    const [cue, vSing, vPlur] = verbSuites[randInt(rng, 0, verbSuites.length - 1)];
    const adj = endings[randInt(rng, 0, endings.length - 1)];
    const pluralFirst = randInt(rng, 0, 1) === 1;
    const subjPhrase = pluralFirst
      ? `${correlative[0]} the ${plur} ${correlative[1]} the ${sing}`
      : `${correlative[0]} the ${sing} ${correlative[1]} the ${plur}`;
    const correctVerb = pluralFirst ? vSing : vPlur;
    const wrongVerb = pluralFirst ? vPlur : vSing;
    const nearer = pluralFirst ? `the ${sing}` : `the ${plur}`;
    return buildQuestion({
      topic: "Module 4: Grammar, Concord & Usage",
      difficulty: "easy",
      stem: `Select the grammatically correct verb concord: "${subjPhrase} ____ ${adj} (${cue})."`,
      correct: correctVerb,
      distractors: [wrongVerb, `${vSing} been`, "having"],
      explanation: `With "${correlative[0]}...${correlative[1]}", the verb agrees with the nearer subject ("${nearer}" → "${correctVerb}").`,
      rng,
    });
  }

  // Mode 1: Module 2 — Word Classes, Synonyms & Antonyms
  if (mode === 1) {
    const vocab: [string, string, string, string, string][] = [
      ["ephemeral", "short-lived", "permanent", "rigorous", "transparent"],
      ["lucid", "clear and intelligible", "ambiguous", "hostile", "archaic"],
      ["pragmatic", "practical and realistic", "impractical", "negligent", "ornamental"],
      ["meticulous", "extremely careful", "careless", "hasty", "indifferent"],
      ["ubiquitous", "found everywhere", "scarce", "obsolete", "clandestine"],
      ["concise", "brief and clear", "verbose", "trivial", "erratic"],
      ["resilient", "able to recover quickly", "fragile", "complacent", "rigid"],
      ["ambivalent", "having mixed feelings", "resolute", "unanimous", "apathetic"],
      ["mitigate", "make less severe", "aggravate", "fabricate", "prolong"],
      ["corroborate", "confirm with evidence", "contradict", "postpone", "exaggerate"],
      ["eloquent", "fluent and persuasive", "inarticulate", "skeptical", "monotonous"],
      ["innovative", "introducing new ideas", "conventional", "redundant", "arbitrary"],
      ["candid", "honest and straightforward", "evasive", "deceitful", "pompous"],
      ["diligent", "hardworking and persistent", "indolent", "reckless", "apathetic"],
      ["obsolete", "out of date", "modern", "indispensable", "durable"],
      ["plausible", "seemingly reasonable", "implausible", "absurd", "fictitious"],
      ["benevolent", "kind and generous", "malevolent", "indifferent", "cynical"],
      ["tenacious", "persistent and determined", "yielding", "irresolute", "timid"],
      ["coherent", "logical and consistent", "disjointed", "arbitrary", "obscure"],
      ["austere", "plain and unadorned", "lavish", "flexible", "frivolous"],
      ["alleviate", "ease or lessen", "intensify", "neglect", "complicate"],
      ["astute", "shrewd and perceptive", "naive", "sluggish", "careless"],
      ["sporadic", "occurring irregularly", "continuous", "predictable", "abundant"],
      ["veracious", "truthful and accurate", "deceptive", "uncertain", "biased"],
    ];
    const [word, syn, ant1, ant2, ant3] = vocab[randInt(rng, 0, vocab.length - 1)];
    const ctx = [
      "in an academic essay",
      "in formal communication",
      "in a seminar paper",
      "in lecture notes",
      "in a formal letter",
      "in a reading passage",
      "in an editorial passage",
      "in a literature review",
      "in an undergraduate speech",
      "in a summary draft",
    ][randInt(rng, 0, 9)];
    const askOpposite = randInt(rng, 0, 1) === 1;
    if (askOpposite) {
      return buildQuestion({
        topic: "Module 2: Word Classes & Collocations",
        difficulty: "medium",
        stem: `Used ${ctx}, which option is MOST NEARLY OPPOSITE in meaning to "${word}"?`,
        correct: ant1,
        distractors: [syn, "well-defined", "noteworthy"],
        explanation: `"${word}" means "${syn}", so its opposite among the choices is "${ant1}".`,
        rng,
      });
    }
    return buildQuestion({
      topic: "Module 2: Word Classes & Collocations",
      difficulty: "easy",
      stem: `Used ${ctx}, which option is CLOSEST in meaning to "${word}"?`,
      correct: syn,
      distractors: [ant1, ant2, ant3],
      explanation: `"${word}" means "${syn}".`,
      rng,
    });
  }

  // Mode 2: Module 4 — Prepositions & Usage (pure GST contexts)
  if (mode === 2) {
    const idioms: [string, string, [string, string, string]][] = [
      ["congratulated the finalists ____ their success", "on", ["for", "about", "over"]],
      ["complied ____ the examination regulations", "with", ["to", "for", "by"]],
      ["abstained ____ making hasty conclusions", "from", ["of", "against", "off"]],
      ["insisted ____ verifying every citation", "on", ["at", "for", "about"]],
      ["differs significantly ____ the earlier draft", "from", ["with", "than", "against"]],
      ["aims ____ improving comprehension skills", "at", ["for", "to", "on"]],
      ["consists ____ four well-structured paragraphs", "of", ["with", "in", "by"]],
      ["attributed the delay ____ heavy rainfall", "to", ["for", "with", "on"]],
      ["proficient ____ academic writing", "in", ["at", "on", "with"]],
      ["eligible ____ the faculty scholarship", "for", ["to", "of", "with"]],
      ["acquainted ____ the citation manual", "with", ["to", "of", "about"]],
      ["refrained ____ interrupting the speaker", "from", ["off", "at", "against"]],
      ["relied ____ authoritative reference texts", "on", ["at", "to", "with"]],
      ["adhered strictly ____ the essay rubric", "to", ["with", "on", "for"]],
    ];
    const subjects = [
      "The committee",
      "The editorial board",
      "Our department",
      "The faculty panel",
      "Each candidate",
      "The debate club",
      "The seminar leader",
      "The writing group",
      "Every undergraduate",
      "The review panel",
      "The academic adviser",
      "The class representative",
    ];
    const timeframes = ["this semester", "during the workshop", "at the colloquium", "in the recent review"];
    const [phrase, prep, wrong] = idioms[randInt(rng, 0, idioms.length - 1)];
    const subj = subjects[randInt(rng, 0, subjects.length - 1)];
    const tf = timeframes[randInt(rng, 0, timeframes.length - 1)];
    return buildQuestion({
      topic: "Module 4: Grammar, Concord & Usage",
      difficulty: "easy",
      stem: `Complete the sentence with the appropriate preposition: "${subj} ${phrase} ${tf}."`,
      correct: prep,
      distractors: wrong,
      explanation: `Standard English usage pairs this expression with "${prep}".`,
      rng,
    });
  }

  // Mode 3: Module 4 — Active & Passive Voice (pure academic/everyday English contexts)
  if (mode === 3) {
    const subjects = [
      ["The editorial team", "the new journal"],
      ["The scholars", "the historical manuscript"],
      ["The faculty board", "the exam timetable"],
      ["The students", "the reading assignment"],
      ["The committee", "the annual report"],
      ["The librarian", "the reference catalogue"],
      ["The Senate", "the academic calendar"],
      ["The coordinator", "the orientation brochure"],
      ["The panelists", "the keynote speech"],
      ["The tutors", "the essay drafts"],
    ];
    const tenses: [string, string, string, string][] = [
      ["reviewed", "was reviewed by", "is reviewed by", "will review"],
      ["published", "was published by", "has published by", "is publishing by"],
      ["compiled", "was compiled by", "were compiled by", "compiles by"],
      ["verified", "was verified by", "has been verify by", "verifying by"],
      ["presented", "was presented by", "is present by", "presents by"],
      ["approved", "was approved by", "had approve by", "approving by"],
    ];
    const [actSubj, obj] = subjects[randInt(rng, 0, subjects.length - 1)];
    const [vPast, passiveOk, pWrong1, pWrong2] = tenses[randInt(rng, 0, tenses.length - 1)];
    const capObj = obj.charAt(0).toUpperCase() + obj.slice(1);
    return buildQuestion({
      topic: "Module 4: Grammar, Concord & Usage",
      difficulty: "medium",
      stem: `Convert to passive voice: "${actSubj} ${vPast} ${obj}."`,
      correct: `${capObj} ${passiveOk} ${actSubj.toLowerCase()}.`,
      distractors: [
        `${capObj} ${pWrong1} ${actSubj.toLowerCase()}.`,
        `${capObj} ${pWrong2} ${actSubj.toLowerCase()}.`,
        `${actSubj} ${passiveOk} ${obj}.`,
      ],
      explanation: `Simple past active converts to passive as "${capObj} ${passiveOk} ${actSubj.toLowerCase()}."`,
      rng,
    });
  }

  // Mode 4: Module 4 — Direct & Reported Speech
  if (mode === 4) {
    const speakers = ["The lecturer", "The dean", "The coordinator", "Amina", "Tobi", "The tutor", "The chair", "The supervisor"];
    const clauses: [string, string, string, string][] = [
      ["we are submitting the essay today", "they were submitting the essay that day", "we are submitting the essay that day", "they submitted the essay today"],
      ["the library will open tomorrow", "the library would open the next day", "the library will open the next day", "the library opened tomorrow"],
      ["I have completed the reading", "they had completed the reading", "I had completed the reading", "they have completed the reading"],
      ["the transcripts are ready now", "the transcripts were ready then", "the transcripts are ready then", "the transcripts had ready now"],
      ["you must cite every reference here", "they had to cite every reference there", "you must cite every reference there", "they cite every reference here"],
    ];
    const spk = speakers[randInt(rng, 0, speakers.length - 1)];
    const [direct, repOk, repW1, repW2] = clauses[randInt(rng, 0, clauses.length - 1)];
    return buildQuestion({
      topic: "Module 4: Grammar, Concord & Usage",
      difficulty: "medium",
      stem: `Convert to indirect speech: ${spk} said, "${direct}."`,
      correct: `${spk} said that ${repOk}.`,
      distractors: [`${spk} said that ${repW1}.`, `${spk} said that ${repW2}.`, `${spk} asks that ${repOk}.`],
      explanation: `Backshifting tense and time/place deixis produces "${spk} said that ${repOk}."`,
      rng,
    });
  }

  // Mode 5: Module 1 — Sound Patterns, Vowels, Consonants & Word Stress
  if (mode === 5) {
    const stressWords: [string, string, [string, string, string]][] = [
      ["com-mu-ni-CA-tion", "4th syllable (CA)", ["1st syllable (com)", "2nd syllable (mu)", "3rd syllable (ni)"]],
      ["in-for-MA-tion", "3rd syllable (MA)", ["1st syllable (in)", "2nd syllable (for)", "4th syllable (tion)"]],
      ["e-du-CA-tion", "3rd syllable (CA)", ["1st syllable (e)", "2nd syllable (du)", "4th syllable (tion)"]],
      ["de-VEL-op-ment", "2nd syllable (VEL)", ["1st syllable (de)", "3rd syllable (op)", "4th syllable (ment)"]],
      ["u-ni-VER-si-ty", "3rd syllable (VER)", ["1st syllable (u)", "2nd syllable (ni)", "4th syllable (si)"]],
      ["e-lec-TRI-ci-ty", "3rd syllable (TRI)", ["1st syllable (e)", "2nd syllable (lec)", "5th syllable (ty)"]],
      ["ac-a-DEM-ic", "3rd syllable (DEM)", ["1st syllable (ac)", "2nd syllable (a)", "4th syllable (ic)"]],
      ["in-au-gu-RA-tion", "4th syllable (RA)", ["1st syllable (in)", "2nd syllable (au)", "5th syllable (tion)"]],
      ["pho-TOG-ra-phy", "2nd syllable (TOG)", ["1st syllable (pho)", "3rd syllable (ra)", "4th syllable (phy)"]],
      ["dem-o-CRAT-ic", "3rd syllable (CRAT)", ["1st syllable (dem)", "2nd syllable (o)", "4th syllable (ic)"]],
    ];
    const [word, stressAns, stressWrong] = stressWords[randInt(rng, 0, stressWords.length - 1)];
    const promptStyle = [
      "Which syllable carries the primary stress in",
      "Identify the stressed syllable for the English word",
      "In standard pronunciation, primary stress falls on which syllable of",
      "According to GST 111 stress rules, mark the primary stress in",
    ][randInt(rng, 0, 3)];
    return buildQuestion({
      topic: "Module 1: Sound Patterns (Phonetics & Phonology)",
      difficulty: "medium",
      stem: `${promptStyle} "${word.toLowerCase()}"?`,
      correct: stressAns,
      distractors: stressWrong,
      explanation: `Primary stress falls on ${stressAns}: ${word}.`,
      rng,
    });
  }

  // Mode 6: Module 3 & Module 2 — Clauses, Sentences & Word Classes (rich corpus from gst111_note.txt)
  if (mode === 6) {
    const wordFormationCases: [string, string, [string, string, string], string][] = [
      ["brunch", "Blending", ["Clipping", "Acronymy", "Back-formation"], "'brunch' blends 'breakfast' + 'lunch'."],
      ["smog", "Blending", ["Compounding", "Clipping", "Prefixation"], "'smog' blends 'smoke' + 'fog'."],
      ["motel", "Blending", ["Suffixation", "Acronymy", "Reduplication"], "'motel' blends 'motor' + 'hotel'."],
      ["exam", "Clipping", ["Blending", "Compounding", "Derivation"], "'exam' clips the longer word 'examination'."],
      ["lab", "Clipping", ["Acronymy", "Blending", "Reduplication"], "'lab' clips 'laboratory'."],
      ["memo", "Clipping", ["Compounding", "Prefixation", "Conversion"], "'memo' clips 'memorandum'."],
      ["UNESCO", "Acronymy / Initialism", ["Blending", "Clipping", "Suffixation"], "Formed from initial letters of United Nations Educational, Scientific and Cultural Organization."],
      ["RADAR", "Acronymy", ["Clipping", "Back-formation", "Compounding"], "'RADAR' is pronounced as a word from RAdio Detection And Ranging."],
      ["classroom", "Compounding", ["Clipping", "Blending", "Prefixation"], "Combines two free morphemes: 'class' + 'room'."],
      ["notebook", "Compounding", ["Acronymy", "Blending", "Back-formation"], "Combines 'note' + 'book' into one compound noun."],
      ["unhappy", "Affixation (Prefixation)", ["Clipping", "Blending", "Compounding"], "Attaches prefix 'un-' to the root 'happy'."],
      ["kindness", "Affixation (Suffixation)", ["Blending", "Clipping", "Acronymy"], "Attaches derivational suffix '-ness' to 'kind'."],
    ];
    if (randInt(rng, 0, 1) === 0) {
      const [w, proc, wrong, exp] = wordFormationCases[randInt(rng, 0, wordFormationCases.length - 1)];
      const stems = [
        `Identify the morphological word-formation process that produced "${w}":`,
        `Under GST 111 Module 11 word formation, how is the English word "${w}" formed?`,
        `Classify the English word "${w}" by its word-formation process:`,
      ];
      return buildQuestion({
        topic: "Module 11: Word Formation & Reading Strategies",
        difficulty: "easy",
        stem: stems[randInt(rng, 0, stems.length - 1)],
        correct: proc,
        distractors: wrong,
        explanation: exp,
        rng,
      });
    }

    const grammarCases: [string, string, string, [string, string, string], string][] = [
      ["Module 3: The Sentence in English", "What are the two constituent requirements of any English clause?", "A subject and a finite verb/predicate", ["Two adjectives and an adverb", "An article and a preposition", "A comma and a semicolon"], "As taught in GST 111 Clause Types, a clause must contain a subject and a predicate (finite verb)."],
      ["Module 3: The Sentence in English", "Identify the sentence structure: 'He paid his school fees, but he was disallowed from the hall.'", "Compound sentence", ["Simple sentence", "Fragment", "Elliptical clause"], "Two independent clauses joined by a coordinating conjunction ('but') form a compound sentence."],
      ["Module 3: The Sentence in English", "Which subordinating conjunction typically introduces an adverbial clause of concession/supposition?", "Although / Though", ["Where", "Because", "So that"], "'Although' and 'though' introduce concession; 'where' introduces place and 'because' introduces cause."],
      ["Module 2: Word Classes & Collocations", "Which reciprocal pronoun applies correctly when referring to THREE or more persons?", "One another", ["Each other", "Themselves", "Who else"], "From GST 111 Pronoun usage: 'each other' serves two parties; 'one another' serves three or more."],
      ["Module 2: Word Classes & Collocations", "Words that carry core dictionary meaning (nouns, main verbs, adjectives, adverbs) are classified as:", "Content / Lexical words", ["Grammatical words", "Coordinating particles", "Function affixes"], "Content (lexical) words supply the primary semantic blocks, whereas grammatical words cement relationships."],
      ["Module 2: Word Classes & Collocations", "Which group consists EXCLUSIVELY of grammatical (function) words?", "Prepositions, conjunctions, articles, and pronouns", ["Nouns, verbs, and adjectives", "Adjectives, adverbs, and nouns", "Interjections and lexical verbs"], "Prepositions, conjunctions, articles, auxiliary verbs, and pronouns act as grammatical cement words."],
      ["Module 3: The Sentence in English", "Identify the clause type in brackets: '[The book that she borrowed] was informative.'", "Adjectival (Relative) clause", ["Adverbial clause of condition", "Independent command", "Interjectional phrase"], "'that she borrowed' modifies the noun 'The book', functioning as an adjectival/relative clause."],
    ];
    const lead = ["In GST 111 English structure,", "Based on the GNS/GST 111 lecture notes,", "During grammar revision,"][randInt(rng, 0, 2)];
    const pick = grammarCases[randInt(rng, 0, grammarCases.length - 1)];
    return buildQuestion({
      topic: pick[0],
      difficulty: "medium",
      stem: `${lead} ${pick[1].charAt(0).toLowerCase() + pick[1].slice(1)}`,
      correct: pick[2],
      distractors: pick[3],
      explanation: pick[4],
      rng,
    });
  }

  // Mode 7: Modules 6, 7, 8 & 11 — Writing, Ethics/Copyright, Reading/SQ3R & Word Formation
  if (mode === 7) {
    const litFacts: [string, string, string, [string, string, string], string][] = [
      ["Module 8: Comprehension & SQ3R Strategies", "In the SQ3R active reading strategy, what does the second R ('Recite') require the reader to do?", "Summarize and recall key ideas in one's own words", ["Read every footnote aloud word for word", "Skip headings and tables completely", "Copy paragraphs verbatim without closing the book"], "SQ3R = Survey, Question, Read, Recite (self-test recall), Review."],
      ["Module 8: Comprehension & SQ3R Strategies", "Re-reading earlier lines backwards repeatedly while reading a passage is the reading fault called:", "Regression", ["Vocalization", "Skimming", "Scanning"], "Regression breaks reading fluency and slows comprehension."],
      ["Module 8: Comprehension & SQ3R Strategies", "Reading rapidly with the goal of extracting ONE specific date, figure, or keyword is termed:", "Scanning", ["Skimming", "Proofreading", "Reciting"], "Skimming gathers overall gist; scanning pinpoints specific facts."],
      ["Module 7: Writing Activities & Mechanics", "In writing a formal letter, which complimentary close correctly matches the salutation 'Dear Sir' or 'Dear Madam'?", "Yours faithfully,", ["Yours lovingly,", "Best regards forever,", "Yours affectionately,"], "Standard formal letters use 'Yours faithfully,' when the recipient's surname is not named in the salutation."],
      ["Module 7: Writing Activities & Mechanics", "Which paragraph quality ensures every supporting sentence develops a SINGLE central idea (topic sentence)?", "Paragraph unity", ["Phonotactics", "Sub-vocalization", "Reduplication"], "Unity focuses on one main idea; coherence provides logical transitions."],
      ["Module 7: Writing Activities & Mechanics", "Reviewing grammar, spelling, punctuation, and sentence mechanics after drafting belongs to which writing stage?", "Post-writing (Editing & Proofreading)", ["Brainstorming", "Outlining", "Initial freewriting"], "Writing moves Pre-writing → Writing/Drafting → Post-writing (Editing & Proofreading)."],
      ["Module 6: Ethics & Copyright Rules", "Presenting another scholar's ideas, phrasing, or data as your own without proper acknowledgment is:", "Plagiarism", ["Paraphrasing correctly", "Bibliographic indexing", "Peer editing"], "Academic ethics require citing sources cleanly to avoid plagiarism."],
      ["Module 6: Ethics & Copyright Rules", "Under copyright principles, quoting a brief excerpt for academic criticism or review with attribution falls under:", "Fair Use / Fair Dealing", ["Academic Piracy", "Blind Attribution", "Subordination"], "Fair dealing permits limited quotation for research, review, or scholarship when credited."],
      ["Module 11: Word Formation & Reading Strategies", "The English word formation process combining parts of two words (e.g., 'breakfast' + 'lunch' → 'brunch') is called:", "Blending", ["Clipping", "Back-formation", "Reduplication"], "Blending merges portions of two words ('brunch', 'smog', 'motel')."],
      ["Module 11: Word Formation & Reading Strategies", "Shortening 'examination' to 'exam' or 'laboratory' to 'lab' illustrates which word formation process?", "Clipping", ["Acronymy", "Compounding", "Derivation"], "Clipping trims longer words to shorter everyday forms."],
    ];
    const prefix = ["In GST 111 comprehension & writing,", "From official GST 111 courseware,", "During exam practice,"][randInt(rng, 0, 2)];
    const pick = litFacts[randInt(rng, 0, litFacts.length - 1)];
    return buildQuestion({
      topic: pick[0],
      difficulty: "easy",
      stem: `${prefix} ${pick[1].charAt(0).toLowerCase() + pick[1].slice(1)}`,
      correct: pick[2],
      distractors: pick[3],
      explanation: pick[4],
      rng,
    });
  }

  // Mode 8: Modules 9 & 10 & 13 — ICT in Modern Language Learning & Public Speaking/Listening
  if (mode === 8) {
    const mod91013: [string, string, string, [string, string, string], string][] = [
      ["Module 9: ICT in Language Learning", "Since which decade have computers formally supported language teaching (CALL) before modern web multimedia?", "1960s", ["1940s", "2000s", "2010s"], "GST 111 notes that computers entered language instruction in the 1960s."],
      ["Module 9: ICT in Language Learning", "Which tool provides customizable digital spaced-repetition flashcards specifically suited for vocabulary building?", "Anki / Quizlet", ["Zoom", "Prezi", "Project Gutenberg"], "Digital flashcard tools like Anki and Quizlet support vocabulary retention."],
      ["Module 9: ICT in Language Learning", "Platforms such as Google Docs and Microsoft OneDrive chiefly assist modern English learners through:", "Collaborative writing and real-time peer editing", ["Audio-only radio broadcasts", "Silent vocalization drills", "Paper indexing alone"], "Cloud document tools enable collaborative essay drafting and peer feedback."],
      ["Module 9: ICT in Language Learning", "Language-exchange apps like Tandem and iTalki help learners mainly by connecting them with:", "Proficient or native speakers globally for conversation practice", ["Printed postal directories", "Static offline dictionaries only", "Broadcast television newsrooms"], "Conversational platforms pair learners globally with fluent speakers."],
      ["Module 10: Language Skills for Communication", "Which pair represents the two RECEPTIVE communicative language skills?", "Listening and Reading", ["Speaking and Writing", "Listening and Speaking", "Reading and Writing"], "Listening and Reading receive language input; Speaking and Writing produce output."],
      ["Module 10: Language Skills for Communication", "What is the natural sequence in which humans acquire the four communicative language skills?", "Listening → Speaking → Reading → Writing", ["Reading → Writing → Listening → Speaking", "Writing → Reading → Speaking → Listening", "Speaking → Writing → Listening → Reading"], "Natural acquisition progresses Listening → Speaking → Reading → Writing."],
      ["Module 13: Public Speaking & Listening", "How does Listening fundamentally differ from Hearing in communication?", "Hearing is passive physical sound reception, whereas listening involves active mental attention and interpretation", ["Hearing demands greater concentration than listening", "Listening is purely involuntary physiological vibration", "There is no cognitive difference between them"], "GST 111 Listening Skills emphasizes that listening is active interpretation beyond passive hearing."],
      ["Module 13: Public Speaking & Listening", "Which type of listening evaluates explicitly stated premises and separates fact from opinion?", "Analytical / Critical listening", ["Passive hearing", "Daydreaming", "Selective avoidance"], "Analytical/critical listening examines logic, evidence, and fact vs opinion."],
      ["Module 13: Public Speaking & Listening", "Distinguishing unfamiliar English vowels/consonants from native-language (L1) habits requires developing:", "Auditory discrimination", ["Vocal regression", "Reduplication", "Circular reasoning"], "Auditory discrimination helps ESL learners avoid mother-tongue sound substitution."],
    ];
    const lead = ["Under GST 111 Modules 9–13,", "According to Dr. Nwosu's / Unilorin GST 111 notes,", "In Unilorin Communication in English,"][randInt(rng, 0, 2)];
    const pick = mod91013[randInt(rng, 0, mod91013.length - 1)];
    return buildQuestion({
      topic: pick[0],
      difficulty: "medium",
      stem: `${lead} ${pick[1].charAt(0).toLowerCase() + pick[1].slice(1)}`,
      correct: pick[2],
      distractors: pick[3],
      explanation: pick[4],
      rng,
    });
  }

  // Mode 9: Modules 5 & 12 — Logical Reasoning for Presentations & Critical Thinking (GST 111 context)
  const mod512: [string, string, string, [string, string, string], string][] = [
    ["Module 5: Logical & Critical Reasoning", "Which reasoning method moves from general principles/rules to a guaranteed specific conclusion?", "Deductive reasoning", ["Inductive generalization", "Poetic analogy", "Passive guessing"], "Deduction moves general → specific; induction generalizes specific observations."],
    ["Module 5: Logical & Critical Reasoning", "Concluding that 'all lecture rooms have projectors' after inspecting only two rooms commits:", "Hasty generalization", ["Valid deduction", "Syllogistic proof", "Sound analogy"], "Drawing a universal claim from too small a sample is a hasty generalization."],
    ["Module 12: Logical Reasoning for Presentations", "When preparing an academic presentation, statements offered as evidence supporting your main claim are called:", "Premises", ["Red herrings", "Tautologies", "Distractors"], "Arguments pair supporting premises with a concluding thesis."],
    ["Module 12: Logical Reasoning for Presentations", "Attacking a presenter's personality instead of addressing their spoken evidence commits:", "Ad Hominem fallacy", ["Deduction", "Externalization", "Concord"], "Ad Hominem attacks the speaker rather than the argument."],
    ["Module 12: Logical Reasoning for Presentations", "Diverting audience attention from the topic of a presentation by raising an unrelated issue is a:", "Red Herring", ["Syllogism", "Analogy", "Recitation"], "A Red Herring introduces an irrelevant side issue to derail debate."],
    ["Module 12: Logical Reasoning for Presentations", "Evaluating an author's argument fairly by separating verifiable facts from personal bias characterizes:", "Critical reading and reasoning", ["Sub-vocalization", "Passive hearing", "Ad Populum"], "Critical thinking distinguishes factual evidence from unverified opinion."],
  ];
  const ctxs = ["In academic presentations,", "In GST 111 reasoning modules,", "During seminar discussions,", "When assessing an essay claim,"];
  const pick = mod512[randInt(rng, 0, mod512.length - 1)];
  const c = ctxs[randInt(rng, 0, ctxs.length - 1)];
  return buildQuestion({
    topic: pick[0],
    difficulty: "medium",
    stem: `${c} ${pick[1].charAt(0).toLowerCase() + pick[1].slice(1)}`,
    correct: pick[2],
    distractors: pick[3],
    explanation: pick[4],
    rng,
  });
}

function toUniversalMcq(raw: GeneratedPayload): UniversalGeneratedPayload {
  return {
    ...raw,
    kind: "mcq",
  };
}

function generateMcqPayload(
  courseCode: string,
  courseTitle: string,
  mcqIndex: number,
  rng: () => number,
): GeneratedPayload {
  if (mcqIndex % 3 === 0) {
    const specialized = generateSpecializedCourseQuestion(
      courseCode,
      Math.floor(mcqIndex / 3),
      rng,
    );
    if (specialized) return specialized;
  }
  if (
    courseCode.startsWith("MTH") ||
    courseCode.startsWith("STA") ||
    courseCode === "TCS 207"
  ) {
    return generateScopedMathOrStats(courseCode, mcqIndex, rng);
  }
  if (courseCode.startsWith("PHY")) {
    return generateScopedPhysics(courseCode, mcqIndex, rng);
  }
  if (
    courseCode.startsWith("COS") ||
    courseCode.startsWith("CSC") ||
    courseCode.startsWith("IFT") ||
    courseCode.startsWith("SEN") ||
    courseCode.startsWith("TCS")
  ) {
    return generateScopedComputing(courseCode, courseTitle, mcqIndex, rng);
  }
  if (courseCode.startsWith("BIO")) return generateBiology(mcqIndex, rng);
  if (courseCode.startsWith("LIS")) return generateScopedLis(courseCode, mcqIndex, rng);
  if (courseCode.startsWith("MCM")) return generateScopedMcm(courseCode, mcqIndex, rng);
  if (courseCode.startsWith("ENT")) return generateEnt(mcqIndex, rng);
  return generateGst(courseCode, mcqIndex, rng);
}

function generatePayload(
  courseCode: string,
  courseTitle: string,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  // All GST courses strictly follow Unilorin CBT hall standard: 100% 4-option MCQs only
  if (courseCode.startsWith("GST")) {
    return toUniversalMcq(generateGst(courseCode, index, rng));
  }
  const slot = index % 8;
  const subIdx = Math.floor(index / 8);
  if (slot === 1 || slot === 5) {
    return generateInteractiveQuestion(courseCode, "fill_gap", subIdx * 2 + (slot === 5 ? 1 : 0), rng);
  }
  if (slot === 3 || slot === 6) {
    return generateInteractiveQuestion(courseCode, "application", subIdx * 2 + (slot === 6 ? 1 : 0), rng);
  }
  if (slot === 7) {
    return generateInteractiveQuestion(courseCode, "ordering", subIdx, rng);
  }
  const mcqOffset = slot === 0 ? 0 : slot === 2 ? 1 : 2;
  const mcqIndex = subIdx * 3 + mcqOffset;
  return toUniversalMcq(generateMcqPayload(courseCode, courseTitle, mcqIndex, rng));
}

declare global {
  var __cissaQuestionBankCache: Map<string, BankQuestion[]> | undefined;
}

function getCourseCache(): Map<string, BankQuestion[]> {
  if (!globalThis.__cissaQuestionBankCache) {
    globalThis.__cissaQuestionBankCache = new Map();
  }
  return globalThis.__cissaQuestionBankCache;
}

export function getCourseQuestions(courseCode: string): BankQuestion[] {
  const code = courseCode.trim().toUpperCase();
  const cache = getCourseCache();
  const existing = cache.get(code);
  if (existing) return existing;

  const courseMeta = COURSE_BY_CODE.get(code);
  if (!courseMeta) return [];

  const courseIdx = COURSE_INDEX_BY_CODE.get(code) ?? 1;
  const target = getCourseTargetCount(code);
  const rng = makeRng(`${code}:v3`);
  const seenStems = new Set<string>();
  const items: BankQuestion[] = [];

  const pushUnique = (q: UniversalGeneratedPayload) => {
    const key = q.stem.toLowerCase().replace(/\s+/g, " ").trim();
    if (items.length >= target || seenStems.has(key)) return;
    seenStems.add(key);
    const seqNum = items.length + 1;
    items.push({
      ...q,
      id: courseIdx * 100000 + seqNum,
      seqNum,
      courseCode: code,
    });
  };

  for (const q of getTheoryQuestionsForCourse(code)) {
    pushUnique(q);
  }
  for (const q of PDF_CURATED_QUESTIONS[code] ?? []) {
    pushUnique(toUniversalMcq(q));
  }
  for (const q of CURATED_BY_COURSE[code] ?? []) {
    pushUnique(toUniversalMcq(q));
  }
  for (const entry of SYLLABUS_CONCEPTS[code] ?? []) {
    pushUnique(
      toUniversalMcq(
        buildQuestion({
          topic: entry.topic,
          difficulty: "medium",
          stem: entry.q,
          correct: entry.ok,
          distractors: entry.bad,
          explanation: entry.exp,
          rng,
        }),
      ),
    );
  }

  let attemptIdx = 0;
  const maxTries = target * 30;
  while (items.length < target && attemptIdx < maxTries) {
    const candidate = generatePayload(code, courseMeta.title, attemptIdx, rng);
    attemptIdx += 1;
    pushUnique(candidate);
  }

  cache.set(code, items);
  return items;
}

export function getQuestionById(id: number): BankQuestion | undefined {
  const courseIdx = Math.floor(id / 100000);
  const seqNum = id % 100000;
  const course = COURSE_CATALOG[courseIdx - 1];
  if (!course || seqNum < 1) return undefined;
  const bank = getCourseQuestions(course.code);
  return bank[seqNum - 1];
}

export function getQuestionsByIds(ids: number[]): BankQuestion[] {
  return ids
    .map((id) => getQuestionById(id))
    .filter((q): q is BankQuestion => Boolean(q));
}

export function toPublicQuestion(q: BankQuestion): QuestionPublic {
  return {
    id: q.id,
    courseCode: q.courseCode,
    topic: q.topic,
    difficulty: q.difficulty,
    kind: q.kind,
    stem: q.stem,
    options: q.options,
    ...(q.items ? { items: q.items } : {}),
    ...(q.placeholder ? { placeholder: q.placeholder } : {}),
    ...(q.hint ? { hint: q.hint } : {}),
  };
}

export function toQuestionWithAnswer(q: BankQuestion): QuestionWithAnswer {
  return {
    ...toPublicQuestion(q),
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    ...(q.modelAnswer ? { modelAnswer: q.modelAnswer } : {}),
    ...(q.acceptedAnswers ? { acceptedAnswers: q.acceptedAnswers } : {}),
    ...(q.correctOrder ? { correctOrder: q.correctOrder } : {}),
    ...(q.rubric ? { rubric: q.rubric } : {}),
  };
}

export function listCoursesCatalogSummaries(): CourseSummary[] {
  return COURSE_CATALOG.map((c) => ({
    ...c,
    questionCount: getCourseTargetCount(c.code),
    attemptCount: 0,
    avgScore: null,
    topScore: null,
    topics: [],
  })).sort((a, b) => a.level.localeCompare(b.level) || a.code.localeCompare(b.code));
}

export function getCourseSummaryFromBank(courseCode: string): CourseSummary | null {
  const course = COURSE_BY_CODE.get(courseCode);
  if (!course) return null;
  const questions = getCourseQuestions(course.code);
  const topics = [...new Set(questions.map((q) => q.topic))].sort();
  return {
    ...course,
    questionCount: questions.length,
    attemptCount: 0,
    avgScore: null,
    topScore: null,
    topics,
  };
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sampleQuestionsForAttempt(
  courseCode: string,
  requestedCount: number,
  topic?: string,
  difficulty?: Difficulty | "",
  questionKind?: QuestionKind | "",
): BankQuestion[] {
  let pool = getCourseQuestions(courseCode);
  if (topic?.trim()) {
    const targetTopic = topic.trim();
    pool = pool.filter((q) => q.topic === targetTopic);
  }
  if (difficulty) {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }
  if (questionKind) {
    pool = pool.filter((q) => q.kind === questionKind);
  }
  if (pool.length === 0) {
    throw new Error("No questions matched your topic/difficulty/format filter.");
  }

  const limit = Math.max(5, Math.min(100, requestedCount));
  const picked: BankQuestion[] = [];
  const pickedIds = new Set<number>();

  // In Mixed CBT mode, guarantee representation of all 5 question formats alongside topic variety
  if (!questionKind && !topic?.trim()) {
    const byKind = new Map<QuestionKind, BankQuestion[]>();
    for (const q of shuffleInPlace([...pool])) {
      const list = byKind.get(q.kind) ?? [];
      list.push(q);
      byKind.set(q.kind, list);
    }
    const quotas: [QuestionKind, number][] = [
      ["fill_gap", Math.max(1, Math.round(limit * 0.16))],
      ["application", Math.max(1, Math.round(limit * 0.16))],
      ["ordering", Math.max(1, Math.round(limit * 0.12))],
      ["theory", Math.max(1, Math.round(limit * 0.12))],
    ];
    for (const [k, quota] of quotas) {
      const bucket = byKind.get(k) ?? [];
      for (let i = 0; i < quota && picked.length < limit && bucket.length > 0; i++) {
        const next = bucket.pop();
        if (next && !pickedIds.has(next.id)) {
          pickedIds.add(next.id);
          picked.push(next);
        }
      }
    }
  }

  const byTopic = new Map<string, BankQuestion[]>();
  for (const q of shuffleInPlace([...pool])) {
    if (pickedIds.has(q.id)) continue;
    const bucket = byTopic.get(q.topic) ?? [];
    bucket.push(q);
    byTopic.set(q.topic, bucket);
  }

  const buckets = shuffleInPlace([...byTopic.values()]);
  while (picked.length < limit && buckets.some((b) => b.length > 0)) {
    for (const bucket of buckets) {
      if (picked.length >= limit) break;
      const next = bucket.pop();
      if (next && !pickedIds.has(next.id)) {
        pickedIds.add(next.id);
        picked.push(next);
      }
    }
  }

  return shuffleInPlace(picked);
}
