import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import { COURSE_CATALOG } from "../src/lib/courses.ts";

const DB_PATH = process.env.CBT_DB_PATH || path.join(process.cwd(), "data", "cissa_cbt.db");

interface SeedQuestion {
  courseCode: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  stem: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

/** Deterministic PRNG (Mulberry32) so generated question streams are varied and reproducible. */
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

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function buildQuestion(params: {
  courseCode: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  stem: string;
  correct: string;
  distractors: [string, string, string];
  explanation: string;
  rng: () => number;
}): SeedQuestion {
  // Ensure all 4 options are unique strings
  const pool = [params.correct];
  for (const d of params.distractors) {
    let candidate = d;
    let bump = 1;
    while (pool.includes(candidate)) {
      candidate = `${d} (${bump})`;
      bump++;
    }
    pool.push(candidate);
  }

  // Shuffle options so correctIndex is evenly distributed across 0..3
  const indices = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(params.rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const shuffled: [string, string, string, string] = [
    pool[indices[0]],
    pool[indices[1]],
    pool[indices[2]],
    pool[indices[3]],
  ];
  const correctIndex = indices.indexOf(0) as 0 | 1 | 2 | 3;

  return {
    courseCode: params.courseCode,
    topic: params.topic,
    difficulty: params.difficulty,
    stem: params.stem.trim(),
    options: shuffled,
    correctIndex,
    explanation: params.explanation,
  };
}

const CURATED_QUESTIONS: SeedQuestion[] = [
  // COS 101
  {
    courseCode: "COS 101",
    topic: "Computer Architecture",
    difficulty: "easy",
    stem: "Which unit of the CPU coordinates the fetching, decoding, and execution of instructions?",
    options: ["Arithmetic Logic Unit", "Control Unit", "Cache Memory", "System Bus"],
    correctIndex: 1,
    explanation: "The Control Unit (CU) directs the instruction fetch-decode-execute cycle.",
  },
  {
    courseCode: "COS 101",
    topic: "Memory Hierarchy",
    difficulty: "medium",
    stem: "Which memory type sits closest to CPU execution units and provides the lowest access latency?",
    options: ["SSD Storage", "DRAM", "CPU Registers", "L3 Cache"],
    correctIndex: 2,
    explanation: "Registers are built directly into the CPU core and operate at processor clock speed.",
  },
  {
    courseCode: "COS 101",
    topic: "Operating Systems",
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
  {
    courseCode: "COS 101",
    topic: "Logic Gates",
    difficulty: "easy",
    stem: "Which logic gate outputs TRUE only when all of its inputs are FALSE?",
    options: ["NAND", "NOR", "XOR", "XNOR"],
    correctIndex: 1,
    explanation: "NOR is NOT-OR: it outputs 1 only when every input is 0.",
  },
  // COS 102
  {
    courseCode: "COS 102",
    topic: "Algorithms",
    difficulty: "easy",
    stem: "Which property requires that an algorithm must always terminate after a finite number of steps?",
    options: ["Definiteness", "Finiteness", "Effectiveness", "Input"],
    correctIndex: 1,
    explanation: "Finiteness guarantees termination for all valid inputs.",
  },
  {
    courseCode: "COS 102",
    topic: "Flowcharts",
    difficulty: "easy",
    stem: "In standard flowchart notation, which shape represents a conditional decision branch?",
    options: ["Rectangle", "Oval", "Diamond", "Parallelogram"],
    correctIndex: 2,
    explanation: "A diamond denotes a decision/branching point; rectangles represent processes.",
  },
  {
    courseCode: "COS 102",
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
  // CSC 202
  {
    courseCode: "CSC 202",
    topic: "Linear Data Structures",
    difficulty: "easy",
    stem: "Which data structure follows the Last-In, First-Out (LIFO) access order?",
    options: ["Queue", "Stack", "Priority Heap", "Linked List"],
    correctIndex: 1,
    explanation: "A stack pushes and pops from the same top end (LIFO).",
  },
  {
    courseCode: "CSC 202",
    topic: "Trees & Traversals",
    difficulty: "medium",
    stem: "Which traversal of a Binary Search Tree (BST) yields node keys in non-decreasing sorted order?",
    options: ["Pre-order", "In-order", "Post-order", "Level-order"],
    correctIndex: 1,
    explanation: "In-order traversal visits Left -> Root -> Right, matching BST ordering.",
  },
  {
    courseCode: "CSC 202",
    topic: "Sorting",
    difficulty: "medium",
    stem: "Which sorting algorithm guarantees O(n log n) worst-case time complexity without relying on pivot selection?",
    options: ["Quick Sort", "Insertion Sort", "Merge Sort", "Bubble Sort"],
    correctIndex: 2,
    explanation: "Merge Sort always divides the array evenly, giving O(n log n) worst-case time.",
  },
  {
    courseCode: "CSC 202",
    topic: "Graphs",
    difficulty: "hard",
    stem: "Which algorithm finds shortest paths from a single source in a graph with non-negative edge weights?",
    options: ["Kruskal's Algorithm", "Dijkstra's Algorithm", "Prim's Algorithm", "Kosaraju's Algorithm"],
    correctIndex: 1,
    explanation: "Dijkstra's greedy relaxation finds single-source shortest paths for weights ≥ 0.",
  },
  // IFT 212
  {
    courseCode: "IFT 212",
    topic: "Boolean Algebra",
    difficulty: "medium",
    stem: "According to De Morgan's Law, the expression (A · B)' simplifies to:",
    options: ["A' · B'", "A' + B'", "A + B", "(A + B)'"],
    correctIndex: 1,
    explanation: "De Morgan's theorem states (A · B)' = A' + B'.",
  },
  {
    courseCode: "IFT 212",
    topic: "CPU Architecture",
    difficulty: "medium",
    stem: "Which register holds the memory address of the next instruction to be fetched?",
    options: ["Instruction Register (IR)", "Program Counter (PC)", "Accumulator (AC)", "Memory Buffer Register (MBR)"],
    correctIndex: 1,
    explanation: "The Program Counter tracks the address of the next instruction in sequence.",
  },
  // SEN 201
  {
    courseCode: "SEN 201",
    topic: "SDLC Models",
    difficulty: "easy",
    stem: "Which software process model emphasizes iterative delivery, customer collaboration, and responding to change?",
    options: ["Waterfall Model", "Agile Methodology", "Big Bang Model", "Code-and-Fix"],
    correctIndex: 1,
    explanation: "Agile prioritizes working software iterations and adaptability over rigid upfront plans.",
  },
  {
    courseCode: "SEN 201",
    topic: "Testing",
    difficulty: "medium",
    stem: "Testing individual functions or classes in isolation from external dependencies is called:",
    options: ["System Testing", "Acceptance Testing", "Unit Testing", "Stress Testing"],
    correctIndex: 2,
    explanation: "Unit tests verify individual modules or functions independently.",
  },
  // TCS 101
  {
    courseCode: "TCS 101",
    topic: "Transmission Media",
    difficulty: "easy",
    stem: "Which guided transmission medium uses pulses of light and is immune to electromagnetic interference?",
    options: ["Coaxial Cable", "Unshielded Twisted Pair", "Optical Fiber", "Waveguide Copper"],
    correctIndex: 2,
    explanation: "Fiber-optic cables transmit light signals through glass/plastic cores, avoiding EMI.",
  },
  {
    courseCode: "TCS 101",
    topic: "Modulation",
    difficulty: "medium",
    stem: "In Amplitude Modulation (AM), which property of the carrier wave varies in proportion to the message signal?",
    options: ["Frequency", "Phase", "Amplitude", "Wavelength only"],
    correctIndex: 2,
    explanation: "AM encodes the baseband message in the instantaneous amplitude of the carrier.",
  },
  // LIS 201
  {
    courseCode: "LIS 201",
    topic: "Classification Schemes",
    difficulty: "easy",
    stem: "Who developed the Dewey Decimal Classification (DDC) system in 1876?",
    options: ["S. R. Ranganathan", "Melvil Dewey", "Charles Ammi Cutter", "Paul Otlet"],
    correctIndex: 1,
    explanation: "Melvil Dewey published the Dewey Decimal Classification in 1876.",
  },
  // CSC 208
  {
    courseCode: "CSC 208",
    topic: "Process Scheduling",
    difficulty: "medium",
    stem: "Which CPU scheduling algorithm assigns each ready process a fixed time quantum in cyclic order?",
    options: ["First-Come, First-Served", "Shortest Job First", "Round Robin", "Priority Non-Preemptive"],
    correctIndex: 2,
    explanation: "Round Robin cycles through ready processes using fixed time slices (quanta).",
  },
  // IFT 203
  {
    courseCode: "IFT 203",
    topic: "Relational Databases",
    difficulty: "easy",
    stem: "Which SQL constraint uniquely identifies each record in a relational table and forbids NULL values?",
    options: ["FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"],
    correctIndex: 1,
    explanation: "A PRIMARY KEY enforces uniqueness and NOT NULL across rows.",
  },
  // IFT 205
  {
    courseCode: "IFT 205",
    topic: "OSI Model",
    difficulty: "easy",
    stem: "Which layer of the OSI model is responsible for logical IP addressing and packet routing across networks?",
    options: ["Data Link Layer", "Network Layer", "Transport Layer", "Session Layer"],
    correctIndex: 1,
    explanation: "Layer 3 (Network Layer) handles IP addressing and routing.",
  },
];

function generateMathOrStatsQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 14) {
    case 0: {
      const r1 = randInt(rng, 2, 45);
      const r2 = randInt(rng, 2, 45);
      const sum = r1 + r2;
      const prod = r1 * r2;
      return buildQuestion({
        courseCode,
        topic: "Quadratic Equations",
        difficulty: "easy",
        stem: `Find the sum and product of the roots of x² - ${sum}x + ${prod} = 0.`,
        correct: `Sum = ${sum}, Product = ${prod}`,
        distractors: [
          `Sum = -${sum}, Product = ${prod}`,
          `Sum = ${prod}, Product = ${sum}`,
          `Sum = ${sum}, Product = -${prod}`,
        ],
        explanation: `For x² + px + q = 0, sum of roots = -p = ${sum} and product = q = ${prod}.`,
        rng,
      });
    }
    case 1: {
      const a = randInt(rng, 2, 9);
      const b = randInt(rng, -15, 18);
      const c = randInt(rng, -20, 25);
      const x = randInt(rng, 2, 12);
      const val = a * x * x + b * x + c;
      const bTerm = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      const cTerm = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      return buildQuestion({
        courseCode,
        topic: "Polynomial Evaluation",
        difficulty: "easy",
        stem: `Evaluate f(${x}) for the polynomial f(x) = ${a}x² ${bTerm} ${cTerm}.`,
        correct: `${val}`,
        distractors: [`${val + a}`, `${val - x}`, `${val + 2 * a}`],
        explanation: `f(${x}) = ${a}(${x}²) ${bTerm.replace("x", `(${x})`)} ${cTerm} = ${val}.`,
        rng,
      });
    }
    case 2: {
      const a1 = randInt(rng, 3, 40);
      const d = randInt(rng, 2, 15);
      const n = randInt(rng, 6, 30);
      const term = a1 + (n - 1) * d;
      return buildQuestion({
        courseCode,
        topic: "Sequences & Series",
        difficulty: "easy",
        stem: `An arithmetic progression has first term ${a1} and common difference ${d}. Find the ${n}th term.`,
        correct: `${term}`,
        distractors: [`${term + d}`, `${term - d}`, `${a1 + n * d + 1}`],
        explanation: `T_n = a + (n - 1)d = ${a1} + (${n} - 1)(${d}) = ${term}.`,
        rng,
      });
    }
    case 3: {
      const a = randInt(rng, 2, 12);
      const r = randInt(rng, 2, 4);
      const n = randInt(rng, 4, 7);
      const term = a * r ** (n - 1);
      return buildQuestion({
        courseCode,
        topic: "Geometric Progression",
        difficulty: "medium",
        stem: `Find the ${n}th term of a geometric progression with first term ${a} and common ratio ${r}.`,
        correct: `${term}`,
        distractors: [`${term * r}`, `${Math.floor(term / r)}`, `${a + (n - 1) * r}`],
        explanation: `T_n = a · r^(n - 1) = ${a} · ${r}^${n - 1} = ${term}.`,
        rng,
      });
    }
    case 4: {
      const n = randInt(rng, 6, 24);
      const r = randInt(rng, 2, 3);
      const ans = r === 2 ? (n * (n - 1)) / 2 : (n * (n - 1) * (n - 2)) / 6;
      return buildQuestion({
        courseCode,
        topic: "Combinatorics",
        difficulty: "medium",
        stem: `In how many ways can a committee of ${r} students be chosen from ${n} eligible CISSA candidates?`,
        correct: `${ans}`,
        distractors: [`${ans + n}`, `${Math.max(1, ans - r)}`, `${n * r}`],
        explanation: `C(${n}, ${r}) = ${ans}.`,
        rng,
      });
    }
    case 5: {
      const start = randInt(rng, 5, 50);
      const step = randInt(rng, 2, 9);
      const vals = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
      const mean = start + 2 * step;
      return buildQuestion({
        courseCode,
        topic: "Descriptive Statistics",
        difficulty: "easy",
        stem: `Calculate the arithmetic mean of the scores: {${vals.join(", ")}}.`,
        correct: `${mean}`,
        distractors: [`${mean - step}`, `${mean + 1}`, `${mean + step}`],
        explanation: `The sum is ${vals.reduce((s, v) => s + v, 0)} across 5 observations, giving mean ${mean}.`,
        rng,
      });
    }
    case 6: {
      const base = randInt(rng, 10, 80);
      const nums = [
        base + 14,
        base + 2,
        base + 29,
        base + 8,
        base + 19,
        base + 5,
        base + 24,
      ];
      const sorted = [...nums].sort((a, b) => a - b);
      const median = sorted[3];
      return buildQuestion({
        courseCode,
        topic: "Measures of Central Tendency",
        difficulty: "easy",
        stem: `Determine the median of the unsorted sample: {${nums.join(", ")}}.`,
        correct: `${median}`,
        distractors: [`${sorted[2]}`, `${sorted[4]}`, `${nums[3]}`],
        explanation: `Sorting gives {${sorted.join(", ")}}; the middle (4th) value is ${median}.`,
        rng,
      });
    }
    case 7: {
      const c1 = randInt(rng, 2, 14);
      const p1 = randInt(rng, 2, 6);
      const c2 = randInt(rng, 2, 14);
      const k = randInt(rng, 1, 30);
      const dCoeff = c1 * p1;
      const newPow = p1 - 1;
      const term1 = newPow === 1 ? `${dCoeff}x` : `${dCoeff}x^${newPow}`;
      return buildQuestion({
        courseCode,
        topic: "Differential Calculus",
        difficulty: "medium",
        stem: `Find the first derivative dy/dx of y = ${c1}x^${p1} + ${c2}x + ${k}.`,
        correct: `${term1} + ${c2}`,
        distractors: [
          `${c1}x^${newPow} + ${c2}`,
          `${dCoeff}x^${p1} + ${c2}`,
          `${term1} + ${k}`,
        ],
        explanation: `Using the power rule: d/dx(${c1}x^${p1}) = ${term1}, and d/dx(${c2}x + ${k}) = ${c2}.`,
        rng,
      });
    }
    case 8: {
      const c = randInt(rng, 2, 10);
      const p = randInt(rng, 1, 3);
      const b = randInt(rng, 2, 5);
      const num = c * b ** (p + 1);
      const den = p + 1;
      const exact = num % den === 0 ? `${num / den}` : `${num}/${den}`;
      return buildQuestion({
        courseCode,
        topic: "Integral Calculus",
        difficulty: "hard",
        stem: `Evaluate the definite integral ∫₀^${b} ${c}x^${p} dx.`,
        correct: exact,
        distractors: [`${c * b ** p}`, `${num}`, `${c * (p + 1) * b}`],
        explanation: `∫ ${c}x^${p} dx = (${c}/${den})x^${den} evaluated from 0 to ${b} = ${exact}.`,
        rng,
      });
    }
    case 9: {
      const a = randInt(rng, 2, 15);
      const b = randInt(rng, 1, 14);
      const c = randInt(rng, 1, 14);
      const d = randInt(rng, 2, 15);
      const det = a * d - b * c;
      return buildQuestion({
        courseCode,
        topic: "Matrices & Determinants",
        difficulty: "medium",
        stem: `Compute the determinant of the 2×2 matrix [[${a}, ${b}], [${c}, ${d}]].`,
        correct: `${det}`,
        distractors: [`${a * d + b * c}`, `${b * c - a * d}`, `${a * c - b * d}`],
        explanation: `det = (${a})(${d}) - (${b})(${c}) = ${a * d} - ${b * c} = ${det}.`,
        rng,
      });
    }
    case 10: {
      const x1 = randInt(rng, 1, 12);
      const y1 = randInt(rng, 2, 20);
      const dx = randInt(rng, 2, 10);
      const slope = randInt(rng, -5, 8) || 3;
      const x2 = x1 + dx;
      const y2 = y1 + slope * dx;
      return buildQuestion({
        courseCode,
        topic: "Coordinate Geometry",
        difficulty: "easy",
        stem: `Find the gradient (slope) of the straight line passing through (${x1}, ${y1}) and (${x2}, ${y2}).`,
        correct: `${slope}`,
        distractors: [`${slope + 1}`, `${-slope}`, `${dx}`],
        explanation: `m = (${y2} - ${y1}) / (${x2} - ${x1}) = ${y2 - y1} / ${dx} = ${slope}.`,
        rng,
      });
    }
    case 11: {
      const a = randInt(rng, 11, 95);
      const b = randInt(rng, 11, 95);
      const m = randInt(rng, 5, 19);
      const rem = (a * b) % m;
      return buildQuestion({
        courseCode,
        topic: "Modular Arithmetic",
        difficulty: "medium",
        stem: `Evaluate (${a} × ${b}) mod ${m}.`,
        correct: `${rem}`,
        distractors: [`${(rem + 1) % m}`, `${(rem + 2) % m}`, `${(a + b) % m}`],
        explanation: `${a} × ${b} = ${a * b}, and ${a * b} mod ${m} = ${rem}.`,
        rng,
      });
    }
    case 12: {
      const onlyA = randInt(rng, 12, 45);
      const onlyB = randInt(rng, 10, 42);
      const both = randInt(rng, 4, 20);
      const nA = onlyA + both;
      const nB = onlyB + both;
      const union = nA + nB - both;
      return buildQuestion({
        courseCode,
        topic: "Set Theory",
        difficulty: "easy",
        stem: `In a survey of students, |A| = ${nA}, |B| = ${nB}, and |A ∩ B| = ${both}. Find |A ∪ B|.`,
        correct: `${union}`,
        distractors: [`${nA + nB}`, `${union - both}`, `${onlyA + onlyB}`],
        explanation: `|A ∪ B| = |A| + |B| - |A ∩ B| = ${nA} + ${nB} - ${both} = ${union}.`,
        rng,
      });
    }
    default: {
      const red = randInt(rng, 3, 14);
      const blue = randInt(rng, 3, 14);
      const green = randInt(rng, 2, 10);
      const total = red + blue + green;
      return buildQuestion({
        courseCode,
        topic: "Probability",
        difficulty: "easy",
        stem: `A bag contains ${red} red, ${blue} blue, and ${green} green pens. What is the probability of picking a blue pen at random?`,
        correct: `${blue}/${total}`,
        distractors: [`${red}/${total}`, `${green}/${total}`, `${blue}/${total - 1}`],
        explanation: `Total pens = ${total}; P(blue) = ${blue}/${total}.`,
        rng,
      });
    }
  }
}

function generatePhysicsQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 12) {
    case 0: {
      const m = randInt(rng, 2, 45);
      const a = randInt(rng, 2, 24);
      const f = m * a;
      return buildQuestion({
        courseCode,
        topic: "Newtonian Mechanics",
        difficulty: "easy",
        stem: `A body of mass ${m} kg experiences a uniform acceleration of ${a} m/s². Calculate the net force acting on it.`,
        correct: `${f} N`,
        distractors: [`${f + m} N`, `${m + a} N`, `${f * 2} N`],
        explanation: `By Newton's Second Law, F = ma = ${m} × ${a} = ${f} N.`,
        rng,
      });
    }
    case 1: {
      const u = randInt(rng, 2, 30);
      const a = randInt(rng, 2, 12);
      const t = randInt(rng, 2, 15);
      const v = u + a * t;
      return buildQuestion({
        courseCode,
        topic: "Kinematics",
        difficulty: "easy",
        stem: `An object moving initially at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
        correct: `${v} m/s`,
        distractors: [`${v + a} m/s`, `${v - u} m/s`, `${u * t} m/s`],
        explanation: `v = u + at = ${u} + (${a})(${t}) = ${v} m/s.`,
        rng,
      });
    }
    case 2: {
      const u = randInt(rng, 1, 20);
      const a = randInt(rng, 1, 8) * 2;
      const t = randInt(rng, 2, 12);
      const s = u * t + 0.5 * a * t * t;
      return buildQuestion({
        courseCode,
        topic: "Linear Motion",
        difficulty: "medium",
        stem: `A particle starts at ${u} m/s and accelerates at ${a} m/s² for ${t} s. What distance does it cover?`,
        correct: `${s} m`,
        distractors: [`${u * t} m`, `${s + a * t} m`, `${s * 2} m`],
        explanation: `s = ut + ½at² = (${u})(${t}) + ½(${a})(${t}²) = ${s} m.`,
        rng,
      });
    }
    case 3: {
      const m = randInt(rng, 2, 35);
      const v = randInt(rng, 2, 16) * 2;
      const ke = 0.5 * m * v * v;
      return buildQuestion({
        courseCode,
        topic: "Work & Energy",
        difficulty: "medium",
        stem: `Calculate the kinetic energy of a ${m} kg trolley moving at ${v} m/s.`,
        correct: `${ke} J`,
        distractors: [`${m * v} J`, `${ke * 2} J`, `${Math.round(ke / 2)} J`],
        explanation: `KE = ½mv² = ½(${m})(${v}²) = ${ke} J.`,
        rng,
      });
    }
    case 4: {
      const m = randInt(rng, 2, 50);
      const h = randInt(rng, 3, 40);
      const pe = m * 10 * h;
      return buildQuestion({
        courseCode,
        topic: "Potential Energy",
        difficulty: "easy",
        stem: `Taking g = 10 m/s², find the gravitational potential energy of a ${m} kg mass lifted ${h} m above the ground.`,
        correct: `${pe} J`,
        distractors: [`${m * h} J`, `${pe / 2} J`, `${pe + 100} J`],
        explanation: `PE = mgh = ${m} × 10 × ${h} = ${pe} J.`,
        rng,
      });
    }
    case 5: {
      const iVal = randInt(rng, 2, 20);
      const rVal = randInt(rng, 3, 30);
      const vVal = iVal * rVal;
      return buildQuestion({
        courseCode,
        topic: "DC Circuits",
        difficulty: "easy",
        stem: `A steady current of ${iVal} A flows through a ${rVal} Ω resistor. What is the potential difference across the resistor?`,
        correct: `${vVal} V`,
        distractors: [`${iVal + rVal} V`, `${vVal + rVal} V`, `${Math.max(1, vVal - iVal)} V`],
        explanation: `By Ohm's Law, V = IR = ${iVal} × ${rVal} = ${vVal} V.`,
        rng,
      });
    }
    case 6: {
      const iVal = randInt(rng, 2, 15);
      const rVal = randInt(rng, 2, 25);
      const pVal = iVal * iVal * rVal;
      return buildQuestion({
        courseCode,
        topic: "Electrical Power",
        difficulty: "medium",
        stem: `Calculate the thermal power dissipated in a ${rVal} Ω heating coil carrying ${iVal} A of current.`,
        correct: `${pVal} W`,
        distractors: [`${iVal * rVal} W`, `${pVal * 2} W`, `${iVal * rVal * 2} W`],
        explanation: `P = I²R = (${iVal}²)(${rVal}) = ${pVal} W.`,
        rng,
      });
    }
    case 7: {
      const r1 = randInt(rng, 2, 20) * 3;
      const r2 = r1 * 2;
      const parallel = (r1 * r2) / (r1 + r2);
      return buildQuestion({
        courseCode,
        topic: "Resistor Networks",
        difficulty: "medium",
        stem: `Two resistors of ${r1} Ω and ${r2} Ω are connected in parallel. What is their equivalent resistance?`,
        correct: `${parallel} Ω`,
        distractors: [`${r1 + r2} Ω`, `${r1} Ω`, `${parallel * 2} Ω`],
        explanation: `R_eq = (R₁R₂)/(R₁ + R₂) = (${r1}×${r2})/(${r1 + r2}) = ${parallel} Ω.`,
        rng,
      });
    }
    case 8: {
      const freq = randInt(rng, 5, 80) * 10;
      const lam = randInt(rng, 2, 25);
      const speed = freq * lam;
      return buildQuestion({
        courseCode,
        topic: "Waves & Optics",
        difficulty: "easy",
        stem: `A progressive wave has frequency ${freq} Hz and wavelength ${lam} m. Determine its propagation speed.`,
        correct: `${speed} m/s`,
        distractors: [`${freq + lam} m/s`, `${(freq / lam).toFixed(1)} m/s`, `${speed * 2} m/s`],
        explanation: `v = fλ = ${freq} × ${lam} = ${speed} m/s.`,
        rng,
      });
    }
    case 9: {
      const k = randInt(rng, 20, 250) * 2;
      const x = randInt(rng, 2, 15);
      const f = k * x;
      return buildQuestion({
        courseCode,
        topic: "Elasticity & Hooke's Law",
        difficulty: "easy",
        stem: `A spring with force constant ${k} N/m is stretched by ${x} m within its elastic limit. What restoring force acts on it?`,
        correct: `${f} N`,
        distractors: [`${Math.round(k / x)} N`, `${0.5 * k * x * x} N`, `${f + k} N`],
        explanation: `By Hooke's Law, F = kx = ${k} × ${x} = ${f} N.`,
        rng,
      });
    }
    case 10: {
      const m = randInt(rng, 2, 40);
      const c = 4200;
      const dt = randInt(rng, 5, 45);
      const q = m * c * dt;
      return buildQuestion({
        courseCode,
        topic: "Thermal Physics",
        difficulty: "medium",
        stem: `How much heat energy raises the temperature of ${m} kg of water (c = 4200 J/kg·K) by ${dt} K?`,
        correct: `${q.toLocaleString()} J`,
        distractors: [
          `${(m * dt).toLocaleString()} J`,
          `${(q / 2).toLocaleString()} J`,
          `${(q + c).toLocaleString()} J`,
        ],
        explanation: `Q = mcΔT = ${m} × 4200 × ${dt} = ${q.toLocaleString()} J.`,
        rng,
      });
    }
    default: {
      const p1 = randInt(rng, 2, 12) * 10;
      const v1 = randInt(rng, 2, 15) * 2;
      const v2 = v1 * 2;
      const p2 = (p1 * v1) / v2;
      return buildQuestion({
        courseCode,
        topic: "Gas Laws",
        difficulty: "medium",
        stem: `At constant temperature, a gas occupies ${v1} L at ${p1} kPa. What is its pressure when expanded to ${v2} L?`,
        correct: `${p2} kPa`,
        distractors: [`${p1 * 2} kPa`, `${p1} kPa`, `${p2 + 10} kPa`],
        explanation: `By Boyle's Law, P₂ = P₁V₁ / V₂ = (${p1} × ${v1}) / ${v2} = ${p2} kPa.`,
        rng,
      });
    }
  }
}

function generateComputingQuestion(
  courseCode: string,
  courseTitle: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 14) {
    case 0: {
      const val = randInt(rng, 20, 4090);
      const bin = val.toString(2);
      return buildQuestion({
        courseCode,
        topic: "Binary Representation",
        difficulty: "easy",
        stem: `Convert the decimal integer ${val} to unsigned binary.`,
        correct: bin,
        distractors: [(val + 1).toString(2), (val - 2).toString(2), (val + 4).toString(2)],
        explanation: `${val}₁₀ in base 2 equals ${bin}₂.`,
        rng,
      });
    }
    case 1: {
      const val = randInt(rng, 25, 2045);
      const bin = val.toString(2);
      return buildQuestion({
        courseCode,
        topic: "Number Systems",
        difficulty: "easy",
        stem: `What is the decimal value of the unsigned binary number ${bin}₂?`,
        correct: `${val}`,
        distractors: [`${val - 2}`, `${val + 2}`, `${val + 4}`],
        explanation: `${bin}₂ = ${val}₁₀.`,
        rng,
      });
    }
    case 2: {
      const val = randInt(rng, 32, 4095);
      const hex = val.toString(16).toUpperCase();
      return buildQuestion({
        courseCode,
        topic: "Hexadecimal Conversion",
        difficulty: "medium",
        stem: `Convert the hexadecimal value 0x${hex} to decimal.`,
        correct: `${val}`,
        distractors: [`${val + 16}`, `${val - 4}`, `${val + 8}`],
        explanation: `0x${hex} equals ${val} in base 10.`,
        rng,
      });
    }
    case 3: {
      const val = randInt(rng, 32, 4095);
      const hex = val.toString(16).toUpperCase();
      return buildQuestion({
        courseCode,
        topic: "Hexadecimal Conversion",
        difficulty: "medium",
        stem: `Express the decimal number ${val} in hexadecimal notation.`,
        correct: `0x${hex}`,
        distractors: [
          `0x${(val + 1).toString(16).toUpperCase()}`,
          `0x${(val - 2).toString(16).toUpperCase()}`,
          `0x${(val + 16).toString(16).toUpperCase()}`,
        ],
        explanation: `${val}₁₀ = 0x${hex}.`,
        rng,
      });
    }
    case 4: {
      const val = randInt(rng, 18, 511);
      const oct = val.toString(8);
      return buildQuestion({
        courseCode,
        topic: "Octal Systems",
        difficulty: "medium",
        stem: `What is the decimal equivalent of the octal number ${oct}₈?`,
        correct: `${val}`,
        distractors: [`${val + 8}`, `${val - 3}`, `${val + 4}`],
        explanation: `${oct}₈ converts to ${val}₁₀.`,
        rng,
      });
    }
    case 5: {
      const a = randInt(rng, 12, 240);
      const b = randInt(rng, 12, 240);
      const opPick = randInt(rng, 0, 2);
      const opSym = opPick === 0 ? "&" : opPick === 1 ? "|" : "^";
      const opName = opPick === 0 ? "AND" : opPick === 1 ? "OR" : "XOR";
      const res = opPick === 0 ? a & b : opPick === 1 ? a | b : a ^ b;
      return buildQuestion({
        courseCode,
        topic: "Bitwise Operations",
        difficulty: "medium",
        stem: `Evaluate the bitwise ${opName} expression: ${a} ${opSym} ${b}.`,
        correct: `${res}`,
        distractors: [`${res + 1}`, `${a ^ b ^ 3}`, `${Math.max(0, res - 2)}`],
        explanation: `In binary, ${a.toString(2)} ${opSym} ${b.toString(2)} = ${res.toString(2)}₂ (${res}).`,
        rng,
      });
    }
    case 6: {
      const base = randInt(rng, 3, 60);
      const shift = randInt(rng, 1, 5);
      const ans = base << shift;
      return buildQuestion({
        courseCode,
        topic: "Bit Shifting",
        difficulty: "easy",
        stem: `What is the unsigned integer result of the left-shift operation ${base} << ${shift}?`,
        correct: `${ans}`,
        distractors: [`${base * shift}`, `${ans + base}`, `${base >> shift}`],
        explanation: `Left-shifting by ${shift} multiplies by 2^${shift}: ${base} × ${2 ** shift} = ${ans}.`,
        rng,
      });
    }
    case 7: {
      const bits = randInt(rng, 10, 22);
      const locations = 2 ** bits;
      const kb = locations / 1024;
      const label = kb >= 1024 ? `${kb / 1024} M` : `${kb} K`;
      return buildQuestion({
        courseCode,
        topic: "Memory Architecture",
        difficulty: "medium",
        stem: `How many distinct byte-addressable locations can a ${bits}-bit address bus reference?`,
        correct: `${locations.toLocaleString()} (${label})`,
        distractors: [
          `${(locations / 2).toLocaleString()}`,
          `${(locations * 2).toLocaleString()}`,
          `${(bits * 1024).toLocaleString()}`,
        ],
        explanation: `A ${bits}-bit address bus addresses 2^${bits} = ${locations.toLocaleString()} locations.`,
        rng,
      });
    }
    case 8: {
      const n = randInt(rng, 10, 500) * 100;
      const cmp = Math.ceil(Math.log2(n));
      return buildQuestion({
        courseCode,
        topic: "Algorithms & Complexity",
        difficulty: "medium",
        stem: `At most how many comparisons are needed for binary search on a sorted array of ${n.toLocaleString()} items?`,
        correct: `${cmp}`,
        distractors: [`${Math.floor(n / 2)}`, `${cmp * 3}`, `${n}`],
        explanation: `Binary search takes at most ⌈log₂(${n.toLocaleString()})⌉ = ${cmp} comparisons.`,
        rng,
      });
    }
    case 9: {
      const mb = randInt(rng, 5, 120) * 10;
      const mbps = [8, 10, 20, 40, 50, 80, 100][randInt(rng, 0, 6)];
      const secs = (mb * 8) / mbps;
      return buildQuestion({
        courseCode,
        topic: "Data Transmission",
        difficulty: "medium",
        stem: `Ignoring protocol overhead, how long does it take to transfer a ${mb} MB file over a ${mbps} Mbps link?`,
        correct: `${secs} s`,
        distractors: [`${mb / mbps} s`, `${secs * 2} s`, `${secs / 2} s`],
        explanation: `${mb} MB = ${mb * 8} Mb; time = ${mb * 8} / ${mbps} = ${secs} s.`,
        rng,
      });
    }
    case 10: {
      const prefix = randInt(rng, 20, 29);
      const netOctet = randInt(rng, 1, 250);
      const hosts = 2 ** (32 - prefix) - 2;
      return buildQuestion({
        courseCode,
        topic: "IP Subnetting",
        difficulty: "hard",
        stem: `How many usable host IPv4 addresses are available in the subnet 192.168.${netOctet}.0/${prefix}?`,
        correct: `${hosts.toLocaleString()}`,
        distractors: [
          `${(hosts + 2).toLocaleString()}`,
          `${Math.max(1, hosts / 2 - 1).toLocaleString()}`,
          `${((hosts + 2) * 2 - 2).toLocaleString()}`,
        ],
        explanation: `With /${prefix}, there are 32 - ${prefix} = ${32 - prefix} host bits → 2^${32 - prefix} - 2 = ${hosts.toLocaleString()} usable hosts.`,
        rng,
      });
    }
    case 11: {
      const a = randInt(rng, 0, 1);
      const b = randInt(rng, 0, 1);
      const c = randInt(rng, 0, 1);
      const mode = randInt(rng, 0, 3);
      const expr =
        mode === 0
          ? `(${a} AND ${b}) OR (NOT ${c})`
          : mode === 1
            ? `NOT (${a} OR ${b}) AND ${c}`
            : mode === 2
              ? `(${a} XOR ${b}) AND ${c}`
              : `(${a} NAND ${b}) OR ${c}`;
      const val =
        mode === 0
          ? (a & b) | (c ^ 1)
          : mode === 1
            ? ((a | b) ^ 1) & c
            : mode === 2
              ? (a ^ b) & c
              : ((a & b) ^ 1) | c;
      return buildQuestion({
        courseCode,
        topic: "Boolean Logic",
        difficulty: "easy",
        stem: `Evaluate the Boolean logic expression: ${expr} (where 1 = TRUE, 0 = FALSE).`,
        correct: `${val}`,
        distractors: [`${val ^ 1}`, "Undefined", "2"],
        explanation: `Evaluating step by step yields ${val}.`,
        rng,
      });
    }
    case 12: {
      const baseAddr = randInt(rng, 100, 900) * 10;
      const elemSize = [2, 4, 8][randInt(rng, 0, 2)];
      const idx = randInt(rng, 3, 45);
      const addr = baseAddr + idx * elemSize;
      return buildQuestion({
        courseCode,
        topic: "Arrays & Memory Layout",
        difficulty: "medium",
        stem: `A 0-indexed array of ${elemSize}-byte integers starts at memory address ${baseAddr}. What is the address of element arr[${idx}]?`,
        correct: `${addr}`,
        distractors: [`${baseAddr + idx}`, `${addr + elemSize}`, `${addr - elemSize}`],
        explanation: `Address = base + index × elementSize = ${baseAddr} + ${idx} × ${elemSize} = ${addr}.`,
        rng,
      });
    }
    default: {
      const bits = randInt(rng, 4, 12);
      const maxUnsigned = 2 ** bits - 1;
      const minSigned = -(2 ** (bits - 1));
      const askSigned = randInt(rng, 0, 1) === 1;
      return askSigned
        ? buildQuestion({
            courseCode,
            topic: "Signed Integers",
            difficulty: "medium",
            stem: `What is the minimum (most negative) integer representable in ${bits}-bit two's complement?`,
            correct: `${minSigned}`,
            distractors: [`${minSigned + 1}`, `${-maxUnsigned}`, `${minSigned * 2}`],
            explanation: `In ${bits}-bit two's complement, the minimum value is -2^(${bits}-1) = ${minSigned}.`,
            rng,
          })
        : buildQuestion({
            courseCode,
            topic: "Unsigned Integers",
            difficulty: "easy",
            stem: `In ${courseCode} (${courseTitle}), what is the largest unsigned integer representable in ${bits} bits?`,
            correct: `${maxUnsigned}`,
            distractors: [`${maxUnsigned + 1}`, `${maxUnsigned - 1}`, `${2 ** (bits - 1) - 1}`],
            explanation: `With ${bits} bits, unsigned values range from 0 to 2^${bits} - 1 = ${maxUnsigned}.`,
            rng,
          });
    }
  }
}

function generateBiologyQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 8) {
    case 0: {
      const producer = randInt(rng, 15, 250) * 1000;
      const steps = randInt(rng, 2, 3);
      const levelName = steps === 2 ? "secondary consumers" : "tertiary consumers";
      const energy = producer / 10 ** steps;
      return buildQuestion({
        courseCode,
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
            courseCode,
            topic: "Cell Division",
            difficulty: "easy",
            stem: `An organism has a diploid chromosome number of 2n = ${diploid}. How many chromosomes are present in each gamete after meiosis?`,
            correct: `${n}`,
            distractors: [`${diploid}`, `${diploid * 2}`, `${Math.max(1, n - 2)}`],
            explanation: `Meiosis halves the diploid count (${diploid}) to haploid n = ${n}.`,
            rng,
          })
        : buildQuestion({
            courseCode,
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
        courseCode,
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
        courseCode,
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
        courseCode,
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
        courseCode,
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
      const ratio = `6:${side}`;
      const simplified = 6 / side;
      return buildQuestion({
        courseCode,
        topic: "Cell Structure",
        difficulty: "hard",
        stem: `A cuboidal cell has side length ${side} µm. What is its surface-area-to-volume ratio (SA/V)?`,
        correct: Number.isInteger(simplified) ? `${simplified}:1` : `${simplified.toFixed(2)}:1`,
        distractors: [`${side}:1`, `${(6 * side).toFixed(1)}:1`, `${(1 / side).toFixed(2)}:1`],
        explanation: `SA = 6L², V = L³, so SA/V = 6/L = ${ratio}.`,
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
        courseCode,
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

function generateLisQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 6) {
    case 0: {
      const tp = randInt(rng, 6, 45) * 2;
      const fp = tp;
      const precision = 50;
      const tp2 = randInt(rng, 10, 60);
      const fp2 = tp2 * 3;
      const pickHalf = randInt(rng, 0, 1) === 0;
      const usedTp = pickHalf ? tp : tp2;
      const usedFp = pickHalf ? fp : fp2;
      const ans = pickHalf ? precision : 25;
      return buildQuestion({
        courseCode,
        topic: "Information Retrieval",
        difficulty: "medium",
        stem: `A catalogue search returns ${usedTp + usedFp} documents, of which ${usedTp} are relevant. What is the Precision?`,
        correct: `${ans}%`,
        distractors: [`${ans + 15}%`, `${100 - ans}%`, `${usedTp}%`],
        explanation: `Precision = Relevant Retrieved / Total Retrieved = ${usedTp} / ${usedTp + usedFp} = ${ans}%.`,
        rng,
      });
    }
    case 1: {
      const tp = randInt(rng, 5, 40) * 3;
      const fn = tp / 3;
      const totalRel = tp + fn;
      return buildQuestion({
        courseCode,
        topic: "Information Retrieval",
        difficulty: "medium",
        stem: `Out of ${totalRel} relevant records in a library database, a query retrieves ${tp} of them. Calculate Recall.`,
        correct: "75%",
        distractors: ["25%", "60%", "80%"],
        explanation: `Recall = ${tp} / ${totalRel} = 75%.`,
        rng,
      });
    }
    case 2: {
      const classes: [number, string][] = [
        [0, "Computer Science, Information & General Works"],
        [100, "Philosophy & Psychology"],
        [200, "Religion"],
        [300, "Social Sciences"],
        [400, "Language"],
        [500, "Pure Science"],
        [600, "Technology & Applied Sciences"],
        [700, "Arts & Recreation"],
        [800, "Literature"],
        [900, "History & Geography"],
      ];
      const pick = classes[randInt(rng, 0, classes.length - 1)];
      const sub = randInt(rng, 1, 98);
      const dec = randInt(rng, 10, 99);
      const callNo = `${String(pick[0] + sub).padStart(3, "0")}.${dec}`;
      const others = classes.filter((c) => c[0] !== pick[0]);
      const d1 = others[randInt(rng, 0, 2)][1];
      const d2 = others[randInt(rng, 3, 5)][1];
      const d3 = others[randInt(rng, 6, 8)][1];
      return buildQuestion({
        courseCode,
        topic: "Dewey Decimal Classification",
        difficulty: "easy",
        stem: `Under the Dewey Decimal Classification (DDC), which main class does call number ${callNo} belong to?`,
        correct: pick[1],
        distractors: [d1, d2, d3],
        explanation: `DDC ${Math.floor(pick[0] / 100)}00s (${callNo}) corresponds to ${pick[1]}.`,
        rng,
      });
    }
    case 3: {
      const base = randInt(rng, 100, 890);
      const c1 = `${base}.${randInt(rng, 10, 29)}`;
      const c2 = `${base}.${randInt(rng, 30, 59)}`;
      const c3 = `${base}.${randInt(rng, 60, 79)}`;
      const c4 = `${base}.${randInt(rng, 80, 99)}`;
      return buildQuestion({
        courseCode,
        topic: "Shelving & Filing",
        difficulty: "easy",
        stem: `Which of these DDC call numbers should be shelved FIRST from left to right?`,
        correct: c1,
        distractors: [c2, c3, c4],
        explanation: `Decimal class numbers sort numerically left-to-right: ${c1} < ${c2} < ${c3} < ${c4}.`,
        rng,
      });
    }
    case 4: {
      const marcTags: [string, string][] = [
        ["100", "Main Entry — Personal Name (Primary Author)"],
        ["245", "Title Statement"],
        ["260", "Publication, Distribution, etc. (Imprint)"],
        ["300", "Physical Description"],
        ["500", "General Note"],
        ["650", "Subject Added Entry — Topical Term"],
        ["020", "International Standard Book Number (ISBN)"],
        ["022", "International Standard Serial Number (ISSN)"],
      ];
      const pick = marcTags[randInt(rng, 0, marcTags.length - 1)];
      const others = marcTags.filter((m) => m[0] !== pick[0]);
      return buildQuestion({
        courseCode,
        topic: "MARC 21 Cataloguing",
        difficulty: "medium",
        stem: `In a MARC 21 bibliographic record (variant #${randInt(rng, 10, 999)}), what does field tag ${pick[0]} store?`,
        correct: pick[1],
        distractors: [others[0][1], others[1][1], others[2][1]],
        explanation: `MARC 21 tag ${pick[0]} encodes ${pick[1]}.`,
        rng,
      });
    }
    default: {
      const items = randInt(rng, 20, 180) * 100;
      const loans = items * randInt(rng, 2, 6);
      const turnover = loans / items;
      return buildQuestion({
        courseCode,
        topic: "Library Metrics",
        difficulty: "easy",
        stem: `An academic library collection holds ${items.toLocaleString()} volumes and recorded ${loans.toLocaleString()} annual loans. What is its collection turnover rate?`,
        correct: `${turnover}`,
        distractors: [`${turnover + 1}`, `${Math.max(1, turnover - 1)}`, `${turnover * 2}`],
        explanation: `Turnover rate = Total Loans / Total Volumes = ${loans.toLocaleString()} / ${items.toLocaleString()} = ${turnover}.`,
        rng,
      });
    }
  }
}

function generateEntQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  switch (template % 6) {
    case 0: {
      const margin = randInt(rng, 5, 45) * 100;
      const units = randInt(rng, 15, 250);
      const fixedCost = margin * units;
      const varCost = randInt(rng, 5, 40) * 100;
      const price = varCost + margin;
      return buildQuestion({
        courseCode,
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
        courseCode,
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
        courseCode,
        topic: "Working Capital",
        difficulty: "easy",
        stem: `A venture reports current assets of ₦${assets.toLocaleString()} and current liabilities of ₦${liab.toLocaleString()}. Calculate its net working capital.`,
        correct: `₦${wc.toLocaleString()}`,
        distractors: [
          `₦${(assets + liab).toLocaleString()}`,
          `₦${(wc - 50000).toLocaleString()}`,
          `₦${(liab).toLocaleString()}`,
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
        courseCode,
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
        courseCode,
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
        courseCode,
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

function generateGstQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): SeedQuestion {
  if (courseCode === "GST 212") {
    const mode = template % 4;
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
      const formulaIdx = randInt(rng, 0, 7);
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
      const f = formulas[formulaIdx];
      const val = f.evalFn(a, b, c);
      return buildQuestion({
        courseCode,
        topic: "Propositional Logic",
        difficulty: "medium",
        stem: `Given ${v1}=${a ? "T" : "F"}, ${v2}=${b ? "T" : "F"}, and ${v3}=${c ? "T" : "F"}, what is the truth value of ${f.expr}?`,
        correct: val ? "TRUE" : "FALSE",
        distractors: [val ? "FALSE" : "TRUE", "Self-contradictory", "Undecidable"],
        explanation: `Substituting ${v1}=${a ? "T" : "F"}, ${v2}=${b ? "T" : "F"}, ${v3}=${c ? "T" : "F"} into ${f.expr} evaluates to ${val ? "TRUE" : "FALSE"}.`,
        rng,
      });
    }
    if (mode === 1) {
      const pairs: [string, string][] = [
        ["a student studies consistently", "they improve exam recall"],
        ["an argument is sound", "it is both valid and has true premises"],
        ["a system is deadlocked", "processes wait indefinitely"],
        ["a premise is contradictory", "it cannot be true under any assignment"],
        ["a polygon is a square", "it has four equal sides"],
        ["a theorem is proven", "its negation yields a contradiction"],
        ["an integer is divisible by 6", "it is divisible by 2 and 3"],
        ["a matrix is invertible", "its determinant is non-zero"],
        ["a proposition is a tautology", "it is true in every row of its truth table"],
        ["an inference is deductive", "the premises guarantee the conclusion"],
      ];
      const form = randInt(rng, 0, 2);
      const pick = pairs[randInt(rng, 0, pairs.length - 1)];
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
        courseCode,
        topic: "Conditional Forms",
        difficulty: "medium",
        stem: `Identify the ${formLabel} of the conditional: "If ${pick[0]}, then ${pick[1]}."`,
        correct: ans,
        distractors,
        explanation: `For P → Q, the ${formLabel} is "${ans}".`,
        rng,
      });
    }
    if (mode === 2) {
      const categories: [string, string, string][] = [
        ["computing students", "analytical thinkers", "problem solvers"],
        ["software engineers", "system designers", "technical writers"],
        ["logicians", "critical reasoners", "researchers"],
        ["mathematicians", "deductive thinkers", "theorists"],
        ["all CISSA executives", "undergraduates", "campus leaders"],
        ["all data structures", "abstractions", "computational tools"],
        ["all valid arguments", "structured inferences", "persuasive texts"],
      ];
      const [s, m, p] = categories[randInt(rng, 0, categories.length - 1)];
      const nAll = randInt(rng, 20, 120);
      const nSub = randInt(rng, 5, nAll - 2);
      return buildQuestion({
        courseCode,
        topic: "Categorical Syllogisms",
        difficulty: "easy",
        stem: `If all ${s} are ${m}, and ${nSub} out of ${nAll} ${s} are also ${p}, which statement MUST be true?`,
        correct: `At least ${nSub} ${m} are ${p}.`,
        distractors: [
          `All ${m} are ${s}.`,
          `No ${p} are ${m}.`,
          `Only ${nSub} ${s} are ${m}.`,
        ],
        explanation: `Since every member of the ${nSub} ${s} is in ${m} and also in ${p}, at least ${nSub} ${m} belong to ${p}.`,
        rng,
      });
    }
    const fallacies: [string, string, string][] = [
      ["attacking a speaker's personal background rather than their claim", "Ad Hominem", "Straw Man"],
      ["distorting an opponent's viewpoint into an absurd caricature before refuting it", "Straw Man", "Red Herring"],
      ["concluding X caused Y purely because X preceded Y in time", "Post Hoc Ergo Propter Hoc", "Circular Reasoning"],
      ["assuming the very conclusion being argued inside one of the premises", "Circular Reasoning (Begging the Question)", "False Dilemma"],
      ["presenting only two extreme choices when several middle options exist", "False Dilemma", "Appeal to Authority"],
      ["claiming a proposition is true solely because a large crowd endorses it", "Bandwagon (Ad Populum)", "Equivocation"],
      ["shifting a key word's meaning midway through a deductive argument", "Equivocation", "Slippery Slope"],
      ["asserting an unlikely chain reaction of disasters without supporting evidence", "Slippery Slope", "Tu Quoque"],
      ["introducing an irrelevant side issue to divert attention from the main point", "Red Herring", "Ad Ignorantiam"],
      ["claiming a hypothesis is true simply because nobody has disproved it yet", "Appeal to Ignorance (Ad Ignorantiam)", "Hasty Generalization"],
    ];
    const contexts = [
      "In a campus debate",
      "In a newspaper editorial",
      "During a logic tutorial",
      "In a policy forum",
      "In a seminar paper",
      "During a panel Q&A",
      "In a public lecture",
      "In a critique exercise",
    ];
    const f = fallacies[randInt(rng, 0, fallacies.length - 1)];
    const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
    return buildQuestion({
      courseCode,
      topic: "Informal Fallacies",
      difficulty: "easy",
      stem: `${ctx}, ${f[0]} commits which logical fallacy?`,
      correct: f[1],
      distractors: [f[2], "Modus Ponens", "Deductive Validity"],
      explanation: `${f[1]} is characterized by ${f[0]}.`,
      rng,
    });
  }

  if (courseCode === "GST 112") {
    const mode = template % 3;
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
      ["Borno", "North East"],
      ["Adamawa", "North East"],
      ["Bauchi", "North East"],
      ["Gombe", "North East"],
      ["Taraba", "North East"],
    ];
    const zones = ["North Central", "North East", "North West", "South East", "South South", "South West"];

    if (mode === 0) {
      const [state, zone] = statesByZone[randInt(rng, 0, statesByZone.length - 1)];
      const others = zones.filter((z) => z !== zone);
      const qPh = [
        `Under Nigeria's six-zone geopolitical structure, which zone includes ${state} State?`,
        `To which Nigerian geopolitical zone does ${state} State belong?`,
        `Identify the geopolitical zone of ${state} State in Nigeria.`,
      ][randInt(rng, 0, 2)];
      return buildQuestion({
        courseCode,
        topic: "Nigerian Geopolitics",
        difficulty: "easy",
        stem: qPh,
        correct: zone,
        distractors: [others[0], others[1], others[2]],
        explanation: `${state} State is located in Nigeria's ${zone} geopolitical zone.`,
        rng,
      });
    }

    if (mode === 1) {
      const milestones: [string, number][] = [
        ["the amalgamation of Northern and Southern Nigeria", 1914],
        ["the Clifford Constitution", 1922],
        ["the Richards Constitution", 1946],
        ["the Macpherson Constitution", 1951],
        ["the Lyttleton Constitution", 1954],
        ["Nigeria's political independence", 1960],
        ["Nigeria becoming a Federal Republic", 1963],
        ["the creation of 12 states in Nigeria", 1967],
        ["the NYSC scheme establishment", 1973],
        ["the return to civilian rule (Second Republic)", 1979],
        ["the relocation of the federal capital to Abuja", 1991],
        ["the start of the Fourth Republic", 1999],
      ];
      const i1 = randInt(rng, 0, milestones.length - 2);
      const i2 = randInt(rng, i1 + 1, milestones.length - 1);
      const [e1, y1] = milestones[i1];
      const [e2, y2] = milestones[i2];
      const diff = y2 - y1;
      return buildQuestion({
        courseCode,
        topic: "Constitutional History",
        difficulty: "medium",
        stem: `How many years elapsed between ${e1} (${y1}) and ${e2} (${y2})?`,
        correct: `${diff} years`,
        distractors: [`${diff + 4} years`, `${Math.max(1, diff - 3)} years`, `${diff + 10} years`],
        explanation: `${y2} - ${y1} = ${diff} years.`,
        rng,
      });
    }

    const heritageFacts: [string, string, [string, string, string], string][] = [
      ["Which ancient Nigerian civilization is celebrated for its iron-smelting and terracotta art?", "Nok Culture", ["Benin Kingdom", "Bornu Empire", "Aro Confederacy"], "The Nok civilization (c. 500 BCE–200 CE) produced famous terracottas and early ironwork."],
      ["Which Nigerian confluence city marks the meeting point of the Niger and Benue rivers?", "Lokoja", ["Minna", "Makurdi", "Onitsha"], "Lokoja lies at the confluence of the Niger and Benue rivers."],
      ["In pre-colonial Oyo administration, which council of chiefs acted as a check on the Alaafin?", "Oyomesi", ["Ogboni", "Ekpe", "Emirate Council"], "The Oyomesi were the seven kingmakers and legislative council of the Oyo Empire."],
      ["Which Nigerian bronze-casting tradition is famous for lost-wax royal plaques and heads?", "Benin", ["Kano", "Nupe", "Tiv"], "The Benin Kingdom is renowned for lost-wax brass and bronze plaques."],
      ["Which 18th/19th-century West African trading confederacy operated an influential oracle in southeastern Nigeria?", "Aro Confederacy", ["Kanem-Bornu", "Hausa Bakwai", "Igala Kingdom"], "The Aro Confederacy utilized the Ibini Ukpabi oracle and wide trade networks."],
      ["Which Nigerian festival is a UNESCO-recognized fishing celebration held in Kebbi State?", "Argungu Fishing Festival", ["Osun-Osogbo", "Durbar", "Eyo Festival"], "The Argungu International Fishing Festival takes place annually in Kebbi State."],
      ["Who served as Nigeria's first ceremonial President in 1963?", "Nnamdi Azikiwe", ["Abubakar Tafawa Balewa", "Obafemi Awolowo", "Ahmadu Bello"], "Dr. Nnamdi Azikiwe became Nigeria's first President when it became a Republic in 1963."],
      ["Who was Nigeria's Prime Minister at independence in 1960?", "Sir Abubakar Tafawa Balewa", ["Nnamdi Azikiwe", "Herbert Macaulay", "Michael Okpara"], "Sir Abubakar Tafawa Balewa served as Prime Minister from 1957 to 1966."],
    ];
    const pick = heritageFacts[randInt(rng, 0, heritageFacts.length - 1)];
    const askTag = randInt(rng, 1, 999);
    return buildQuestion({
      courseCode,
      topic: "Nigerian Peoples & Culture",
      difficulty: "easy",
      stem: `${pick[0]} (Ref #${askTag})`,
      correct: pick[1],
      distractors: pick[2],
      explanation: pick[3],
      rng,
    });
  }

  // GST 111: English Grammar, Concord, Vocabulary, Prepositions, Voice & Reported Speech
  const mode = template % 6;
  if (mode === 0) {
    const nouns: [string, string][] = [
      ["lecturer", "students"],
      ["dean", "delegates"],
      ["captain", "players"],
      ["editor", "reporters"],
      ["chairperson", "committee members"],
      ["mentor", "freshmen"],
      ["coordinator", "volunteers"],
      ["director", "analysts"],
      ["speaker", "senators"],
      ["instructor", "candidates"],
      ["supervisor", "interns"],
      ["librarian", "researchers"],
      ["coach", "athletes"],
      ["registrar", "clerks"],
      ["moderator", "panelists"],
      ["principal", "tutors"],
      ["provost", "scholars"],
      ["secretary", "executives"],
      ["curator", "archivists"],
      ["counselor", "advisees"],
    ];
    const verbs: [string, string][] = [
      ["was", "were"],
      ["has", "have"],
      ["is", "are"],
      ["attends", "attend"],
      ["reviews", "review"],
      ["submits", "submit"],
      ["prepares", "prepare"],
      ["endorses", "endorse"],
    ];
    const endings = [
      "the morning seminar",
      "the faculty briefing",
      "the practical review",
      "the main auditorium session",
      "the assessment schedule",
      "the research orientation",
      "the committee minutes",
      "the final timetable",
      "the lab guidelines",
      "the annual symposium",
    ];
    const [sing, plur] = nouns[randInt(rng, 0, nouns.length - 1)];
    const [vSing, vPlur] = verbs[randInt(rng, 0, verbs.length - 1)];
    const adj = endings[randInt(rng, 0, endings.length - 1)];
    return buildQuestion({
      courseCode,
      topic: "Grammar & Concord",
      difficulty: "easy",
      stem: `Select the correct verb concord: "Neither the ${sing} nor the ${plur} ____ ${adj}."`,
      correct: vPlur,
      distractors: [vSing, `${vSing} been`, "being"],
      explanation: `With "neither...nor", the verb agrees with the nearer subject ("the ${plur}" → "${vPlur}").`,
      rng,
    });
  }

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
      ["obsolete", "out of date", "cutting-edge", "indispensable", "durable"],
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
      "in a research abstract",
      "in lecture notes",
      "in a technical report",
      "in a seminar critique",
      "in an editorial passage",
      "in a literature review",
      "in a thesis proposal",
      "in a policy brief",
    ][randInt(rng, 0, 9)];
    const askOpposite = randInt(rng, 0, 1) === 1;
    if (askOpposite) {
      return buildQuestion({
        courseCode,
        topic: "Antonyms",
        difficulty: "medium",
        stem: `Used ${ctx}, which option is MOST NEARLY OPPOSITE in meaning to "${word}"?`,
        correct: ant1,
        distractors: [syn, "well-defined", "noteworthy"],
        explanation: `"${word}" means "${syn}", so its antonym among the choices is "${ant1}".`,
        rng,
      });
    }
    return buildQuestion({
      courseCode,
      topic: "Synonyms & Semantics",
      difficulty: "easy",
      stem: `Used ${ctx}, which option is CLOSEST in meaning to "${word}"?`,
      correct: syn,
      distractors: [ant1, ant2, ant3],
      explanation: `"${word}" means "${syn}".`,
      rng,
    });
  }

  if (mode === 2) {
    const idioms: [string, string, [string, string, string]][] = [
      ["congratulated the finalists ____ their success", "on", ["for", "about", "over"]],
      ["complied ____ the examination guidelines", "with", ["to", "for", "by"]],
      ["abstained ____ making premature claims", "from", ["of", "against", "off"]],
      ["insisted ____ verifying every reference", "on", ["at", "for", "about"]],
      ["differs significantly ____ the earlier draft", "from", ["with", "than", "against"]],
      ["aims ____ improving student comprehension", "at", ["for", "to", "on"]],
      ["consists ____ four distinct sections", "of", ["with", "in", "by"]],
      ["attributed the delay ____ power outages", "to", ["for", "with", "on"]],
      ["proficient ____ technical documentation", "in", ["at", "on", "with"]],
      ["eligible ____ the faculty scholarship", "for", ["to", "of", "with"]],
      ["acquainted ____ the library cataloguing rules", "with", ["to", "of", "about"]],
      ["refrained ____ interrupting the keynote speaker", "from", ["off", "at", "against"]],
      ["relied ____ verified empirical evidence", "on", ["at", "to", "with"]],
      ["adhered strictly ____ the citation standard", "to", ["with", "on", "for"]],
    ];
    const subjects = [
      "The committee",
      "The research team",
      "Our department",
      "The faculty board",
      "Each candidate",
      "The editorial desk",
      "The seminar leader",
      "The project group",
      "Every participant",
      "The review panel",
      "The academic adviser",
      "The student union",
    ];
    const timeframes = ["this semester", "during the workshop", "at the colloquium", "in the recent review"];
    const [phrase, prep, wrong] = idioms[randInt(rng, 0, idioms.length - 1)];
    const subj = subjects[randInt(rng, 0, subjects.length - 1)];
    const tf = timeframes[randInt(rng, 0, timeframes.length - 1)];
    return buildQuestion({
      courseCode,
      topic: "Prepositions & Usage",
      difficulty: "easy",
      stem: `Complete the sentence with the appropriate preposition: "${subj} ${phrase} ${tf}."`,
      correct: prep,
      distractors: wrong,
      explanation: `Standard English usage pairs this expression with "${prep}".`,
      rng,
    });
  }

  if (mode === 3) {
    const subjects = [
      ["The software team", "the new module"],
      ["The researchers", "the experimental data"],
      ["The faculty board", "the exam timetable"],
      ["The students", "the laboratory manual"],
      ["The committee", "the annual report"],
      ["The librarian", "the reference archive"],
      ["The engineers", "the fiber backbone"],
      ["The coordinator", "the orientation schedule"],
      ["The senate", "the academic calendar"],
      ["The analysts", "the survey responses"],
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
      courseCode,
      topic: "Active & Passive Voice",
      difficulty: "medium",
      stem: `Convert to passive voice: "${actSubj} ${vPast} ${obj}."`,
      correct: `${capObj} ${passiveOk} ${actSubj.toLowerCase()}.`,
      distractors: [
        `${capObj} ${pWrong1} ${actSubj.toLowerCase()}.`,
        `${capObj} ${pWrong2} ${actSubj.toLowerCase()}.`,
        `${actSubj} ${passiveOk} ${obj}.`,
      ],
      explanation: `Simple past active becomes "${capObj} ${passiveOk} ${actSubj.toLowerCase()}."`,
      rng,
    });
  }

  if (mode === 4) {
    const speakers = ["The lecturer", "The dean", "The coordinator", "Amina", "Tobi", "The tutor", "The chair", "The supervisor"];
    const clauses: [string, string, string, string][] = [
      ["we are submitting the draft today", "they were submitting the draft that day", "we are submitting the draft that day", "they submitted the draft today"],
      ["the lab will open tomorrow", "the lab would open the next day", "the lab will open the next day", "the lab opened tomorrow"],
      ["I have completed the analysis", "they had completed the analysis", "I had completed the analysis", "they have completed the analysis"],
      ["the results are ready now", "the results were ready then", "the results are ready then", "the results had ready now"],
      ["you must cite every source here", "they had to cite every source there", "you must cite every source there", "they cite every source here"],
    ];
    const spk = speakers[randInt(rng, 0, speakers.length - 1)];
    const [direct, repOk, repW1, repW2] = clauses[randInt(rng, 0, clauses.length - 1)];
    return buildQuestion({
      courseCode,
      topic: "Reported Speech",
      difficulty: "medium",
      stem: `Convert to indirect speech: ${spk} said, "${direct}."`,
      correct: `${spk} said that ${repOk}.`,
      distractors: [
        `${spk} said that ${repW1}.`,
        `${spk} said that ${repW2}.`,
        `${spk} asks that ${repOk}.`,
      ],
      explanation: `Backshifting tense and time/place deixis produces "${spk} said that ${repOk}."`,
      rng,
    });
  }

  const stressWords: [string, string, [string, string, string]][] = [
    ["com-mu-ni-CA-tion", "4th syllable (CA)", ["1st syllable (com)", "2nd syllable (mu)", "3rd syllable (ni)"]],
    ["in-for-MA-tion", "3rd syllable (MA)", ["1st syllable (in)", "2nd syllable (for)", "4th syllable (tion)"]],
    ["e-du-CA-tion", "3rd syllable (CA)", ["1st syllable (e)", "2nd syllable (du)", "4th syllable (tion)"]],
    ["de-VEL-op-ment", "2nd syllable (VEL)", ["1st syllable (de)", "3rd syllable (op)", "4th syllable (ment)"]],
    ["u-ni-VER-si-ty", "3rd syllable (VER)", ["1st syllable (u)", "2nd syllable (ni)", "4th syllable (si)"]],
    ["tech-NOL-o-gy", "2nd syllable (NOL)", ["1st syllable (tech)", "3rd syllable (o)", "4th syllable (gy)"]],
    ["ac-a-DEM-ic", "3rd syllable (DEM)", ["1st syllable (ac)", "2nd syllable (a)", "4th syllable (ic)"]],
    ["e-co-NOM-ic", "3rd syllable (NOM)", ["1st syllable (e)", "2nd syllable (co)", "4th syllable (ic)"]],
    ["pho-TOG-ra-phy", "2nd syllable (TOG)", ["1st syllable (pho)", "3rd syllable (ra)", "4th syllable (phy)"]],
    ["dem-o-CRAT-ic", "3rd syllable (CRAT)", ["1st syllable (dem)", "2nd syllable (o)", "4th syllable (ic)"]],
  ];
  const [word, stressAns, stressWrong] = stressWords[randInt(rng, 0, stressWords.length - 1)];
  const promptStyle = [
    "Which syllable carries the primary stress in",
    "Identify the stressed syllable for the word",
    "In standard pronunciation, primary stress falls on which syllable of",
  ][randInt(rng, 0, 2)];
  return buildQuestion({
    courseCode,
    topic: "Oral English & Stress",
    difficulty: "medium",
    stem: `${promptStyle} "${word.toLowerCase()}"?`,
    correct: stressAns,
    distractors: stressWrong,
    explanation: `The primary stress pattern is ${word} (${stressAns}).`,
    rng,
  });
}

function generateQuestionForCourse(
  courseCode: string,
  courseTitle: string,
  index: number,
  rng: () => number,
): SeedQuestion {
  if (courseCode.startsWith("MTH") || courseCode.startsWith("STA")) {
    return generateMathOrStatsQuestion(courseCode, index, rng);
  }
  if (courseCode.startsWith("PHY")) {
    return generatePhysicsQuestion(courseCode, index, rng);
  }
  if (
    courseCode.startsWith("COS") ||
    courseCode.startsWith("CSC") ||
    courseCode.startsWith("IFT") ||
    courseCode.startsWith("SEN") ||
    courseCode.startsWith("TCS")
  ) {
    return generateComputingQuestion(courseCode, courseTitle, index, rng);
  }
  if (courseCode.startsWith("BIO")) {
    return generateBiologyQuestion(courseCode, index, rng);
  }
  if (courseCode.startsWith("LIS")) {
    return generateLisQuestion(courseCode, index, rng);
  }
  if (courseCode.startsWith("ENT")) {
    return generateEntQuestion(courseCode, index, rng);
  }
  return generateGstQuestion(courseCode, index, rng);
}

function parseScaleArg(argv: string[]): number {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--scale") {
      return Math.max(0, Number(argv[i + 1]) || 0);
    }
  }
  return 0;
}

function deduplicateAndResequence(db: DatabaseSync) {
  // 1. Collect all question IDs referenced by existing user attempts
  const attemptRows = db
    .prepare("SELECT id, question_ids_json, answers_json, flagged_json FROM attempts")
    .all() as { id: string; question_ids_json: string; answers_json: string; flagged_json: string }[];

  const referencedIds = new Set<number>();
  for (const a of attemptRows) {
    for (const id of JSON.parse(a.question_ids_json) as number[]) {
      referencedIds.add(id);
    }
  }

  // 2. Remove non-referenced synthetic "(Set #...)" questions and duplicate stems
  const allQuestions = db
    .prepare("SELECT id, course_code, stem FROM questions ORDER BY id ASC")
    .all() as { id: number; course_code: string; stem: string }[];

  const canonicalByKey = new Map<string, number>();
  const remapId = new Map<number, number>();
  const toDelete: number[] = [];

  // First pass: register referenced IDs as canonical whenever possible
  for (const q of allQuestions) {
    if (!referencedIds.has(q.id)) continue;
    const key = `${q.course_code}|||${q.stem.trim()}`;
    const existing = canonicalByKey.get(key);
    if (existing === undefined) {
      canonicalByKey.set(key, q.id);
    } else {
      remapId.set(q.id, existing);
      toDelete.push(q.id);
    }
  }

  // Second pass: non-referenced rows
  for (const q of allQuestions) {
    if (referencedIds.has(q.id)) continue;
    const trimmed = q.stem.trim();
    if (/\(Set #\d+\)$/.test(trimmed)) {
      toDelete.push(q.id);
      continue;
    }
    const key = `${q.course_code}|||${trimmed}`;
    if (canonicalByKey.has(key)) {
      toDelete.push(q.id);
    } else {
      canonicalByKey.set(key, q.id);
    }
  }

  db.exec("BEGIN");
  try {
    // Remap any attempt references if two referenced rows shared a stem
    if (remapId.size > 0) {
      const updateAttempt = db.prepare(
        "UPDATE attempts SET question_ids_json = ?, answers_json = ?, flagged_json = ? WHERE id = ?",
      );
      for (const a of attemptRows) {
        const oldIds = JSON.parse(a.question_ids_json) as number[];
        const newIds = oldIds.map((id) => remapId.get(id) ?? id);
        const oldAnswers = JSON.parse(a.answers_json) as Record<string, number>;
        const newAnswers: Record<string, number> = {};
        for (const [k, v] of Object.entries(oldAnswers)) {
          const mapped = remapId.get(Number(k)) ?? Number(k);
          newAnswers[String(mapped)] = v;
        }
        const oldFlagged = JSON.parse(a.flagged_json) as number[];
        const newFlagged = oldFlagged.map((id) => remapId.get(id) ?? id);
        updateAttempt.run(
          JSON.stringify(newIds),
          JSON.stringify(newAnswers),
          JSON.stringify(newFlagged),
          a.id,
        );
      }
    }

    // Delete duplicate / synthetic rows in chunks
    if (toDelete.length > 0) {
      const delStmt = db.prepare("DELETE FROM questions WHERE id = ?");
      for (const id of toDelete) {
        delStmt.run(id);
      }
    }

    // Re-sequence seq_num contiguously (1..N) per course using a temporary negative offset to avoid UNIQUE collisions
    db.exec("UPDATE questions SET seq_num = -id");
    const surviving = db
      .prepare("SELECT id, course_code FROM questions ORDER BY course_code ASC, id ASC")
      .all() as { id: number; course_code: string }[];

    const seqUpdate = db.prepare("UPDATE questions SET seq_num = ? WHERE id = ?");
    const countByCourse = new Map<string, number>();
    for (const row of surviving) {
      const next = (countByCourse.get(row.course_code) ?? 0) + 1;
      countByCourse.set(row.course_code, next);
      seqUpdate.run(next, row.id);
    }

    const updateCourseCount = db.prepare("UPDATE courses SET question_count = ? WHERE code = ?");
    for (const c of COURSE_CATALOG) {
      updateCourseCount.run(countByCourse.get(c.code) ?? 0, c.code);
    }

    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_course_stem
        ON questions(course_code, stem);
    `);

    db.exec("COMMIT");
    if (toDelete.length > 0) {
      console.log(`Deduplicated database: removed ${toDelete.length.toLocaleString()} duplicate/repetitive rows.`);
    }
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function main() {
  const scaleTarget = parseScaleArg(process.argv.slice(2));
  mkdirSync(path.dirname(DB_PATH), { recursive: true });

  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA cache_size = -64000;

    CREATE TABLE IF NOT EXISTS courses (
      code TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      departments_json TEXT NOT NULL,
      level TEXT NOT NULL,
      semester TEXT NOT NULL,
      question_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS students (
      matric_no TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      department TEXT NOT NULL,
      level TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_code TEXT NOT NULL,
      seq_num INTEGER NOT NULL,
      topic TEXT NOT NULL DEFAULT 'General',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      stem TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000),
      UNIQUE(course_code, seq_num),
      FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_questions_course_seq
      ON questions(course_code, seq_num);

    CREATE INDEX IF NOT EXISTS idx_questions_course_topic_diff
      ON questions(course_code, topic, difficulty);

    CREATE TABLE IF NOT EXISTS attempts (
      id TEXT PRIMARY KEY,
      course_code TEXT NOT NULL,
      mode TEXT NOT NULL,
      student_name TEXT NOT NULL,
      matric_no TEXT NOT NULL,
      department TEXT NOT NULL,
      level TEXT NOT NULL,
      question_ids_json TEXT NOT NULL,
      answers_json TEXT NOT NULL DEFAULT '{}',
      flagged_json TEXT NOT NULL DEFAULT '[]',
      question_count INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      started_at INTEGER NOT NULL,
      expires_at INTEGER,
      submitted_at INTEGER,
      elapsed_seconds INTEGER,
      correct_count INTEGER,
      score_percent REAL,
      FOREIGN KEY (course_code) REFERENCES courses(code) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_attempts_student
      ON attempts(matric_no, started_at DESC);

    CREATE INDEX IF NOT EXISTS idx_attempts_course
      ON attempts(course_code, submitted_at);
  `);

  const upsertCourse = db.prepare(`
    INSERT INTO courses (code, slug, title, departments_json, level, semester, question_count)
    VALUES (?, ?, ?, ?, ?, ?, 0)
    ON CONFLICT(code) DO UPDATE SET
      slug = excluded.slug,
      title = excluded.title,
      departments_json = excluded.departments_json,
      level = excluded.level,
      semester = excluded.semester
  `);

  db.exec("BEGIN");
  for (const c of COURSE_CATALOG) {
    upsertCourse.run(c.code, c.slug, c.title, JSON.stringify(c.departments), c.level, c.semester);
  }
  db.exec(`
    DELETE FROM attempts WHERE question_ids_json = '[]';
    INSERT OR IGNORE INTO students (matric_no, student_name, department, level, created_at, updated_at)
    SELECT
      UPPER(TRIM(matric_no)),
      MAX(student_name),
      MAX(department),
      MAX(level),
      MIN(started_at),
      MAX(COALESCE(submitted_at, started_at))
    FROM attempts
    GROUP BY UPPER(TRIM(matric_no));
  `);
  db.exec("COMMIT");

  // Deduplicate any existing question rows and enforce UNIQUE(course_code, stem)
  deduplicateAndResequence(db);

  const MIN_PER_COURSE = 600;
  const flagship = new Set(["COS 101", "COS 102", "CSC 202", "MTH 101", "STA 111", "PHY 101", "IFT 212", "GST 111"]);

  const getCount = db.prepare("SELECT question_count FROM courses WHERE code = ?");
  const updateCount = db.prepare("UPDATE courses SET question_count = ? WHERE code = ?");
  const insertQuestion = db.prepare(`
    INSERT OR IGNORE INTO questions (course_code, seq_num, topic, difficulty, stem, options_json, correct_index, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const startMs = Date.now();
  let totalInserted = 0;

  // Preload existing stems per course so generated candidates never collide
  const existingStemsByCourse = new Map<string, Set<string>>();
  for (const row of db.prepare("SELECT course_code, stem FROM questions").all() as {
    course_code: string;
    stem: string;
  }[]) {
    let set = existingStemsByCourse.get(row.course_code);
    if (!set) {
      set = new Set<string>();
      existingStemsByCourse.set(row.course_code, set);
    }
    set.add(row.stem);
  }

  db.exec("BEGIN");
  try {
    // Insert curated questions first if not already present
    for (const q of CURATED_QUESTIONS) {
      let set = existingStemsByCourse.get(q.courseCode);
      if (!set) {
        set = new Set<string>();
        existingStemsByCourse.set(q.courseCode, set);
      }
      if (set.has(q.stem)) continue;
      const current = (getCount.get(q.courseCode) as { question_count: number }).question_count;
      const res = insertQuestion.run(
        q.courseCode,
        current + 1,
        q.topic,
        q.difficulty,
        q.stem,
        JSON.stringify(q.options),
        q.correctIndex,
        q.explanation,
      );
      if (Number(res.changes) > 0) {
        set.add(q.stem);
        updateCount.run(current + 1, q.courseCode);
        totalInserted += 1;
      }
    }

    for (const c of COURSE_CATALOG) {
      const current = (getCount.get(c.code) as { question_count: number }).question_count;
      const desired =
        scaleTarget > 0
          ? flagship.has(c.code)
            ? Math.max(MIN_PER_COURSE, scaleTarget)
            : Math.max(MIN_PER_COURSE, Math.min(scaleTarget, 1200))
          : flagship.has(c.code)
            ? 1500
            : 600;

      const needed = Math.max(0, desired - current);
      if (needed === 0) continue;

      let seq = current;
      let set = existingStemsByCourse.get(c.code);
      if (!set) {
        set = new Set<string>();
        existingStemsByCourse.set(c.code, set);
      }

      const rng = makeRng(`${c.code}:${current}`);
      let produced = 0;
      let attemptIdx = 0;
      const maxTries = needed * 25;

      while (produced < needed && attemptIdx < maxTries) {
        const candidate = generateQuestionForCourse(c.code, c.title, attemptIdx, rng);
        attemptIdx += 1;
        if (set.has(candidate.stem)) continue;

        const res = insertQuestion.run(
          c.code,
          seq + 1,
          candidate.topic,
          candidate.difficulty,
          candidate.stem,
          JSON.stringify(candidate.options),
          candidate.correctIndex,
          candidate.explanation,
        );
        if (Number(res.changes) > 0) {
          set.add(candidate.stem);
          seq += 1;
          produced += 1;
          totalInserted += 1;
        }
      }
      updateCount.run(seq, c.code);
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log(`Inserted ${totalInserted.toLocaleString()} unique questions in ${elapsed}s.`);
}

main();
