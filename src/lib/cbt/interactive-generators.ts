import { randInt } from "@/lib/cbt/syllabus-generators";
import type {
  Difficulty,
  QuestionKind,
  QuestionRubric,
  RubricConceptGroup,
} from "@/lib/cbt/types";

export interface UniversalGeneratedPayload {
  kind: QuestionKind;
  topic: string;
  difficulty: Difficulty;
  stem: string;
  options: string[];
  correctIndex: number;
  items?: string[];
  correctOrder?: number[];
  placeholder?: string;
  hint?: string;
  acceptedAnswers?: string[];
  modelAnswer?: string;
  explanation: string;
  rubric?: QuestionRubric;
}

function buildFillGap(params: {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  acceptedAnswers: string[];
  explanation: string;
  hint?: string;
  numericAnswer?: NonNullable<QuestionRubric["numericAnswer"]>;
}): UniversalGeneratedPayload {
  return {
    kind: "fill_gap",
    topic: params.topic,
    difficulty: params.difficulty,
    stem: params.stem.trim(),
    options: [],
    correctIndex: -1,
    acceptedAnswers: params.acceptedAnswers,
    modelAnswer: params.acceptedAnswers[0],
    placeholder: "Type the missing term or value...",
    hint: params.hint ?? "Minor spelling variations and extra spaces are tolerated.",
    explanation: params.explanation,
    rubric: {
      type: "fill_gap",
      acceptedAnswers: params.acceptedAnswers,
      numericAnswer: params.numericAnswer,
    },
  };
}

function buildApplication(params: {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  acceptedAnswers: string[];
  numericAnswer?: NonNullable<QuestionRubric["numericAnswer"]>;
  modelAnswer: string;
  explanation: string;
  placeholder?: string;
  hint?: string;
}): UniversalGeneratedPayload {
  return {
    kind: "application",
    topic: params.topic,
    difficulty: params.difficulty,
    stem: params.stem.trim(),
    options: [],
    correctIndex: -1,
    acceptedAnswers: params.acceptedAnswers,
    modelAnswer: params.modelAnswer,
    placeholder: params.placeholder ?? "Enter your computed answer...",
    hint: params.hint ?? "Accepts integer, decimal, simple expression (e.g. 3/4), or value with units.",
    explanation: params.explanation,
    rubric: {
      type: "application",
      acceptedAnswers: params.acceptedAnswers,
      numericAnswer: params.numericAnswer,
    },
  };
}

function buildTheory(params: {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  modelAnswer: string;
  conceptGroups?: RubricConceptGroup[];
  examplePool?: RubricConceptGroup[];
  minExamples?: number;
  minConceptsForFull?: number;
  hint?: string;
}): UniversalGeneratedPayload {
  return {
    kind: "theory",
    topic: params.topic,
    difficulty: params.difficulty,
    stem: params.stem.trim(),
    options: [],
    correctIndex: -1,
    modelAnswer: params.modelAnswer,
    placeholder: "Write your clear explanation or list items separated by commas / new lines...",
    hint:
      params.hint ??
      "Semantic grading overlooks spelling slips and varied sentence phrasing — cover the core points cleanly.",
    explanation: params.modelAnswer,
    rubric: {
      type: "theory",
      conceptGroups: params.conceptGroups,
      examplePool: params.examplePool,
      minExamples: params.minExamples,
      minConceptsForFull: params.minConceptsForFull,
    },
  };
}

function buildOrdering(params: {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  orderedSteps: string[];
  explanation: string;
  rng: () => number;
}): UniversalGeneratedPayload {
  const n = params.orderedSteps.length;
  const perm = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(params.rng() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  if (n >= 2 && perm.every((v, idx) => v === idx)) {
    [perm[0], perm[1]] = [perm[1], perm[0]];
  }
  const displayedItems = perm.map((origIdx) => params.orderedSteps[origIdx]);
  const correctOrder = Array.from({ length: n }, (_, stepIdx) => perm.indexOf(stepIdx));
  const resolvedStem = params.stem.replace("{ITEMS}", displayedItems.join(", "));

  return {
    kind: "ordering",
    topic: params.topic,
    difficulty: params.difficulty,
    stem: resolvedStem.trim(),
    options: [],
    correctIndex: -1,
    items: displayedItems,
    correctOrder,
    modelAnswer: params.orderedSteps.map((s, i) => `${i + 1}. ${s}`).join(" → "),
    hint: "Use the Up/Down buttons or drag cards from Step 1 (top) to the final step (bottom).",
    explanation: params.explanation,
    rubric: {
      type: "ordering",
      correctOrder,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*  CURATED COURSE-SCOPED FILL-IN-THE-GAP SEEDS                               */
/* -------------------------------------------------------------------------- */

interface FillGapSeed {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  accepted: string[];
  exp: string;
  courses: string[];
}

const CURATED_FILL_GAPS: FillGapSeed[] = [
  {
    topic: "CPU & ISA Architecture",
    difficulty: "easy",
    stem: "The ______ register holds the memory address of the next instruction to be fetched.",
    accepted: ["Program Counter", "PC", "Instruction Pointer", "IP"],
    exp: "The Program Counter (PC / Instruction Pointer) tracks the next instruction address.",
    courses: ["COS 101", "IFT 212"],
  },
  {
    topic: "Operating Systems",
    difficulty: "medium",
    stem: "In CPU resource allocation, a ______ occurs when processes wait indefinitely in a circular dependency for held resources.",
    accepted: ["deadlock", "dead lock"],
    exp: "Deadlock requires mutual exclusion, hold-and-wait, no preemption, and circular wait.",
    courses: ["CSC 102"],
  },
  {
    topic: "CPU Scheduling",
    difficulty: "easy",
    stem: "Transitioning a running process back to Ready when its time slice expires is called ______.",
    accepted: ["preemption", "time-slicing", "quantum expiry"],
    exp: "Round-Robin preempts the running process back to Ready after one time quantum.",
    courses: ["CSC 102"],
  },
  {
    topic: "Hardware Installation & Boot",
    difficulty: "easy",
    stem: "During PC boot, the firmware routine checking RAM, keyboard, and drives before loading the OS is ______.",
    accepted: ["POST", "Power-On Self-Test", "Power On Self Test"],
    exp: "POST (Power-On Self-Test) verifies hardware integrity immediately at power-up.",
    courses: ["CSC 202"],
  },
  {
    topic: "Hardware Installation & Safety",
    difficulty: "medium",
    stem: "Technicians ground themselves using an ______ wrist strap to prevent static damage to motherboard chips.",
    accepted: ["ESD", "anti-static", "antistatic", "electrostatic discharge"],
    exp: "An ESD (anti-static) wrist strap safely discharges electrostatic buildup.",
    courses: ["CSC 202"],
  },
  {
    topic: "Java OOP",
    difficulty: "easy",
    stem: "In Java, the ______ keyword lets a subclass inherit fields and methods from a superclass.",
    accepted: ["extends"],
    exp: "Java declares inheritance via `class Child extends Parent`.",
    courses: ["COS 202"],
  },
  {
    topic: "Linear Data Structures",
    difficulty: "medium",
    stem: "A linear data structure strictly enforcing Last-In, First-Out (LIFO) ordering is a ______.",
    accepted: ["stack"],
    exp: "Stacks push and pop from the top end (LIFO), unlike FIFO queues.",
    courses: ["COS 102", "COS 202"],
  },
  {
    topic: "C++ Structured Programming",
    difficulty: "easy",
    stem: "In C++ I/O streams, standard console output is written using the ______ object paired with `<<`.",
    accepted: ["cout", "std::cout"],
    exp: "`cout` (defined in `<iostream>`) sends formatted output to stdout.",
    courses: ["COS 201", "CSC 208"],
  },
  {
    topic: "Pass-by-Reference",
    difficulty: "medium",
    stem: "In C++, prefixing a parameter type with ______ (e.g., `int& n`) passes the caller variable by reference.",
    accepted: ["&", "ampersand"],
    exp: "The `&` declarator creates a reference alias to the original argument.",
    courses: ["CSC 208", "COS 201"],
  },
  {
    topic: "Semantic HTML5",
    difficulty: "easy",
    stem: "In HTML5, the ______ semantic element encloses a self-contained news post or independent composition.",
    accepted: ["article", "<article>"],
    exp: "The `<article>` tag marks independent, self-contained semantic content.",
    courses: ["IFT 203", "CSC 206"],
  },
  {
    topic: "CSS Box Model",
    difficulty: "medium",
    stem: "In the CSS Box Model, inner space between an element's content and its border is called ______.",
    accepted: ["padding"],
    exp: "Padding sits inside the border; margin sits outside the border.",
    courses: ["IFT 203", "CSC 206"],
  },
  {
    topic: "VB Variables & Data Types",
    difficulty: "easy",
    stem: "In Visual Basic, local variables are declared inside a procedure using the ______ keyword.",
    accepted: ["Dim", "dim"],
    exp: "`Dim varName As DataType` declares local variables in Visual Basic.",
    courses: ["IFT 102"],
  },
  {
    topic: "Laws of Boolean Algebra",
    difficulty: "medium",
    stem: "According to De Morgan's theorem, NOT (P AND Q) is logically equivalent to (NOT P) ______ (NOT Q).",
    accepted: ["OR", "+"],
    exp: "De Morgan's Law states ¬(P · Q) = ¬P + ¬Q.",
    courses: ["CSC 203"],
  },
  {
    topic: "Enterprise Routing & OSI",
    difficulty: "medium",
    stem: "In OSI networking, logical IP addressing and routing across subnets happen at Layer 3, the ______ layer.",
    accepted: ["Network", "network layer"],
    exp: "Layer 3 (Network Layer) handles IP addressing and packet routing.",
    courses: ["TCS 102", "TCS 201", "TCS 205"],
  },
  {
    topic: "Line Coding",
    difficulty: "medium",
    stem: "The self-clocking line code transmitting a mid-bit voltage transition for every bit in classic Ethernet is ______ encoding.",
    accepted: ["Manchester", "differential Manchester"],
    exp: "Manchester encoding guarantees a transition in the middle of each bit interval.",
    courses: ["TCS 203"],
  },
  {
    topic: "Software Testing",
    difficulty: "medium",
    stem: "Testing individual functions or classes in isolation from other modules is called ______ testing.",
    accepted: ["unit", "unit testing"],
    exp: "Unit testing verifies the smallest testable components independently.",
    courses: ["SEN 201"],
  },
  {
    topic: "Poisson Distribution",
    difficulty: "medium",
    stem: "For any X ~ Poisson(λ), both the mean E[X] and the ______ equal λ.",
    accepted: ["variance", "Var(X)"],
    exp: "In a Poisson(λ) distribution, Mean = Variance = λ.",
    courses: ["STA 112"],
  },
  {
    topic: "Measures of Dispersion",
    difficulty: "easy",
    stem: "The positive square root of sample variance is called the ______.",
    accepted: ["standard deviation", "SD"],
    exp: "Standard deviation s = √(Variance) expresses dispersion in original data units.",
    courses: ["STA 111"],
  },
  {
    topic: "Electric Circuits",
    difficulty: "easy",
    stem: "The SI unit of electrical resistance (1 volt per ampere) is the ______.",
    accepted: ["ohm", "ohms"],
    exp: "Resistance R = V / I is measured in Ohms (Ω).",
    courses: ["PHY 102"],
  },
  {
    topic: "Optics & Lenses",
    difficulty: "easy",
    stem: "Optical lens power measured as the reciprocal of focal length in metres uses the unit ______.",
    accepted: ["dioptre", "diopter", "dioptres", "D"],
    exp: "Optical power P = 1 / f(m) is expressed in Dioptres (D).",
    courses: ["PHY 108"],
  },
  {
    topic: "Elasticity",
    difficulty: "easy",
    stem: "According to ______ Law, elastic extension is directly proportional to stretching force up to the proportional limit.",
    accepted: ["Hooke's", "Hooke", "Hookes"],
    exp: "Hooke's Law states F = kx within the elastic proportional limit.",
    courses: ["PHY 101", "PHY 107"],
  },
  {
    topic: "Cell Biology & Organelles",
    difficulty: "easy",
    stem: "The double-membrane eukaryotic organelle where oxidative ATP synthesis occurs is the ______.",
    accepted: ["mitochondrion", "mitochondria"],
    exp: "Mitochondria host the Krebs cycle and oxidative phosphorylation.",
    courses: ["BIO 101"],
  },
  {
    topic: "Knowledge Management",
    difficulty: "medium",
    stem: "In Nonaka and Takeuchi's SECI model, Externalization converts personal ______ knowledge into codified manuals.",
    accepted: ["tacit"],
    exp: "Externalization articulates unwritten tacit know-how into explicit documents.",
    courses: ["LIS 201"],
  },
  {
    topic: "Bibliographical Sources",
    difficulty: "medium",
    stem: "A systematic organized list of books, articles, and documents consulted or available on a subject is a ______.",
    accepted: ["bibliography", "bibliographies"],
    exp: "Per LIS 213, a bibliography systematically identifies and lists information sources.",
    courses: ["LIS 213"],
  },
  {
    topic: "Break-Even Analysis",
    difficulty: "easy",
    stem: "The sales volume where Total Revenue equals Total Cost so net profit is zero is the ______ point.",
    accepted: ["break-even", "breakeven", "break even"],
    exp: "At break-even, total contribution covers all fixed costs.",
    courses: ["ENT 211"],
  },
  {
    topic: "Nature & Definition of Group Communication",
    difficulty: "easy",
    stem: "According to Tubbs (1995), group communication involves interactions among ______ or more individuals who share a common purpose and influence one another.",
    accepted: ["three", "3"],
    exp: "Group communication requires at least three individuals interacting around a shared goal.",
    courses: ["MCM 201"],
  },
  {
    topic: "Theoretical Paradigms & Models",
    difficulty: "medium",
    stem: "Ernest Bormann's Symbolic Convergence Theory (SCT) explains how sharing '______ themes' and narratives fosters a sense of 'we' and group cohesion.",
    accepted: ["fantasy"],
    exp: "Symbolic Convergence Theory centers on shared fantasy themes that generate shared group consciousness.",
    courses: ["MCM 201"],
  },
  {
    topic: "Theoretical Paradigms & Models",
    difficulty: "medium",
    stem: "In Poole's Multiple Sequence Model, moments when groups shift direction across task, relational, and topical tracks are called ______.",
    accepted: ["breakpoints", "breakpoint"],
    exp: "Poole identifies breakpoints as transition points where group communication tracks shift direction.",
    courses: ["MCM 201"],
  },
  {
    topic: "Theoretical Paradigms & Models",
    difficulty: "medium",
    stem: "______ Theory, based on Anthony Giddens, proposes that group communication both creates and is constrained by social structure (norms and rules).",
    accepted: ["Structuration", "structuration theory"],
    exp: "Giddens' Structuration Theory shows how members draw on and recreate social rules through interaction.",
    courses: ["MCM 201"],
  },
  {
    topic: "Group Formation & Development Models",
    difficulty: "easy",
    stem: "In Bruce Tuckman's five-stage framework, a group reaches full functionality and cohesion during the ______ stage.",
    accepted: ["Performing", "performing stage"],
    exp: "While groups form in Forming, they become fully functional and cohesive at the Performing stage.",
    courses: ["MCM 201"],
  },
  {
    topic: "Group Formation & Development Models",
    difficulty: "medium",
    stem: "Connie Gersick's Punctuated Equilibrium Model proposes that temporary task groups undergo sudden reassessment and acceleration at the ______ of their timeline.",
    accepted: ["midpoint", "halfway point", "middle"],
    exp: "Gersick's model highlights a critical Midpoint Transition halfway through a project timeline.",
    courses: ["MCM 201"],
  },
  {
    topic: "Group Formation & Development Models",
    difficulty: "medium",
    stem: "In Susan Wheelan's Integrated Model of Group Development (IMGD), only Stage 4—titled 'Productivity and ______'—achieves true high performance.",
    accepted: ["Work"],
    exp: "Wheelan's Stage 4 is Productivity and Work.",
    courses: ["MCM 201"],
  },
  {
    topic: "Decision Making & Decision Rules",
    difficulty: "medium",
    stem: "In group decision-making, excessive pressure for unanimity that suppresses critical evaluation and dissenting ideas creates the risk of ______.",
    accepted: ["groupthink", "group think"],
    exp: "Both Janis (1982) and UIL-MCM 201 notes warn that excessive unity pressure in consensus can cause groupthink.",
    courses: ["MCM 201"],
  },
  {
    topic: "Leadership, Power & Influence",
    difficulty: "medium",
    stem: "______ group theory explains how certain voices become marginalized in groups due to language, power, or cultural norms.",
    accepted: ["Muted", "muted group"],
    exp: "Muted group theory examines how power and norms silence non-dominant voices.",
    courses: ["MCM 201"],
  },
  {
    topic: "Group Roles & Member Types",
    difficulty: "easy",
    stem: "In Benne and Sheats' (1948) classification, roles that sustain positive group climate and resolve tension—such as the Socializer/Harmonizer—are called ______ roles.",
    accepted: ["maintenance", "relationship-oriented", "relationship oriented"],
    exp: "Benne & Sheats divide roles into task-oriented, maintenance (relationship-oriented), and self-oriented.",
    courses: ["MCM 201"],
  },
  {
    topic: "Elements & Structure of Group Communication",
    difficulty: "easy",
    stem: "A group communication structure in which one person acts as the central hub of all information flow is called ______.",
    accepted: ["centralization", "centralized", "centralised"],
    exp: "Centralization routes communication through one hub, unlike decentralized open networks.",
    courses: ["MCM 201"],
  },
  {
    topic: "Types of Groups",
    difficulty: "easy",
    stem: "Small, long-term groups built on close personal relationships and strong emotional ties—such as family or close friends—are ______ groups.",
    accepted: ["primary", "primary groups"],
    exp: "Primary groups fulfill social and emotional needs through close personal ties (Tubbs & Moss, 2008).",
    courses: ["MCM 201"],
  },
];

/* -------------------------------------------------------------------------- */
/*  STRICTLY COURSE-SCOPED PARAMETRIC FILL-GAPS                               */
/* -------------------------------------------------------------------------- */

function generateParametricFillGap(
  courseCode: string,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  const matchingCourseSeeds = CURATED_FILL_GAPS.filter((s) =>
    s.courses.includes(courseCode),
  );
  if (matchingCourseSeeds.length > 0 && index < matchingCourseSeeds.length * 2 && index % 2 === 0) {
    const s = matchingCourseSeeds[Math.floor(index / 2) % matchingCourseSeeds.length];
    return buildFillGap({
      topic: s.topic,
      difficulty: s.difficulty,
      stem: s.stem,
      acceptedAnswers: s.accepted,
      explanation: s.exp,
    });
  }

  switch (courseCode) {
    case "MTH 101": {
      const m = index % 3;
      if (m === 0) {
        const a1 = randInt(rng, 2, 35);
        const d = randInt(rng, 2, 16);
        const k = randInt(rng, 5, 22);
        const ans = a1 + (k - 1) * d;
        return buildFillGap({
          topic: "Sequences & Series",
          difficulty: "easy",
          stem: `In an AP starting at ${a1} with common difference ${d}, term #${k} equals ______.`,
          acceptedAnswers: [`${ans}`],
          numericAnswer: { value: ans, tolerance: 0.01 },
          explanation: `T_${k} = ${a1} + (${k}-1)×${d} = ${ans}.`,
        });
      }
      if (m === 1) {
        const r1 = randInt(rng, 2, 30);
        const r2 = randInt(rng, 2, 30);
        return buildFillGap({
          topic: "Quadratic Equations",
          difficulty: "easy",
          stem: `The product of the roots of x² - ${r1 + r2}x + ______ = 0 is ${r1 * r2}.`,
          acceptedAnswers: [`${r1 * r2}`],
          numericAnswer: { value: r1 * r2, tolerance: 0.01 },
          explanation: `In x² - (r₁+r₂)x + r₁r₂ = 0, the constant term is ${r1 * r2}.`,
        });
      }
      const x = randInt(rng, 3, 25);
      const y = randInt(rng, 4, 25);
      const modSq = x * x + y * y;
      return buildFillGap({
        topic: "Complex Numbers",
        difficulty: "medium",
        stem: `For complex number z = ${x} + ${y}i, the squared modulus |z|² equals ______.`,
        acceptedAnswers: [`${modSq}`],
        numericAnswer: { value: modSq, tolerance: 0.01 },
        explanation: `|z|² = ${x}² + ${y}² = ${modSq}.`,
      });
    }

    case "MTH 102": {
      const m = index % 2;
      if (m === 0) {
        const a = randInt(rng, 2, 22);
        const n = randInt(rng, 2, 9);
        const ans = `${a * n}x^${n - 1}`;
        const alt = n - 1 === 1 ? `${a * n}x` : ans;
        return buildFillGap({
          topic: "Differential Calculus",
          difficulty: "easy",
          stem: `Complete the derivative rule: d/dx(${a}x^${n}) = ______.`,
          acceptedAnswers: [alt, ans],
          explanation: `By power rule, d/dx(${a}x^${n}) = ${alt}.`,
        });
      }
      const c = randInt(rng, 2, 18);
      const x = randInt(rng, 2, 12);
      const val = c * x * x;
      return buildFillGap({
        topic: "Integral Calculus",
        difficulty: "medium",
        stem: `Evaluate ∫₀^${x} ${2 * c}t dt = ______.`,
        acceptedAnswers: [`${val}`],
        numericAnswer: { value: val, tolerance: 0.05 },
        explanation: `[${c}t²]₀^${x} = ${c}(${x}²) = ${val}.`,
      });
    }

    case "MTH 103": {
      const a1 = randInt(rng, 1, 14);
      const a2 = randInt(rng, 1, 14);
      const b1 = randInt(rng, 1, 14);
      const b2 = randInt(rng, 1, 14);
      const dot = a1 * b1 + a2 * b2;
      return buildFillGap({
        topic: "Vector Algebra & Dot Product",
        difficulty: "easy",
        stem: `The dot product (${a1}i + ${a2}j) · (${b1}i + ${b2}j) equals ______.`,
        acceptedAnswers: [`${dot}`],
        numericAnswer: { value: dot, tolerance: 0.01 },
        explanation: `(${a1}×${b1}) + (${a2}×${b2}) = ${dot}.`,
      });
    }

    case "MTH 114": {
      const m = index % 3;
      if (m === 0) {
        const base = randInt(rng, 2, 15);
        const exp = randInt(rng, 2, 25);
        return buildFillGap({
          topic: "Logarithmic Functions",
          difficulty: "easy",
          stem: `Evaluate log_${base}(${base}^${exp}) = ______.`,
          acceptedAnswers: [`${exp}`],
          numericAnswer: { value: exp, tolerance: 0.01 },
          explanation: `By definition log_b(b^k) = k = ${exp}.`,
        });
      }
      if (m === 1) {
        const a = randInt(rng, 2, 18);
        const b = randInt(rng, 1, 25);
        const x = randInt(rng, 2, 24);
        const res = a * x + b;
        return buildFillGap({
          topic: "Algebra of Functions",
          difficulty: "easy",
          stem: `Given linear bijection f(x) = ${a}x + ${b}, evaluate f(${x}) = ______.`,
          acceptedAnswers: [`${res}`],
          numericAnswer: { value: res, tolerance: 0.01 },
          explanation: `${a}(${x}) + ${b} = ${res}.`,
        });
      }
      const a = randInt(rng, 2, 16);
      const b = randInt(rng, 1, 18);
      const x = randInt(rng, 2, 15);
      const res = a * x + b * (x + 1);
      return buildFillGap({
        topic: "Binary Operations",
        difficulty: "medium",
        stem: `Define binary operation p ◇ q = ${a}p + ${b}q on ℝ. Compute ${x} ◇ ${x + 1} = ______.`,
        acceptedAnswers: [`${res}`],
        numericAnswer: { value: res, tolerance: 0.01 },
        explanation: `${a}(${x}) + ${b}(${x + 1}) = ${res}.`,
      });
    }

    case "MTH 201": {
      const a = randInt(rng, 2, 16);
      const x0 = randInt(rng, 1, 12);
      const y0 = randInt(rng, 2, 12);
      const ans = 2 * a * x0 + y0;
      return buildFillGap({
        topic: "Partial Derivatives",
        difficulty: "medium",
        stem: `For f(x, y) = ${a}x² + xy, the partial derivative ∂f/∂x evaluated at (${x0}, ${y0}) is ______.`,
        acceptedAnswers: [`${ans}`],
        numericAnswer: { value: ans, tolerance: 0.01 },
        explanation: `∂f/∂x = ${2 * a}x + y = ${2 * a}(${x0}) + ${y0} = ${ans}.`,
      });
    }

    case "MTH 202": {
      const r1 = randInt(rng, 1, 14);
      const r2 = randInt(rng, 2, 14);
      const trace = r1 + r2;
      return buildFillGap({
        topic: "Homogeneous 2nd-Order ODEs",
        difficulty: "medium",
        stem: `If (r - ${r1})(r - ${r2}) = 0 is the auxiliary equation of y'' - k·y' + ${r1 * r2}y = 0, then k = ______.`,
        acceptedAnswers: [`${trace}`],
        numericAnswer: { value: trace, tolerance: 0.01 },
        explanation: `Expanding (r - ${r1})(r - ${r2}) gives r² - ${trace}r + ${r1 * r2}, so k = ${trace}.`,
      });
    }

    case "STA 111": {
      const m = index % 2;
      if (m === 0) {
        const s = randInt(rng, 5, 65);
        const d = randInt(rng, 2, 12);
        const mean = s + 2 * d;
        return buildFillGap({
          topic: "Measures of Central Tendency",
          difficulty: "easy",
          stem: `The arithmetic mean of {${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}, ${s + 4 * d}} is ______.`,
          acceptedAnswers: [`${mean}`],
          numericAnswer: { value: mean, tolerance: 0.01 },
          explanation: `Mean of an evenly spaced 5-term list is the middle value ${mean}.`,
        });
      }
      const sd = randInt(rng, 2, 35);
      return buildFillGap({
        topic: "Measures of Dispersion",
        difficulty: "easy",
        stem: `If a dataset has sample standard deviation s = ${sd}, its sample variance s² equals ______.`,
        acceptedAnswers: [`${sd * sd}`],
        numericAnswer: { value: sd * sd, tolerance: 0.01 },
        explanation: `s² = ${sd}² = ${sd * sd}.`,
      });
    }

    case "STA 112": {
      const m = index % 2;
      if (m === 0) {
        const n = randInt(rng, 4, 48) * 2;
        const p = [0.25, 0.5][randInt(rng, 0, 1)];
        const mean = n * p;
        return buildFillGap({
          topic: "Binomial Distribution",
          difficulty: "easy",
          stem: `For X ~ Binomial(n = ${n}, p = ${p}), the expected value E[X] = ______.`,
          acceptedAnswers: [`${mean}`],
          numericAnswer: { value: mean, tolerance: 0.01 },
          explanation: `E[X] = np = ${n} × ${p} = ${mean}.`,
        });
      }
      const a = randInt(rng, 1, 20);
      const b = a + randInt(rng, 2, 24) * 2;
      return buildFillGap({
        topic: "Uniform Distribution",
        difficulty: "easy",
        stem: `For X ~ Continuous Uniform(${a}, ${b}), the expected mean (a+b)/2 equals ______.`,
        acceptedAnswers: [`${(a + b) / 2}`],
        numericAnswer: { value: (a + b) / 2, tolerance: 0.01 },
        explanation: `(${a} + ${b}) / 2 = ${(a + b) / 2}.`,
      });
    }

    case "TCS 207": {
      const a = randInt(rng, 2, 16);
      const b = randInt(rng, 1, 12);
      const c = randInt(rng, 1, 12);
      const d = randInt(rng, 2, 16);
      const det = a * d - b * c;
      return buildFillGap({
        topic: "Matrices & Determinants",
        difficulty: "medium",
        stem: `The determinant det([[${a}, ${b}], [${c}, ${d}]]) = ______.`,
        acceptedAnswers: [`${det}`],
        numericAnswer: { value: det, tolerance: 0.01 },
        explanation: `(${a}×${d}) - (${b}×${c}) = ${det}.`,
      });
    }

    case "PHY 101": {
      const m = index % 2;
      if (m === 0) {
        const mass = randInt(rng, 2, 35);
        const v = randInt(rng, 2, 18) * 2;
        const ke = 0.5 * mass * v * v;
        return buildFillGap({
          topic: "Work, Energy & Power",
          difficulty: "medium",
          stem: `A ${mass} kg trolley moving at ${v} m/s possesses a kinetic energy of ______ J.`,
          acceptedAnswers: [`${ke}`, `${ke}J`, `${ke} J`],
          numericAnswer: { value: ke, tolerance: 0.1, unitAliases: ["j", "joule", "joules"] },
          explanation: `KE = ½mv² = 0.5 × ${mass} × ${v}² = ${ke} J.`,
        });
      }
      const k = randInt(rng, 10, 180) * 5;
      const ext = randInt(rng, 2, 15);
      const force = k * ext;
      return buildFillGap({
        topic: "Elasticity & Hooke's Law",
        difficulty: "easy",
        stem: `A spring with stiffness k = ${k} N/m stretched by ${ext} m exerts a restoring force of ______ N.`,
        acceptedAnswers: [`${force}`, `${force} N`, `${force}N`],
        numericAnswer: { value: force, tolerance: 0.1, unitAliases: ["n", "newton"] },
        explanation: `F = kx = ${k} × ${ext} = ${force} N.`,
      });
    }

    case "PHY 102": {
      const m = index % 2;
      if (m === 0) {
        const i = randInt(rng, 2, 24);
        const r = randInt(rng, 3, 45);
        const v = i * r;
        return buildFillGap({
          topic: "DC Circuits & Kirchhoff's Laws",
          difficulty: "easy",
          stem: `A ${r} Ω resistor carrying ${i} A develops a potential difference of ______ V.`,
          acceptedAnswers: [`${v}`, `${v}V`, `${v} V`],
          numericAnswer: { value: v, tolerance: 0.05, unitAliases: ["v", "volt", "volts"] },
          explanation: `V = IR = ${i} × ${r} = ${v} V.`,
        });
      }
      const c = randInt(rng, 2, 40);
      const v = randInt(rng, 5, 90);
      const q = c * v;
      return buildFillGap({
        topic: "Capacitance & Dielectrics",
        difficulty: "easy",
        stem: `A ${c} μF capacitor charged across ${v} V holds ______ μC of charge.`,
        acceptedAnswers: [`${q}`, `${q} uC`, `${q} μC`],
        numericAnswer: { value: q, tolerance: 0.1, unitAliases: ["uc", "μc"] },
        explanation: `Q = CV = ${c} × ${v} = ${q} μC.`,
      });
    }

    case "PHY 107": {
      const extCm = randInt(rng, 2, 25);
      const k = randInt(rng, 20, 160) * 5;
      const force = (k * extCm) / 100;
      return buildFillGap({
        topic: "Hooke's Law Practical",
        difficulty: "medium",
        stem: `If a ${force} N load stretches a PHY 107 lab spring by ${extCm} cm, the spring constant k is ______ N/m.`,
        acceptedAnswers: [`${k}`, `${k} N/m`],
        numericAnswer: { value: k, tolerance: 0.1, unitAliases: ["n/m"] },
        explanation: `k = ${force} / (${extCm}/100) = ${k} N/m.`,
      });
    }

    case "PHY 108": {
      const m = index % 3;
      if (m === 0) {
        const f = randInt(rng, 5, 65);
        const u = f * 2;
        return buildFillGap({
          topic: "Thin Lenses & Optics",
          difficulty: "medium",
          stem: `For a convex lens with u = ${u} cm and v = ${u} cm (at 2F), the focal length f = ______ cm.`,
          acceptedAnswers: [`${f}`, `${f} cm`],
          numericAnswer: { value: f, tolerance: 0.05, unitAliases: ["cm"] },
          explanation: `At symmetric conjugate distance u = v = 2f, f = ${u}/2 = ${f} cm.`,
        });
      }
      if (m === 1) {
        const u = randInt(rng, 8, 45);
        const mult = randInt(rng, 2, 8);
        const v = u * mult;
        return buildFillGap({
          topic: "Optics & Lenses",
          difficulty: "easy",
          stem: `An object at u = ${u} cm produces a real image at v = ${v} cm. Transverse linear magnification |M| = v/u is ______.`,
          acceptedAnswers: [`${mult}`],
          numericAnswer: { value: mult, tolerance: 0.02 },
          explanation: `M = ${v} / ${u} = ${mult}.`,
        });
      }
      const l1 = randInt(rng, 20, 75);
      const r1 = randInt(rng, 2, 18) * 2;
      const r2 = r1 / 2;
      const l2 = Number((l1 / 2).toFixed(1));
      return buildFillGap({
        topic: "Potentiometer & Internal Resistance",
        difficulty: "medium",
        stem: `In a PHY 108 potentiometer wire, ${r1} Ω balances at ${l1} cm; replacing it with ${r2} Ω shifts balance length to ______ cm.`,
        acceptedAnswers: [`${l2}`, `${l2} cm`],
        numericAnswer: { value: l2, tolerance: 0.1, unitAliases: ["cm"] },
        explanation: `Halving R halves proportional balance length L₂ = ${l1}/2 = ${l2} cm.`,
      });
    }

    case "BIO 101": {
      const m = index % 3;
      if (m === 0) {
        const pctC = randInt(rng, 11, 39);
        const pctA = 50 - pctC;
        return buildFillGap({
          topic: "Molecular Genetics",
          difficulty: "medium",
          stem: `If dsDNA contains ${pctC}% Cytosine (C), by Chargaff's rule it contains ______% Thymine (T).`,
          acceptedAnswers: [`${pctA}`, `${pctA}%`],
          numericAnswer: { value: pctA, tolerance: 0.05, unitAliases: ["%"] },
          explanation: `C = G = ${pctC}%, leaving 50 - ${pctC} = ${pctA}% for T.`,
        });
      }
      if (m === 1) {
        const n = randInt(rng, 4, 48);
        return buildFillGap({
          topic: "Cell Division",
          difficulty: "easy",
          stem: `An organism with diploid 2n = ${2 * n} forms haploid gametes having ______ chromosomes after meiosis.`,
          acceptedAnswers: [`${n}`],
          numericAnswer: { value: n, tolerance: 0.01 },
          explanation: `Meiosis halves chromosome count from ${2 * n} to ${n}.`,
        });
      }
      const codons = randInt(rng, 15, 360);
      return buildFillGap({
        topic: "Protein Synthesis",
        difficulty: "easy",
        stem: `An mRNA sequence of ${codons} sense codons specifies ______ amino acids.`,
        acceptedAnswers: [`${codons}`],
        numericAnswer: { value: codons, tolerance: 0.01 },
        explanation: `Each 3-base codon encodes 1 amino acid (${codons}).`,
      });
    }

    case "LIS 201": {
      const experts = randInt(rng, 12, 95);
      const docs = randInt(rng, 30, 180);
      const total = experts + docs;
      return buildFillGap({
        topic: "Knowledge Repositories",
        difficulty: "easy",
        stem: `An organization's KM directory indexes ${experts} specialist mentors (tacit) and ${docs} codified SOP manuals (explicit), totalling ______ tracked knowledge assets.`,
        acceptedAnswers: [`${total}`],
        numericAnswer: { value: total, tolerance: 0.01 },
        explanation: `Total indexed KM assets = ${experts} + ${docs} = ${total}.`,
      });
    }

    case "LIS 213": {
      const m = index % 2;
      if (m === 0) {
        const tp = randInt(rng, 5, 45) * 2;
        const fp = tp * [1, 3][randInt(rng, 0, 1)];
        const prec = Math.round((tp / (tp + fp)) * 100);
        return buildFillGap({
          topic: "Information Retrieval",
          difficulty: "medium",
          stem: `If a bibliographic search retrieves ${tp + fp} records and ${tp} are relevant, Precision is ______%.`,
          acceptedAnswers: [`${prec}`, `${prec}%`],
          numericAnswer: { value: prec, tolerance: 0.1, unitAliases: ["%"] },
          explanation: `Precision = (${tp} / ${tp + fp}) × 100 = ${prec}%.`,
        });
      }
      const vols = randInt(rng, 10, 95) * 100;
      const rate = randInt(rng, 2, 8);
      const loans = vols * rate;
      return buildFillGap({
        topic: "Library Metrics",
        difficulty: "easy",
        stem: `With ${loans.toLocaleString()} annual loans from ${vols.toLocaleString()} volumes, the turnover rate is ______.`,
        acceptedAnswers: [`${rate}`],
        numericAnswer: { value: rate, tolerance: 0.01 },
        explanation: `Turnover = ${loans} / ${vols} = ${rate}.`,
      });
    }

    case "ENT 211": {
      const vc = randInt(rng, 4, 28) * 100;
      const margin = randInt(rng, 3, 22) * 100;
      const price = vc + margin;
      const be = randInt(rng, 20, 260);
      const fc = be * margin;
      return buildFillGap({
        topic: "Break-Even Analysis",
        difficulty: "medium",
        stem: `With fixed cost ₦${fc.toLocaleString()}, variable cost ₦${vc.toLocaleString()}/unit, and price ₦${price.toLocaleString()}/unit, break-even quantity is ______ units.`,
        acceptedAnswers: [`${be}`, `${be} units`],
        numericAnswer: { value: be, tolerance: 0.05, unitAliases: ["units", "unit"] },
        explanation: `BE = ₦${fc} / (₦${price} - ₦${vc}) = ${be} units.`,
      });
    }

    case "COS 101":
    case "IFT 212": {
      const m = index % 2;
      if (m === 0) {
        const dec = randInt(rng, 18, 511);
        const bin = dec.toString(2);
        return buildFillGap({
          topic: "Number Systems",
          difficulty: "easy",
          stem: `The unsigned binary representation of decimal ${dec} is ______.`,
          acceptedAnswers: [bin, bin.padStart(8, "0")],
          explanation: `${dec}₁₀ in base 2 is ${bin}.`,
        });
      }
      const dec = randInt(rng, 35, 1020);
      const hex = dec.toString(16).toUpperCase();
      return buildFillGap({
        topic: "Number Systems",
        difficulty: "easy",
        stem: `Decimal ${dec} expressed in uppercase hexadecimal notation is ______ (without 0x).`,
        acceptedAnswers: [hex, `0x${hex}`],
        explanation: `${dec}₁₀ converts to 0x${hex}.`,
      });
    }

    case "COS 102": {
      const a = randInt(rng, 2, 18);
      const n = randInt(rng, 3, 18);
      const sum = (a * n * (n + 1)) / 2;
      return buildFillGap({
        topic: "Pseudocode & Loop Tracing",
        difficulty: "easy",
        stem: `In COS 102 pseudocode \`total ← 0; for k = 1..${n} do total ← total + ${a}*k\`, final \`total\` = ______.`,
        acceptedAnswers: [`${sum}`],
        numericAnswer: { value: sum, tolerance: 0.01 },
        explanation: `${a} × ${n}(${n}+1)/2 = ${sum}.`,
      });
    }

    case "CSC 102": {
      const pageBytes = [512, 1024, 2048, 4096][randInt(rng, 0, 3)];
      const p = randInt(rng, 1, 18);
      const off = randInt(rng, 10, pageBytes - 10);
      const logical = p * pageBytes + off;
      return buildFillGap({
        topic: "Memory Management & Paging",
        difficulty: "medium",
        stem: `With ${pageBytes}-byte frames, logical byte address ${logical} lies at page number ______.`,
        acceptedAnswers: [`${p}`],
        numericAnswer: { value: p, tolerance: 0.01 },
        explanation: `floor(${logical} / ${pageBytes}) = page ${p}.`,
      });
    }

    case "COS 201": {
      const a = randInt(rng, 2, 24);
      const b = randInt(rng, 2, 14);
      const c = randInt(rng, 2, 9);
      const res = a + b * c;
      return buildFillGap({
        topic: "C++ Operators & Expressions",
        difficulty: "easy",
        stem: `According to C++ operator precedence, evaluating \`${a} + ${b} * ${c}\` yields ______.`,
        acceptedAnswers: [`${res}`],
        numericAnswer: { value: res, tolerance: 0.01 },
        explanation: `Multiply first (${b * c}), then add ${a} = ${res}.`,
      });
    }

    case "COS 202": {
      const m = index % 3;
      if (m === 0) {
        const lvl = randInt(rng, 1, 14);
        const nodes = 2 ** (lvl + 1) - 1;
        return buildFillGap({
          topic: "Trees & Linear Data Structures",
          difficulty: "medium",
          stem: `A complete full binary tree of height ${lvl} (root at level 0) contains ______ total nodes.`,
          acceptedAnswers: [`${nodes}`],
          numericAnswer: { value: nodes, tolerance: 0.01 },
          explanation: `2^(${lvl}+1) - 1 = ${nodes} nodes.`,
        });
      }
      if (m === 1) {
        const cap = randInt(rng, 4, 80) * 2;
        const used = randInt(rng, 2, cap - 1);
        const load = Number((used / cap).toFixed(2));
        return buildFillGap({
          topic: "Algorithms & Java API",
          difficulty: "medium",
          stem: `A Java HashMap with bucket capacity ${cap} holding ${used} entries has a load factor α = ______.`,
          acceptedAnswers: [`${load}`],
          numericAnswer: { value: load, tolerance: 0.02 },
          explanation: `Load factor α = n / m = ${used} / ${cap} = ${load}.`,
        });
      }
      const n = randInt(rng, 10, 400);
      return buildFillGap({
        topic: "Arrays & Data Structures",
        difficulty: "easy",
        stem: `In Java, calling \`arr.length\` on a newly allocated \`new int[${n}]\` returns ______, with maximum valid index ${n - 1}.`,
        acceptedAnswers: [`${n}`],
        numericAnswer: { value: n, tolerance: 0.01 },
        explanation: `Array length is ${n} (valid indices 0..${n - 1}).`,
      });
    }

    case "CSC 202": {
      const watts = [400, 500, 600, 750, 850][randInt(rng, 0, 4)];
      const draw = randInt(rng, 150, watts - 40);
      const margin = watts - draw;
      return buildFillGap({
        topic: "Power Supply & Electrical Safety",
        difficulty: "easy",
        stem: `A PC drawing ${draw} W from a ${watts} W PSU retains ______ W of spare capacity.`,
        acceptedAnswers: [`${margin}`, `${margin} W`, `${margin}W`],
        numericAnswer: { value: margin, tolerance: 0.1, unitAliases: ["w", "watt", "watts"] },
        explanation: `${watts} - ${draw} = ${margin} W.`,
      });
    }

    case "CSC 203": {
      const m = index % 3;
      if (m === 0) {
        const vars = randInt(rng, 2, 16);
        const rows = 2 ** vars;
        return buildFillGap({
          topic: "Truth Tables & Circuit Evaluation",
          difficulty: "easy",
          stem: `A complete truth table covering ${vars} independent propositions requires ______ rows.`,
          acceptedAnswers: [`${rows}`],
          numericAnswer: { value: rows, tolerance: 0.01 },
          explanation: `2^${vars} = ${rows} truth-assignment rows.`,
        });
      }
      if (m === 1) {
        const p = randInt(rng, 0, 1);
        const q = randInt(rng, 0, 1);
        const k = randInt(rng, 1, 120);
        const ans = p === 1 && q === 0 ? 0 : 1;
        return buildFillGap({
          topic: "Propositional Logic & Connectives",
          difficulty: "medium",
          stem: `Logical Case #${k}: For P = ${p} and Q = ${q} (1=True, 0=False), conditional implication P → Q evaluates to ______.`,
          acceptedAnswers: [`${ans}`],
          numericAnswer: { value: ans, tolerance: 0.01 },
          explanation: `P → Q is false (0) solely when P = 1 and Q = 0; here it is ${ans}.`,
        });
      }
      const elems = randInt(rng, 2, 14);
      const powSize = 2 ** elems;
      return buildFillGap({
        topic: "Propositional Logic & Connectives",
        difficulty: "easy",
        stem: `A finite discrete domain S of cardinality |S| = ${elems} has a power set P(S) of size ______.`,
        acceptedAnswers: [`${powSize}`],
        numericAnswer: { value: powSize, tolerance: 0.01 },
        explanation: `|P(S)| = 2^|S| = 2^${elems} = ${powSize}.`,
      });
    }

    case "CSC 206": {
      const qty = randInt(rng, 5, 65);
      const price = randInt(rng, 4, 30) * 100;
      const tot = qty * price;
      return buildFillGap({
        topic: "E-Commerce Models",
        difficulty: "easy",
        stem: `An online storefront fulfilling ${qty} items at ₦${price.toLocaleString()} each bills a gross subtotal of ₦______.`,
        acceptedAnswers: [`${tot}`, `₦${tot}`],
        numericAnswer: { value: tot, tolerance: 0.1 },
        explanation: `${qty} × ₦${price} = ₦${tot}.`,
      });
    }

    case "CSC 208": {
      const start = randInt(rng, 1, 10);
      const step = randInt(rng, 2, 7);
      const nTerms = randInt(rng, 3, 6);
      let acc = 0;
      for (let i = 0; i < nTerms; i++) acc += start + i * step;
      const limit = start + nTerms * step;
      return buildFillGap({
        topic: "Loop Tracing & Iteration",
        difficulty: "medium",
        stem: `In CSC 208 C++ Lab: \`int sum = 0; for (int k = ${start}; k < ${limit}; k += ${step}) sum += k;\` finishes with \`sum\` = ______.`,
        acceptedAnswers: [`${acc}`],
        numericAnswer: { value: acc, tolerance: 0.01 },
        explanation: `Summing ${nTerms} iterations gives ${acc}.`,
      });
    }

    case "IFT 101": {
      const rev = randInt(rng, 25, 180) * 1000;
      const cost = randInt(rng, 5, 24) * 1000;
      const net = rev - cost;
      return buildFillGap({
        topic: "Information Systems Economics",
        difficulty: "easy",
        stem: `When information generates ₦${rev.toLocaleString()} in benefit at ₦${cost.toLocaleString()} production cost, its net value is ₦______.`,
        acceptedAnswers: [`${net}`, `₦${net}`],
        numericAnswer: { value: net, tolerance: 0.1 },
        explanation: `Net Information Value = ${rev} - ${cost} = ₦${net}.`,
      });
    }

    case "IFT 102": {
      const a = randInt(rng, 1, 8);
      const step = randInt(rng, 2, 6);
      const count = randInt(rng, 3, 10);
      const end = a + (count - 1) * step;
      return buildFillGap({
        topic: "VB Control Structures",
        difficulty: "easy",
        stem: `In Visual Basic, \`For n = ${a} To ${end} Step ${step}\` runs ______ times.`,
        acceptedAnswers: [`${count}`],
        numericAnswer: { value: count, tolerance: 0.01 },
        explanation: `Values step by ${step} from ${a} to ${end} → ${count} iterations.`,
      });
    }

    case "IFT 104": {
      const perms: [string, string][] = [
        ["rwxr-xr-x", "755"],
        ["rw-r--r--", "644"],
        ["rwx------", "700"],
        ["rwxr-x---", "750"],
        ["rwxrwxr-x", "775"],
      ];
      const pick = perms[randInt(rng, 0, perms.length - 1)];
      const tag = randInt(rng, 100, 999);
      return buildFillGap({
        topic: "Linux Permissions & Security",
        difficulty: "medium",
        stem: `On host srv-${tag}, Linux permissions \`${pick[0]}\` correspond to the 3-digit \`chmod\` octal mode ______.`,
        acceptedAnswers: [pick[1]],
        numericAnswer: { value: Number(pick[1]), tolerance: 0.01 },
        explanation: `Sum r(4)+w(2)+x(1) per triad → ${pick[1]}.`,
      });
    }

    case "IFT 203": {
      const w = randInt(rng, 100, 480);
      const p = randInt(rng, 4, 30);
      const b = randInt(rng, 1, 8);
      const total = w + 2 * p + 2 * b;
      return buildFillGap({
        topic: "CSS Box Model",
        difficulty: "medium",
        stem: `In CSS (\`box-sizing: content-box\`), an element with \`width: ${w}px; padding: ${p}px; border: ${b}px solid;\` occupies ______ px total width.`,
        acceptedAnswers: [`${total}`, `${total}px`, `${total} px`],
        numericAnswer: { value: total, tolerance: 0.05, unitAliases: ["px"] },
        explanation: `${w} + 2×${p} + 2×${b} = ${total}px.`,
      });
    }

    case "IFT 205": {
      const chars = randInt(rng, 12, 480) * 50;
      const bytes = chars * 2;
      return buildFillGap({
        topic: "IT Data Encoding & Files",
        difficulty: "easy",
        stem: `Storing ${chars.toLocaleString()} characters using fixed 2-byte UTF-16 encoding takes ______ bytes.`,
        acceptedAnswers: [`${bytes}`],
        numericAnswer: { value: bytes, tolerance: 0.1 },
        explanation: `${chars} × 2 = ${bytes} bytes.`,
      });
    }

    case "IFT 211": {
      const m = index % 4;
      if (m === 0) {
        const vars = randInt(rng, 2, 10);
        const cells = 2 ** vars;
        return buildFillGap({
          topic: "Karnaugh Maps (K-Maps)",
          difficulty: "easy",
          stem: `A ${vars}-variable Karnaugh Map contains exactly ______ minterm cells.`,
          acceptedAnswers: [`${cells}`],
          numericAnswer: { value: cells, tolerance: 0.01 },
          explanation: `2^${vars} = ${cells} K-map squares.`,
        });
      }
      if (m === 1) {
        const dec = randInt(rng, 16, 511);
        const bin = dec.toString(2);
        return buildFillGap({
          topic: "Number Systems & Complements",
          difficulty: "easy",
          stem: `Converting unsigned digital register binary ${bin}₂ into decimal yields ______.`,
          acceptedAnswers: [`${dec}`],
          numericAnswer: { value: dec, tolerance: 0.01 },
          explanation: `${bin}₂ equals ${dec}₁₀.`,
        });
      }
      if (m === 2) {
        const sel = randInt(rng, 2, 10);
        const inputs = 2 ** sel;
        return buildFillGap({
          topic: "Combinational vs Sequential",
          difficulty: "medium",
          stem: `A combinational multiplexer with ${sel} select control bits switches between ______ data input lines.`,
          acceptedAnswers: [`${inputs}`],
          numericAnswer: { value: inputs, tolerance: 0.01 },
          explanation: `2^${sel} = ${inputs} data inputs.`,
        });
      }
      const n = randInt(rng, 4, 16);
      const maxPos = 2 ** (n - 1) - 1;
      return buildFillGap({
        topic: "Number Systems & Complements",
        difficulty: "medium",
        stem: `The largest positive integer representable in ${n}-bit signed 2's complement form is ______.`,
        acceptedAnswers: [`${maxPos}`],
        numericAnswer: { value: maxPos, tolerance: 0.01 },
        explanation: `2^(${n}-1) - 1 = ${maxPos}.`,
      });
    }

    case "SEN 201": {
      const e = randInt(rng, 8, 35);
      const n = randInt(rng, 4, e);
      const vg = e - n + 2;
      return buildFillGap({
        topic: "Software Testing & Metrics",
        difficulty: "medium",
        stem: `A function CFG with ${e} edges and ${n} nodes has McCabe cyclomatic complexity V(G) = E - N + 2 = ______.`,
        acceptedAnswers: [`${vg}`],
        numericAnswer: { value: vg, tolerance: 0.01 },
        explanation: `${e} - ${n} + 2 = ${vg}.`,
      });
    }

    case "TCS 101": {
      const ch = randInt(rng, 4, 32);
      const bw = randInt(rng, 4, 24);
      const total = ch * bw;
      return buildFillGap({
        topic: "Multiplexing (FDM & TDM)",
        difficulty: "easy",
        stem: `Multiplexing ${ch} channels of ${bw} kHz each via FDM (zero guard bands) needs ______ kHz total bandwidth.`,
        acceptedAnswers: [`${total}`, `${total} kHz`],
        numericAnswer: { value: total, tolerance: 0.05, unitAliases: ["khz"] },
        explanation: `${ch} × ${bw} = ${total} kHz.`,
      });
    }

    case "TCS 102": {
      const bytes = randInt(rng, 2, 24) * 125;
      const mbps = [2, 4, 5, 8, 10][randInt(rng, 0, 4)];
      const ms = Number(((bytes * 8) / (mbps * 1000)).toFixed(2));
      return buildFillGap({
        topic: "Packet Switching & Store-and-Forward",
        difficulty: "medium",
        stem: `Transmitting one ${bytes}-byte packet over a single ${mbps} Mbps link takes ______ ms serialization time.`,
        acceptedAnswers: [`${ms}`, `${ms} ms`],
        numericAnswer: { value: ms, tolerance: 0.02, unitAliases: ["ms"] },
        explanation: `(${bytes} × 8) / (${mbps} × 1000) = ${ms} ms.`,
      });
    }

    case "TCS 201": {
      const m = index % 3;
      if (m === 0) {
        const fmax = randInt(rng, 2, 220) * 100;
        const fs = fmax * 2;
        return buildFillGap({
          topic: "Analog-to-Digital Conversion",
          difficulty: "easy",
          stem: `By Nyquist theorem, an analog signal band-limited to ${fmax.toLocaleString()} Hz requires a minimum sampling rate of ______ Hz.`,
          acceptedAnswers: [`${fs}`, `${fs} Hz`],
          numericAnswer: { value: fs, tolerance: 0.5, unitAliases: ["hz"] },
          explanation: `f_s = 2 × ${fmax} = ${fs} Hz.`,
        });
      }
      if (m === 1) {
        const fmaxKhz = randInt(rng, 2, 48);
        const bits = randInt(rng, 4, 12);
        const kbps = 2 * fmaxKhz * bits;
        return buildFillGap({
          topic: "Sampling & PCM Bit Rate",
          difficulty: "medium",
          stem: `Sampling a ${fmaxKhz} kHz analog channel at Nyquist rate with ${bits} bits/sample yields a PCM bit rate of ______ kbps.`,
          acceptedAnswers: [`${kbps}`, `${kbps} kbps`],
          numericAnswer: { value: kbps, tolerance: 0.1, unitAliases: ["kbps"] },
          explanation: `2 × ${fmaxKhz} × ${bits} = ${kbps} kbps.`,
        });
      }
      const bwKhz = randInt(rng, 4, 80);
      const snr = [3, 7, 15, 31, 63][randInt(rng, 0, 4)];
      const cap = Math.round(bwKhz * Math.log2(1 + snr));
      return buildFillGap({
        topic: "Channel Capacity (Shannon)",
        difficulty: "hard",
        stem: `A ${bwKhz} kHz communication channel with linear SNR = ${snr} has Shannon limit capacity C = ______ kbps.`,
        acceptedAnswers: [`${cap}`, `${cap} kbps`],
        numericAnswer: { value: cap, tolerance: 0.1, unitAliases: ["kbps"] },
        explanation: `C = ${bwKhz} · log₂(1 + ${snr}) = ${cap} kbps.`,
      });
    }

    case "TCS 203": {
      const m = index % 3;
      if (m === 0) {
        const fm = randInt(rng, 2, 120);
        const bw = 2 * fm;
        return buildFillGap({
          topic: "Modulation Systems",
          difficulty: "easy",
          stem: `A full DSB-AM wave modulated by a ${fm} kHz audio tone occupies ______ kHz RF bandwidth.`,
          acceptedAnswers: [`${bw}`, `${bw} kHz`],
          numericAnswer: { value: bw, tolerance: 0.1, unitAliases: ["khz"] },
          explanation: `B = 2 f_m = 2 × ${fm} = ${bw} kHz.`,
        });
      }
      if (m === 1) {
        const df = randInt(rng, 5, 80);
        const fm = randInt(rng, 2, 20);
        const bw = 2 * (df + fm);
        return buildFillGap({
          topic: "Modulation Systems",
          difficulty: "medium",
          stem: `By Carson's rule, an FM signal with peak deviation Δf = ${df} kHz and modulating frequency ${fm} kHz occupies ______ kHz.`,
          acceptedAnswers: [`${bw}`, `${bw} kHz`],
          numericAnswer: { value: bw, tolerance: 0.1, unitAliases: ["khz"] },
          explanation: `BW = 2(${df} + ${fm}) = ${bw} kHz.`,
        });
      }
      const pTx = randInt(rng, 10, 48);
      const loss = randInt(rng, 2, 20);
      const rx = pTx - loss;
      return buildFillGap({
        topic: "Transmission Link Budgets",
        difficulty: "easy",
        stem: `A +${pTx} dBm RF source feeding a cable with ${loss} dB attenuation delivers ______ dBm at the receiver input.`,
        acceptedAnswers: [`${rx}`, `${rx} dBm`],
        numericAnswer: { value: rx, tolerance: 0.1, unitAliases: ["dbm"] },
        explanation: `${pTx} - ${loss} = ${rx} dBm.`,
      });
    }

    case "TCS 205": {
      const m = index % 3;
      if (m === 0) {
        const prefix = randInt(rng, 18, 29);
        const oct = randInt(rng, 1, 240);
        const usable = 2 ** (32 - prefix) - 2;
        return buildFillGap({
          topic: "IP Subnetting & Routing",
          difficulty: "medium",
          stem: `Enterprise IPv4 subnet 10.12.${oct}.0/${prefix} provides ______ usable host addresses.`,
          acceptedAnswers: [`${usable}`, `${usable} hosts`],
          numericAnswer: { value: usable, tolerance: 0.01, unitAliases: ["hosts", "host"] },
          explanation: `2^(32 - ${prefix}) - 2 = ${usable} usable hosts.`,
        });
      }
      if (m === 1) {
        const mb = randInt(rng, 5, 180) * 5;
        const mbps = [10, 20, 40, 50, 100][randInt(rng, 0, 4)];
        const secs = Number(((mb * 8) / mbps).toFixed(2));
        return buildFillGap({
          topic: "Data Throughput & Bandwidth",
          difficulty: "medium",
          stem: `Sending ${mb} MB across an unloaded ${mbps} Mbps enterprise link requires ______ s.`,
          acceptedAnswers: [`${secs}`, `${secs} s`],
          numericAnswer: { value: secs, tolerance: 0.05, unitAliases: ["s", "sec", "seconds"] },
          explanation: `(${mb} × 8) / ${mbps} = ${secs} s.`,
        });
      }
      const prefix = randInt(rng, 24, 30);
      const lastOct = 256 - 2 ** (32 - prefix);
      return buildFillGap({
        topic: "IP Subnet Design",
        difficulty: "medium",
        stem: `In dotted decimal notation, CIDR /${prefix} has a fourth-octet mask byte of 255.255.255.______.`,
        acceptedAnswers: [`${lastOct}`],
        numericAnswer: { value: lastOct, tolerance: 0.01 },
        explanation: `256 - 2^(32 - ${prefix}) = ${lastOct}.`,
      });
    }

    case "MCM 201": {
      const contexts = [
        "a newsroom editorial team",
        "a campus radio production crew",
        "an advertising pitch group",
        "a PR crisis committee",
        "a documentary film unit",
        "a 200-level Mass Comm study circle",
        "a community media NGO",
        "a faculty editorial board",
        "an investigative reporting desk",
        "a corporate communications team",
      ];
      const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
      const m = index % 6;
      if (m === 0) {
        const members = randInt(rng, 5, 39);
        const minVotes = Math.floor(members / 2) + 1;
        return buildFillGap({
          topic: "Decision Making & Decision Rules",
          difficulty: "easy",
          stem: `Using the Majority Rule, ${ctx} with ${members} voting members needs at least ______ votes to pass a proposal.`,
          acceptedAnswers: [`${minVotes}`, `${minVotes} votes`],
          numericAnswer: { value: minVotes, tolerance: 0.01, unitAliases: ["votes", "vote"] },
          explanation: `Majority Rule requires more than half: floor(${members}/2) + 1 = ${minVotes} votes.`,
        });
      }
      if (m === 1) {
        const totalWeeks = randInt(rng, 2, 18) * 2;
        const mid = totalWeeks / 2;
        return buildFillGap({
          topic: "Group Formation & Development Models",
          difficulty: "easy",
          stem: `Under Gersick's Punctuated Equilibrium Model, ${ctx} on a ${totalWeeks}-week deadline typically undergoes its Midpoint Transition at Week ______.`,
          acceptedAnswers: [`${mid}`, `week ${mid}`],
          numericAnswer: { value: mid, tolerance: 0.01 },
          explanation: `Gersick's Midpoint Transition occurs halfway through the timeline (${totalWeeks}/2 = Week ${mid}).`,
        });
      }
      if (m === 2) {
        const conflictItems: [string, string[], string][] = [
          ["goals, content, or best strategic solution", ["task", "task conflict"], "Disagreements about work content, goals, or strategy are Task Conflict."],
          ["emotions, personality clashes, or interpersonal tension", ["relationship", "relationship conflict"], "Emotional or personality clashes constitute Relationship Conflict."],
          ["who leads a task or how responsibilities and timelines are divided", ["process", "process conflict"], "Disagreements over roles, timelines, and dividing work are Process Conflict."],
          ["deeply held ethical beliefs or cultural convictions", ["value", "value conflict"], "Clashes rooted in ethics, beliefs, or cultural values are Value Conflict."],
          ["scarce resources, unclear roles, or organizational hierarchy", ["structural", "structural conflict"], "Organizational resource limits, unclear roles, or hierarchy trigger Structural Conflict."],
        ];
        const [cue, ans, exp] = conflictItems[randInt(rng, 0, conflictItems.length - 1)];
        return buildFillGap({
          topic: "Conflict in Group Communication",
          difficulty: "medium",
          stem: `In ${ctx}, a disagreement centered on ${cue} is classified as ______ conflict.`,
          acceptedAnswers: ans,
          explanation: exp,
        });
      }
      if (m === 3) {
        const styleItems: [string, string[], string][] = [
          ["withdrawing from a trivial issue or letting heated emotions cool down", ["avoiding", "avoid"], "Avoiding withdraws from the conflict temporarily or on trivial matters."],
          ["yielding to preserve group harmony and relationships", ["accommodating", "yielding", "accommodate"], "Accommodating (yielding) prioritizes relationship harmony over winning the point."],
          ["using authority in an emergency or to defend core principles", ["competing", "forcing", "compete"], "Competing (forcing) asserts authority to prevail in emergencies or principle defenses."],
          ["each party conceding part of its demands for a quick temporary fix", ["compromising", "compromise"], "Compromising seeks a quick middle ground where both sides give up part of their demands."],
          ["working together on a complex issue to achieve a win-win solution", ["collaborating", "problem-solving", "collaborate"], "Collaborating (problem-solving) pursues creative win-win solutions."],
        ];
        const [cue, ans, exp] = styleItems[randInt(rng, 0, styleItems.length - 1)];
        return buildFillGap({
          topic: "Conflict Management (Thomas–Kilmann Model)",
          difficulty: "medium",
          stem: `In ${ctx}, the Thomas–Kilmann conflict style of ${cue} is called ______.`,
          acceptedAnswers: ans,
          explanation: exp,
        });
      }
      if (m === 4) {
        const stageItems: [string, string[], string][] = [
          ["Tuckman stage where members introduce themselves while roles remain unclear", ["forming"], "Forming is Tuckman's initial exploratory stage."],
          ["Tuckman stage marked by power struggles, competition for roles, and conflict", ["storming"], "Storming involves opinion clashes and authority challenges."],
          ["Tuckman stage where rules are agreed upon and cohesion deepens", ["norming"], "Norming builds rules, trust, and shared norms."],
          ["Tuckman stage where roles are clear and the group is fully functional and productive", ["performing"], "Performing is the peak functional and productive stage."],
          ["Tuckman stage where tasks conclude and members separate formally and emotionally", ["adjourning"], "Adjourning occurs when the group disbands after completing goals."],
          ["Fisher phase where consensus begins forming after debate", ["emergence"], "Fisher's 4 phases are Orientation, Conflict, Emergence, Reinforcement."],
          ["Fisher final phase where the decision is supported and acted upon", ["reinforcement"], "Reinforcement consolidates and acts on the group's decision."],
          ["Tubbs phase that concludes the small-group sequence after consensus", ["closure"], "Tubbs' 4 phases are Orientation, Conflict, Consensus, and Closure."],
        ];
        const [cue, ans, exp] = stageItems[randInt(rng, 0, stageItems.length - 1)];
        return buildFillGap({
          topic: "Group Formation & Development Models",
          difficulty: "medium",
          stem: `Within ${ctx}, the ${cue} is known as ______.`,
          acceptedAnswers: ans,
          explanation: exp,
        });
      }
      const roleItems: [string, string[], string][] = [
        ["talks excessively, interrupts others, and imposes opinions", ["dominator", "the dominator"], "The Dominator monopolizes discussion unless redirected with turn-taking rules."],
        ["rarely speaks and avoids eye contact due to shyness or communication anxiety", ["silent", "withdrawn", "silent member", "withdrawn member", "the silent or withdrawn member"], "The Silent or Withdrawn Member benefits from gentle questions and pair work."],
        ["frequently disagrees with hostile language and personal attacks", ["aggressive", "argumentative", "aggressive member", "argumentative member"], "The Aggressive/Argumentative Member must be refocused onto issues rather than personalities."],
        ["questions assumptions using logic and evidence to prevent groupthink", ["critic", "evaluator", "the critic", "the evaluator", "critic or evaluator"], "The Critic or Evaluator guards against groupthink when paired with solution-building."],
        ["promotes harmony, mediates conflict, and supports positive group climate", ["socializer", "harmonizer", "the socializer", "the harmonizer"], "The Socializer (Harmonizer) performs a vital maintenance role."],
        ["focuses on personal gain and seeks attention while ignoring group goals", ["self-centered", "self centered", "self-centered member"], "The Self-Centered Member requires reinforced shared goals and structured roles."],
        ["produces innovative ideas and focuses on creative possibilities", ["idea generator", "creative member", "the idea generator"], "The Idea Generator drives creativity and benefits from balancing ideas with practicality."],
      ];
      const [cue, ans, exp] = roleItems[randInt(rng, 0, roleItems.length - 1)];
      return buildFillGap({
        topic: "Group Roles & Member Types",
        difficulty: "easy",
        stem: `In ${ctx}, a group member who ${cue} is categorized as the ______ member/type.`,
        acceptedAnswers: ans,
        explanation: exp,
      });
    }

    default:
      return buildFillGap({
        topic: "Computing Fundamentals",
        difficulty: "easy",
        stem: `In ${courseCode}, an unsigned 8-bit byte represents up to ______ distinct bit patterns.`,
        acceptedAnswers: ["256"],
        numericAnswer: { value: 256, tolerance: 0.01 },
        explanation: "2^8 = 256 patterns.",
      });
  }
}

/* -------------------------------------------------------------------------- */
/*  STRICTLY COURSE-SCOPED COMPUTED APPLICATION LOGIC                         */
/* -------------------------------------------------------------------------- */

function generateParametricApplication(
  courseCode: string,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  switch (courseCode) {
    case "MTH 101": {
      const a1 = randInt(rng, 2, 25);
      const d = randInt(rng, 2, 12);
      const n = randInt(rng, 6, 18);
      const sum = (n / 2) * (2 * a1 + (n - 1) * d);
      return buildApplication({
        topic: "Sequences & Series",
        difficulty: "medium",
        stem: `Algebra Application: An arithmetic series has first term a = ${a1} and common difference d = ${d}. Compute the sum S_${n} of the first ${n} terms.`,
        acceptedAnswers: [`${sum}`],
        numericAnswer: { value: sum, tolerance: 0.05 },
        modelAnswer: `S_${n} = (${n}/2)[2(${a1}) + (${n - 1})(${d})] = ${sum}`,
        explanation: `Apply S_n = (n/2)(2a + (n-1)d) to get ${sum}.`,
      });
    }

    case "MTH 102": {
      const a = randInt(rng, 2, 10) * 2;
      const x1 = randInt(rng, 1, 5);
      const x2 = x1 + randInt(rng, 2, 8);
      const area = (a / 2) * (x2 * x2 - x1 * x1);
      return buildApplication({
        topic: "Integral Calculus",
        difficulty: "hard",
        stem: `Calculus Application: Compute the definite area under y = ${a}x from x = ${x1} to x = ${x2} (evaluate ∫[${x1} to ${x2}] ${a}x dx).`,
        acceptedAnswers: [`${area}`],
        numericAnswer: { value: area, tolerance: 0.05 },
        modelAnswer: `[(${a / 2})x²] from ${x1} to ${x2} = ${a / 2} × (${x2 * x2} - ${x1 * x1}) = ${area}`,
        explanation: `Antiderivative is ${a / 2}x²; evaluating bounds yields ${area}.`,
      });
    }

    case "MTH 103": {
      const x1 = randInt(rng, 1, 14);
      const y1 = randInt(rng, 2, 18);
      const dx = [3, 6, 9, 12][randInt(rng, 0, 3)];
      const dy = (dx * 4) / 3;
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const dist = Math.hypot(dx, dy);
      return buildApplication({
        topic: "Coordinate Geometry",
        difficulty: "medium",
        stem: `Geometry Application: Compute the Euclidean distance between P(${x1}, ${y1}) and Q(${x2}, ${y2}).`,
        acceptedAnswers: [`${dist}`],
        numericAnswer: { value: dist, tolerance: 0.05 },
        modelAnswer: `√((${dx})² + (${dy})²) = √(${dx * dx + dy * dy}) = ${dist}`,
        explanation: `Distance formula gives ${dist} units.`,
      });
    }

    case "MTH 114": {
      const a = randInt(rng, 2, 8);
      const b = randInt(rng, 1, 12);
      const c = randInt(rng, 2, 7);
      const x = randInt(rng, 1, 9);
      const inner = c * x + 1;
      const val = a * inner + b;
      return buildApplication({
        topic: "Composite Functions",
        difficulty: "medium",
        stem: `Function Application: Let f(u) = ${a}u + ${b} and g(x) = ${c}x + 1. Compute (f ∘ g)(${x}).`,
        acceptedAnswers: [`${val}`],
        numericAnswer: { value: val, tolerance: 0.01 },
        modelAnswer: `g(${x}) = ${inner}; f(${inner}) = ${a}(${inner}) + ${b} = ${val}`,
        explanation: `Evaluate inner g(${x}) = ${inner} first, then f(${inner}) = ${val}.`,
      });
    }

    case "MTH 201": {
      const m = index % 2;
      if (m === 0) {
        const a = randInt(rng, 1, 35) * 2;
        const b = randInt(rng, 1, 30) * 3;
        const ans = a / 2 + b / 3;
        return buildApplication({
          topic: "Line & Multiple Integrals",
          difficulty: "hard",
          stem: `Mathematical Methods Application: Evaluate the line integral ∫₀¹ (${a}t + ${b}t²) dt along segment (0,0) → (1,1).`,
          acceptedAnswers: [`${ans}`],
          numericAnswer: { value: ans, tolerance: 0.05 },
          modelAnswer: `[${a / 2}t² + ${b / 3}t³]₀¹ = ${a / 2} + ${b / 3} = ${ans}`,
          explanation: `Integrate term-by-term from 0 to 1 to obtain ${ans}.`,
        });
      }
      const a = randInt(rng, 2, 24);
      const b = randInt(rng, 2, 24);
      const x0 = randInt(rng, 1, 14);
      const y0 = randInt(rng, 1, 14);
      const gradSum = (2 * a * x0 + b * y0) + (b * x0 + 2 * y0);
      return buildApplication({
        topic: "Partial Derivatives",
        difficulty: "medium",
        stem: `Multivariable Calculus: For f(x, y) = ${a}x² + ${b}xy + y², compute ∂f/∂x + ∂f/∂y at (${x0}, ${y0}).`,
        acceptedAnswers: [`${gradSum}`],
        numericAnswer: { value: gradSum, tolerance: 0.05 },
        modelAnswer: `(${2 * a * x0 + b * y0}) + (${b * x0 + 2 * y0}) = ${gradSum}`,
        explanation: `Add both partial derivatives evaluated at (${x0}, ${y0}) → ${gradSum}.`,
      });
    }

    case "MTH 202": {
      const m = index % 2;
      if (m === 0) {
        const a = randInt(rng, 1, 45) * 3;
        const x = randInt(rng, 1, 20);
        const yVal = (a / 3) * x ** 3 + 2;
        return buildApplication({
          topic: "Separable ODEs & IVPs",
          difficulty: "medium",
          stem: `ODE Application: Solve the IVP dy/dx = ${a}x², y(0) = 2. Compute the exact value of y(${x}).`,
          acceptedAnswers: [`${yVal}`],
          numericAnswer: { value: yVal, tolerance: 0.05 },
          modelAnswer: `y(x) = ${a / 3}x³ + 2 → y(${x}) = ${a / 3}(${x}³) + 2 = ${yVal}`,
          explanation: `Integrate ${a}x² and apply y(0) = 2 → y(${x}) = ${yVal}.`,
        });
      }
      const k = randInt(rng, 2, 40) * 2;
      const c0 = randInt(rng, 1, 25);
      const x = randInt(rng, 2, 20);
      const yVal = (k / 2) * x * x + c0;
      return buildApplication({
        topic: "Separable ODEs & IVPs",
        difficulty: "easy",
        stem: `ODE Application: Solve dy/dx = ${k}x with initial condition y(0) = ${c0}. Compute y(${x}).`,
        acceptedAnswers: [`${yVal}`],
        numericAnswer: { value: yVal, tolerance: 0.05 },
        modelAnswer: `y(x) = ${k / 2}x² + ${c0} → y(${x}) = ${yVal}`,
        explanation: `Direct integration yields y(x) = ${k / 2}x² + ${c0}, so y(${x}) = ${yVal}.`,
      });
    }

    case "STA 111": {
      const n1 = randInt(rng, 10, 30);
      const m1 = randInt(rng, 40, 70);
      const n2 = n1;
      const m2 = m1 + randInt(rng, 4, 24) * 2;
      const combined = (m1 + m2) / 2;
      return buildApplication({
        topic: "Measures of Central Tendency",
        difficulty: "medium",
        stem: `Descriptive Stats Application: Group A (${n1} students) has mean ${m1}, and Group B (${n2} students) has mean ${m2}. Compute the combined arithmetic mean.`,
        acceptedAnswers: [`${combined}`],
        numericAnswer: { value: combined, tolerance: 0.05 },
        modelAnswer: `(${n1}×${m1} + ${n2}×${m2}) / (${n1 + n2}) = ${combined}`,
        explanation: `Weighted average over ${n1 + n2} students yields ${combined}.`,
      });
    }

    case "STA 112": {
      const mean = randInt(rng, 40, 80);
      const sd = randInt(rng, 4, 15);
      const z = [-2, -1.5, -1, 1, 1.5, 2, 2.5][randInt(rng, 0, 6)];
      const xVal = Number((mean + z * sd).toFixed(1));
      return buildApplication({
        topic: "Normal Distribution",
        difficulty: "medium",
        stem: `Probability Application: Scores follow Normal(μ = ${mean}, σ = ${sd}). Compute the standard Z-score for score x = ${xVal}.`,
        acceptedAnswers: [`${z}`],
        numericAnswer: { value: z, tolerance: 0.02 },
        modelAnswer: `Z = (${xVal} - ${mean}) / ${sd} = ${z}`,
        explanation: `Standardizing (${xVal} - ${mean}) / ${sd} equals ${z}.`,
      });
    }

    case "TCS 207": {
      const a = randInt(rng, 2, 12);
      const b = randInt(rng, 1, 9);
      const c = randInt(rng, 1, 9);
      const d = randInt(rng, 2, 12);
      const det = a * d - b * c;
      return buildApplication({
        topic: "Matrices & Determinants",
        difficulty: "medium",
        stem: `Engineering Math Application: Compute the determinant det([[${a}, ${b}], [${c}, ${d}]]).`,
        acceptedAnswers: [`${det}`],
        numericAnswer: { value: det, tolerance: 0.01 },
        modelAnswer: `(${a}×${d}) - (${b}×${c}) = ${det}`,
        explanation: `Determinant ad - bc equals ${det}.`,
      });
    }

    case "PHY 101": {
      const m = index % 3;
      if (m === 0) {
        const v0 = randInt(rng, 2, 50) * 5;
        const tFlight = v0 / 5;
        return buildApplication({
          topic: "Kinematics",
          difficulty: "easy",
          stem: `Kinematics Application (g = 10 m/s²): A ball is projected vertically upward at ${v0} m/s. Compute its total flight time back to launch level (in s).`,
          acceptedAnswers: [`${tFlight}`, `${tFlight} s`],
          numericAnswer: { value: tFlight, tolerance: 0.05, unitAliases: ["s", "sec", "seconds"] },
          modelAnswer: `T = 2v₀ / g = (2 × ${v0}) / 10 = ${tFlight} s`,
          explanation: `Total round-trip flight time is 2v₀/g = ${tFlight} s.`,
        });
      }
      if (m === 1) {
        const mass = randInt(rng, 2, 45);
        const acc = randInt(rng, 2, 18);
        const force = mass * acc;
        return buildApplication({
          topic: "Newtonian Mechanics",
          difficulty: "easy",
          stem: `Mechanics Problem: Compute net horizontal force (N) needed to accelerate a ${mass} kg block at ${acc} m/s².`,
          acceptedAnswers: [`${force}`, `${force} N`],
          numericAnswer: { value: force, tolerance: 0.1, unitAliases: ["n", "newton", "newtons"] },
          modelAnswer: `F = m × a = ${mass} × ${acc} = ${force} N`,
          explanation: `Newton's second law gives F = ma = ${force} N.`,
        });
      }
      const force = randInt(rng, 10, 120) * 5;
      const dist = randInt(rng, 3, 25);
      const work = force * dist;
      return buildApplication({
        topic: "Work, Energy & Power",
        difficulty: "easy",
        stem: `Work-Energy Application: A constant horizontal push of ${force} N moves a crate ${dist} m along a flat floor. Compute mechanical work done (Joules).`,
        acceptedAnswers: [`${work}`, `${work} J`],
        numericAnswer: { value: work, tolerance: 0.5, unitAliases: ["j", "joule", "joules"] },
        modelAnswer: `W = F × d = ${force} × ${dist} = ${work} J`,
        explanation: `Mechanical work W = F d = ${work} J.`,
      });
    }

    case "PHY 102": {
      const r1 = randInt(rng, 3, 24) * 2;
      const rSeries = randInt(rng, 2, 25);
      const rEq = r1 / 2 + rSeries;
      return buildApplication({
        topic: "DC Circuits & Kirchhoff's Laws",
        difficulty: "medium",
        stem: `Circuit Analysis Problem: Two identical ${r1} Ω resistors in parallel are connected in series with a ${rSeries} Ω resistor. Compute total equivalent resistance (Ω).`,
        acceptedAnswers: [`${rEq}`, `${rEq} ohm`, `${rEq} ohms`],
        numericAnswer: { value: rEq, tolerance: 0.05, unitAliases: ["ohm", "ohms"] },
        modelAnswer: `R_p = ${r1}/2 = ${r1 / 2} Ω; R_total = ${r1 / 2} + ${rSeries} = ${rEq} Ω`,
        explanation: `Parallel pair halves to ${r1 / 2} Ω, plus ${rSeries} Ω in series = ${rEq} Ω.`,
      });
    }

    case "PHY 107": {
      const k = randInt(rng, 20, 200) * 5;
      const xCm = randInt(rng, 2, 20) * 2;
      const xM = xCm / 100;
      const energy = Number((0.5 * k * xM * xM).toFixed(3));
      return buildApplication({
        topic: "Hooke's Law Practical",
        difficulty: "medium",
        stem: `PHY 107 Lab Problem: A spring with force constant k = ${k} N/m extends by ${xCm} cm. Compute the stored elastic energy (Joules).`,
        acceptedAnswers: [`${energy}`, `${energy} J`],
        numericAnswer: { value: energy, tolerance: 0.02, unitAliases: ["j", "joule", "joules"] },
        modelAnswer: `x = ${xM} m; U = ½kx² = 0.5 × ${k} × (${xM})² = ${energy} J`,
        explanation: `Convert cm to m and evaluate ½kx² = ${energy} J.`,
      });
    }

    case "PHY 108": {
      const l1 = randInt(rng, 20, 48);
      const r2 = randInt(rng, 2, 16);
      const r1 = r2 * 2;
      const l2 = Number(((l1 * r2) / r1).toFixed(1));
      return buildApplication({
        topic: "Potentiometer & Internal Resistance",
        difficulty: "medium",
        stem: `PHY 108 Lab Problem: In a meter-bridge/potentiometer setup, R₁ = ${r1} Ω balances at L₁ = ${l1} cm. Compute the new balance length L₂ (cm) when replaced with R₂ = ${r2} Ω.`,
        acceptedAnswers: [`${l2}`, `${l2} cm`],
        numericAnswer: { value: l2, tolerance: 0.1, unitAliases: ["cm"] },
        modelAnswer: `L₂ = L₁ × (R₂ / R₁) = ${l1} × (${r2}/${r1}) = ${l2} cm`,
        explanation: `Balance length scales linearly with resistance (${l2} cm).`,
      });
    }

    case "BIO 101": {
      const m = index % 2;
      if (m === 0) {
        const prod = randInt(rng, 10, 240) * 1000;
        const levels = randInt(rng, 2, 3);
        const retained = prod / 10 ** levels;
        return buildApplication({
          topic: "Ecology & Energy Flow",
          difficulty: "medium",
          stem: `Ecosystem Energy Logic: Producers fix ${prod.toLocaleString()} kcal. Assuming 10% trophic transfer per link, compute kcal reaching ${levels === 2 ? "secondary consumers (2 steps)" : "tertiary consumers (3 steps)"}.`,
          acceptedAnswers: [`${retained}`, `${retained} kcal`],
          numericAnswer: { value: retained, tolerance: 0.5, unitAliases: ["kcal"] },
          modelAnswer: `${prod} / 10^${levels} = ${retained} kcal`,
          explanation: `Multiply by 0.1 across ${levels} trophic transfers → ${retained} kcal.`,
        });
      }
      const qVal = [0.1, 0.2, 0.3, 0.4][randInt(rng, 0, 3)];
      const pVal = Number((1 - qVal).toFixed(1));
      const pop = randInt(rng, 5, 45) * 100;
      const het = Math.round(2 * pVal * qVal * pop);
      return buildApplication({
        topic: "Population Genetics",
        difficulty: "hard",
        stem: `Hardy-Weinberg Problem: In a population of ${pop} individuals with recessive frequency q = ${qVal}, compute the expected number of heterozygotes (2pq·N).`,
        acceptedAnswers: [`${het}`],
        numericAnswer: { value: het, tolerance: 1 },
        modelAnswer: `p = ${pVal}; 2pq × ${pop} = ${het}`,
        explanation: `2 × ${pVal} × ${qVal} × ${pop} = ${het}.`,
      });
    }

    case "LIS 201": {
      const staff = randInt(rng, 10, 60);
      const articles = randInt(rng, 2, 8);
      const totalDocs = staff * articles;
      return buildApplication({
        topic: "Knowledge Capture & Repositories",
        difficulty: "easy",
        stem: `KM Audit Problem: Each of ${staff} senior engineers documents ${articles} troubleshooting guides in an organizational repository. Compute total codified explicit guides.`,
        acceptedAnswers: [`${totalDocs}`],
        numericAnswer: { value: totalDocs, tolerance: 0.01 },
        modelAnswer: `${staff} × ${articles} = ${totalDocs} guides`,
        explanation: `Multiply ${staff} contributors by ${articles} guides/contributor = ${totalDocs}.`,
      });
    }

    case "LIS 213": {
      const tp = randInt(rng, 6, 42);
      const fp = randInt(rng, 2, 22);
      const fn = randInt(rng, 2, 20);
      const pPct = Number(((tp / (tp + fp)) * 100).toFixed(1));
      return buildApplication({
        topic: "Information Retrieval",
        difficulty: "medium",
        stem: `Retrieval Audit Problem: A library OPAC search returns ${tp} relevant and ${fp} irrelevant records while missing ${fn} relevant documents. Compute Precision percentage (1 d.p.).`,
        acceptedAnswers: [`${pPct}`, `${pPct}%`],
        numericAnswer: { value: pPct, tolerance: 0.2, unitAliases: ["%"] },
        modelAnswer: `Precision = ${tp} / (${tp} + ${fp}) × 100 = ${pPct}%`,
        explanation: `Precision ignores unretrieved items (${fn}) and computes ${tp} / ${tp + fp} = ${pPct}%.`,
      });
    }

    case "ENT 211": {
      const fc = randInt(rng, 10, 80) * 10000;
      const vc = randInt(rng, 5, 20) * 100;
      const margin = randInt(rng, 4, 25) * 100;
      const price = vc + margin;
      const targetProfit = randInt(rng, 5, 30) * 10000;
      const needed = Math.ceil((fc + targetProfit) / margin);
      return buildApplication({
        topic: "Break-Even & Profit Planning",
        difficulty: "medium",
        stem: `Venture Planning Problem: Fixed costs = ₦${fc.toLocaleString()}, price = ₦${price.toLocaleString()}/unit, variable cost = ₦${vc.toLocaleString()}/unit. Units needed for ₦${targetProfit.toLocaleString()} target profit?`,
        acceptedAnswers: [`${needed}`, `${needed} units`],
        numericAnswer: { value: needed, tolerance: 0.5, unitAliases: ["units", "unit"] },
        modelAnswer: `(${fc} + ${targetProfit}) / ${margin} = ${needed} units`,
        explanation: `Divide (FC + Target Profit) by contribution margin ₦${margin}.`,
      });
    }

    case "CSC 102": {
      const b1 = randInt(rng, 2, 12) * 3;
      const b2 = randInt(rng, 2, 12) * 3;
      const b3 = randInt(rng, 2, 12) * 3;
      const avgWait = Number(((b1 + (b1 + b2)) / 3).toFixed(2));
      return buildApplication({
        topic: "CPU Scheduling",
        difficulty: "medium",
        stem: `OS Scheduling Logic: Processes P1, P2, P3 arrive at t = 0 ms with bursts [${b1}, ${b2}, ${b3}] ms under FCFS (P1→P2→P3). Compute Average Waiting Time (ms).`,
        acceptedAnswers: [`${avgWait}`, `${avgWait} ms`, `${avgWait}ms`],
        numericAnswer: { value: avgWait, tolerance: 0.05, unitAliases: ["ms"] },
        modelAnswer: `(0 + ${b1} + ${b1 + b2}) / 3 = ${avgWait} ms`,
        explanation: `P1 waits 0 ms, P2 waits ${b1} ms, P3 waits ${b1 + b2} ms.`,
      });
    }

    case "CSC 202":
    case "IFT 212": {
      const hitPct = [80, 85, 90, 95][randInt(rng, 0, 3)];
      const tc = randInt(rng, 2, 10);
      const tm = randInt(rng, 40, 160);
      const h = hitPct / 100;
      const eat = Number((h * tc + (1 - h) * (tc + tm)).toFixed(2));
      return buildApplication({
        topic: "Cache & Memory Performance",
        difficulty: "hard",
        stem: `Hardware Cache Logic: An L1 cache has a ${hitPct}% hit rate, ${tc} ns hit time, and ${tm} ns main-memory penalty (${tc + tm} ns on miss). Compute Effective Access Time (ns).`,
        acceptedAnswers: [`${eat}`, `${eat} ns`],
        numericAnswer: { value: eat, tolerance: 0.05, unitAliases: ["ns"] },
        modelAnswer: `EAT = ${h}×${tc} + ${(1 - h).toFixed(2)}×${tc + tm} = ${eat} ns`,
        explanation: `Weighted hit/miss average equals ${eat} ns.`,
      });
    }

    case "COS 201":
    case "CSC 208": {
      const a = randInt(rng, 10, 48);
      const b = randInt(rng, 3, 9);
      const c = randInt(rng, 2, 12);
      const ans = Math.floor(a / b) * c + (a % b);
      return buildApplication({
        topic: "C++ Expression Tracing",
        difficulty: "medium",
        stem: `C++ Trace Problem: Given \`int a = ${a}, b = ${b};\`, compute the integer result of \`(a / b) * ${c} + (a % b)\`.`,
        acceptedAnswers: [`${ans}`],
        numericAnswer: { value: ans, tolerance: 0.01 },
        modelAnswer: `(${Math.floor(a / b)} × ${c}) + ${a % b} = ${ans}`,
        explanation: `Integer quotient ${Math.floor(a / b)} × ${c} plus remainder ${a % b} = ${ans}.`,
      });
    }

    case "COS 202": {
      const base = randInt(rng, 100, 950) * 16;
      const size = [2, 4, 8][randInt(rng, 0, 2)];
      const idx = randInt(rng, 4, 48);
      const addr = base + idx * size;
      return buildApplication({
        topic: "Arrays & Data Structures",
        difficulty: "medium",
        stem: `Data Structure Memory Logic: A contiguous 0-indexed Java/native int array of ${size}-byte slots starts at base ${base}. Compute address of element [${idx}].`,
        acceptedAnswers: [`${addr}`],
        numericAnswer: { value: addr, tolerance: 0.01 },
        modelAnswer: `${base} + (${idx} × ${size}) = ${addr}`,
        explanation: `Base address plus index × element width = ${addr}.`,
      });
    }

    case "COS 102": {
      const m = index % 3;
      if (m === 0) {
        const n = randInt(rng, 4, 180);
        const total = (n * (n + 1)) / 2;
        return buildApplication({
          topic: "Algorithm Step Analysis",
          difficulty: "medium",
          stem: `Algorithm Loop Count: Outer loop runs from i = 1 to ${n}, and inner loop runs j = 1 to i. How many total inner executions occur?`,
          acceptedAnswers: [`${total}`],
          numericAnswer: { value: total, tolerance: 0.01 },
          modelAnswer: `Σ_{i=1..${n}} i = ${n}(${n}+1)/2 = ${total}`,
          explanation: `Triangular sum n(n+1)/2 yields ${total}.`,
        });
      }
      if (m === 1) {
        const k = randInt(rng, 4, 20);
        const n = 2 ** k;
        return buildApplication({
          topic: "Searching Algorithms & Complexity",
          difficulty: "medium",
          stem: `Algorithm Complexity: Compute the maximum worst-case probe count ⌊log₂(n)⌋ + 1 for binary search in a sorted array of n = ${n.toLocaleString()} items.`,
          acceptedAnswers: [`${k + 1}`],
          numericAnswer: { value: k + 1, tolerance: 0.01 },
          modelAnswer: `⌊log₂(${n})⌋ + 1 = ${k} + 1 = ${k + 1}`,
          explanation: `Each probe halves the search window, needing at most ${k + 1} checks.`,
        });
      }
      const mult = randInt(rng, 2, 16);
      const n = randInt(rng, 5, 45);
      const sum = mult * ((n * (n + 1)) / 2);
      return buildApplication({
        topic: "Pseudocode & Loop Tracing",
        difficulty: "easy",
        stem: `Trace \`acc ← 0; for k ← 1 to ${n} do acc ← acc + ${mult}*k\`. Compute the final value of \`acc\`.`,
        acceptedAnswers: [`${sum}`],
        numericAnswer: { value: sum, tolerance: 0.01 },
        modelAnswer: `${mult} × ${n}(${n}+1)/2 = ${sum}`,
        explanation: `Arithmetic series sum yields ${sum}.`,
      });
    }

    case "CSC 203": {
      const x = randInt(rng, 0, 1);
      const y = randInt(rng, 0, 1);
      const z = randInt(rng, 0, 1);
      const k = randInt(rng, 1, 450);
      const f = x | (y & z);
      return buildApplication({
        topic: "Propositional Logic & Connectives",
        difficulty: "easy",
        stem: `Truth-Value Audit #${k}: Evaluate propositional formula P ∨ (Q ∧ R) for P = ${x}, Q = ${y}, R = ${z} (enter 0 or 1).`,
        acceptedAnswers: [`${f}`],
        numericAnswer: { value: f, tolerance: 0.01 },
        modelAnswer: `${x} OR (${y} AND ${z}) = ${f}`,
        explanation: `AND precedes OR: ${y} ∧ ${z} = ${y & z}; ${x} ∨ ${y & z} = ${f}.`,
      });
    }

    case "IFT 211": {
      const m = index % 2;
      if (m === 0) {
        const x = randInt(rng, 0, 1);
        const y = randInt(rng, 0, 1);
        const z = randInt(rng, 0, 1);
        const k = randInt(rng, 1, 450);
        const f = ((x & y) ^ 1) | z;
        return buildApplication({
          topic: "Combinational vs Sequential",
          difficulty: "medium",
          stem: `Combinational Circuit Lab #${k}: Evaluate Y = (A NAND B) OR C when A = ${x}, B = ${y}, C = ${z} (enter 0 or 1).`,
          acceptedAnswers: [`${f}`],
          numericAnswer: { value: f, tolerance: 0.01 },
          modelAnswer: `(${x} NAND ${y}) OR ${z} = ${(x & y) ^ 1} OR ${z} = ${f}`,
          explanation: `A NAND B = ${(x & y) ^ 1}, then OR with C = ${z} yields ${f}.`,
        });
      }
      const n = randInt(rng, 3, 18);
      const minterms = 2 ** n;
      return buildApplication({
        topic: "Karnaugh Maps (K-Maps)",
        difficulty: "easy",
        stem: `Digital Logic Sizing: Compute total minterms (2^n) for an ${n}-input combinational switching circuit.`,
        acceptedAnswers: [`${minterms}`],
        numericAnswer: { value: minterms, tolerance: 0.01 },
        modelAnswer: `2^${n} = ${minterms}`,
        explanation: `n Boolean inputs span 2^${n} = ${minterms} minterms.`,
      });
    }

    case "COS 101":
    case "IFT 205": {
      const kb = randInt(rng, 2, 120) * 4;
      const bytes = kb * 1024;
      return buildApplication({
        topic: "Digital Representation",
        difficulty: "easy",
        stem: `Storage Conversion Problem: Compute the exact byte count in ${kb} KiB (where 1 KiB = 1,024 bytes).`,
        acceptedAnswers: [`${bytes}`, `${bytes} bytes`],
        numericAnswer: { value: bytes, tolerance: 0.1, unitAliases: ["bytes", "b"] },
        modelAnswer: `${kb} × 1024 = ${bytes} bytes`,
        explanation: `Multiply ${kb} by 1024 to obtain ${bytes} bytes.`,
      });
    }

    case "CSC 206":
    case "IFT 203": {
      const w = randInt(rng, 120, 640);
      const p = randInt(rng, 6, 32);
      const b = randInt(rng, 1, 10);
      const width = w + 2 * p + 2 * b;
      return buildApplication({
        topic: "CSS Box Model",
        difficulty: "medium",
        stem: `Web Styling Calculation: A \`<div>\` uses \`width: ${w}px; padding: ${p}px; border: ${b}px solid;\` in standard content-box mode. Compute total pixel width.`,
        acceptedAnswers: [`${width}`, `${width}px`, `${width} px`],
        numericAnswer: { value: width, tolerance: 0.05, unitAliases: ["px"] },
        modelAnswer: `${w} + 2(${p}) + 2(${b}) = ${width} px`,
        explanation: `Width + left/right padding + left/right border = ${width}px.`,
      });
    }

    case "IFT 101":
    case "IFT 102":
    case "IFT 104":
    case "SEN 201": {
      const tasks = randInt(rng, 4, 24);
      const hrsEach = randInt(rng, 2, 12);
      const rate = randInt(rng, 2, 9) * 500;
      const cost = tasks * hrsEach * rate;
      return buildApplication({
        topic: courseCode === "SEN 201" ? "Effort Estimation" : "Systems Operations & Budgeting",
        difficulty: "easy",
        stem: `Applied Calculation (${courseCode}): Completing ${tasks} work packages at ${hrsEach} hours each with labour cost ₦${rate}/hour costs how much total?`,
        acceptedAnswers: [`${cost}`, `₦${cost}`],
        numericAnswer: { value: cost, tolerance: 0.5 },
        modelAnswer: `${tasks} × ${hrsEach} × ₦${rate} = ₦${cost.toLocaleString()}`,
        explanation: `Total cost = packages × hours × hourly rate = ₦${cost.toLocaleString()}.`,
      });
    }

    case "TCS 101":
    case "TCS 102": {
      const fileMB = randInt(rng, 5, 250) * 5;
      const speedMbps = [10, 20, 25, 40, 50, 100][randInt(rng, 0, 5)];
      const sec = Number(((fileMB * 8) / speedMbps).toFixed(2));
      return buildApplication({
        topic: "Transmission Time & Bandwidth",
        difficulty: "medium",
        stem: `Transmission Problem: Transferring a ${fileMB} MB payload over a ${speedMbps} Mbps link (1 B = 8 b) takes how many seconds?`,
        acceptedAnswers: [`${sec}`, `${sec} s`, `${sec} seconds`],
        numericAnswer: { value: sec, tolerance: 0.05, unitAliases: ["s", "sec", "seconds"] },
        modelAnswer: `(${fileMB} × 8) / ${speedMbps} = ${sec} s`,
        explanation: `Convert MB to Mb (×8) and divide by ${speedMbps} Mbps = ${sec} s.`,
      });
    }

    case "TCS 201": {
      const fmax = randInt(rng, 2, 85) * 250;
      const bits = [4, 6, 8][randInt(rng, 0, 2)];
      const rateKbps = (fmax * 2 * bits) / 1000;
      return buildApplication({
        topic: "Sampling & PCM Bit Rate",
        difficulty: "medium",
        stem: `Digital Comm Problem: An analog signal up to ${fmax.toLocaleString()} Hz is Nyquist-sampled (2·f_max) and quantized with ${bits} bits/sample. Compute PCM bit rate in kbps.`,
        acceptedAnswers: [`${rateKbps}`, `${rateKbps} kbps`],
        numericAnswer: { value: rateKbps, tolerance: 0.1, unitAliases: ["kbps"] },
        modelAnswer: `f_s = ${fmax * 2} Hz; Bit rate = ${fmax * 2} × ${bits} / 1000 = ${rateKbps} kbps`,
        explanation: `R_b = 2·f_max·n = ${rateKbps} kbps.`,
      });
    }

    case "TCS 203": {
      const g1 = randInt(rng, 8, 35);
      const loss = randInt(rng, 2, 16);
      const pOut = g1 - loss;
      return buildApplication({
        topic: "Transmission Link Budgets",
        difficulty: "medium",
        stem: `Transmission Gain Problem: A radio transmitter at +${g1} dBm passes through a feeder with ${loss} dB attenuation. Compute output power in dBm.`,
        acceptedAnswers: [`${pOut}`, `${pOut} dBm`],
        numericAnswer: { value: pOut, tolerance: 0.05, unitAliases: ["dbm"] },
        modelAnswer: `${g1} - ${loss} = ${pOut} dBm`,
        explanation: `Subtract cable loss in dB from source power in dBm (${pOut} dBm).`,
      });
    }

    case "TCS 205": {
      const m = index % 3;
      if (m === 0) {
        const neededHosts = randInt(rng, 6, 250);
        const hostBits = Math.ceil(Math.log2(neededHosts + 2));
        const prefix = 32 - hostBits;
        const usable = 2 ** hostBits - 2;
        return buildApplication({
          topic: "IP Subnet Design",
          difficulty: "medium",
          stem: `Subnet Design Problem: A campus VLAN requires at least ${neededHosts} usable IPv4 hosts with minimum address waste. How many usable hosts does that optimal /${prefix} subnet yield?`,
          acceptedAnswers: [`${usable}`, `${usable} hosts`],
          numericAnswer: { value: usable, tolerance: 0.01, unitAliases: ["hosts", "host"] },
          modelAnswer: `Smallest 2^${hostBits} - 2 >= ${neededHosts} provides ${usable} hosts (/${prefix}).`,
          explanation: `Choose smallest h = ${hostBits} giving 2^h - 2 >= ${neededHosts} → ${usable} hosts.`,
        });
      }
      if (m === 1) {
        const mb = randInt(rng, 8, 240) * 5;
        const mbps = [10, 20, 40, 50, 100][randInt(rng, 0, 4)];
        const secs = Number(((mb * 8) / mbps).toFixed(2));
        return buildApplication({
          topic: "Data Throughput & Bandwidth",
          difficulty: "medium",
          stem: `Enterprise Trunk Problem: Transferring ${mb} MB over a ${mbps} Mbps backbone takes how many seconds (serialization)?`,
          acceptedAnswers: [`${secs}`, `${secs} s`],
          numericAnswer: { value: secs, tolerance: 0.05, unitAliases: ["s", "sec", "seconds"] },
          modelAnswer: `(${mb} × 8) / ${mbps} = ${secs} s`,
          explanation: `Convert MB to Mb (×8) and divide by ${mbps} Mbps = ${secs} s.`,
        });
      }
      const subBits = randInt(rng, 1, 6);
      const count = 2 ** subBits;
      const netIdx = randInt(rng, 1, 200);
      return buildApplication({
        topic: "IP Subnetting & Routing",
        difficulty: "easy",
        stem: `Subnet Partitioning: Borrowing ${subBits} host bits inside 192.168.${netIdx}.0/24 partitions the block into how many equal smaller subnets?`,
        acceptedAnswers: [`${count}`],
        numericAnswer: { value: count, tolerance: 0.01 },
        modelAnswer: `2^${subBits} = ${count} subnets`,
        explanation: `Borrowing s = ${subBits} bits creates 2^${subBits} = ${count} subnets.`,
      });
    }

    case "MCM 201": {
      const contexts = [
        "newsroom editorial committee",
        "campus radio production crew",
        "advertising agency pitch team",
        "PR crisis task force",
        "documentary film unit",
        "faculty publication board",
        "community media NGO team",
        "corporate communications panel",
      ];
      const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
      const m = index % 4;
      if (m === 0) {
        const total = randInt(rng, 7, 51);
        const minMaj = Math.floor(total / 2) + 1;
        return buildApplication({
          topic: "Decision Making & Decision Rules",
          difficulty: "easy",
          stem: `Decision-Rule Application: A ${total}-member ${ctx} uses the simple Majority Rule to approve a broadcast schedule. Compute the minimum number of affirmative votes required.`,
          acceptedAnswers: [`${minMaj}`, `${minMaj} votes`],
          numericAnswer: { value: minMaj, tolerance: 0.01, unitAliases: ["votes", "vote"] },
          modelAnswer: `floor(${total}/2) + 1 = ${minMaj} votes`,
          explanation: `Majority Rule requires more than half (>50%) of the ${total} members: ${minMaj} votes.`,
        });
      }
      if (m === 1) {
        const n = randInt(rng, 3, 20);
        const links = (n * (n - 1)) / 2;
        return buildApplication({
          topic: "Elements & Structure of Group Communication",
          difficulty: "medium",
          stem: `Network Complexity Application: A decentralized ${ctx} has ${n} active participants communicating directly with one another. Compute the total number of unique two-way dyadic channels n(n−1)/2.`,
          acceptedAnswers: [`${links}`, `${links} channels`, `${links} links`],
          numericAnswer: { value: links, tolerance: 0.01, unitAliases: ["channels", "channel", "links", "link"] },
          modelAnswer: `${n}(${n} − 1) / 2 = ${links} channels`,
          explanation: `In a fully connected decentralized group of ${n} members, pairwise links = ${n}(${n - 1})/2 = ${links}.`,
        });
      }
      if (m === 2) {
        const days = randInt(rng, 5, 30) * 2;
        const midDay = days / 2;
        return buildApplication({
          topic: "Group Formation & Development Models",
          difficulty: "easy",
          stem: `Gersick Timeline Application: A temporary ${ctx} is given exactly ${days} days to deliver a campaign. According to Connie Gersick's Punctuated Equilibrium Model, on which day should the Midpoint Transition occur?`,
          acceptedAnswers: [`${midDay}`, `day ${midDay}`],
          numericAnswer: { value: midDay, tolerance: 0.01, unitAliases: ["days", "day"] },
          modelAnswer: `${days} / 2 = Day ${midDay}`,
          explanation: `Gersick's Midpoint Transition occurs halfway through the group's timeline: ${days} / 2 = Day ${midDay}.`,
        });
      }
      const scenarios: [string, string, string[], string, string][] = [
        ["Decision Rule Diagnosis", `Applied Scenario: A large ${ctx} of 30 members must quickly vote on a routine meeting time. Which decision rule (consensus, majority, or expert) fits best?`, ["Majority", "Majority rule"], "Majority Rule", "Majority Rule is fast, efficient, and well-suited to large groups making routine or time-sensitive decisions."],
        ["Decision Rule Diagnosis", `Applied Scenario: A ${ctx} faces a highly technical broadcast licensing compliance question where accuracy matters more than broad participation. Which decision rule (consensus, majority, or expert) fits best?`, ["Expert", "Expert rule", "Expert decision rule"], "Expert Decision Rule", "Expert Decision Rule relies on the member with specialized knowledge when technical accuracy is paramount."],
        ["Decision Rule Diagnosis", `Applied Scenario: A small ${ctx} with high mutual trust is adopting a binding multi-year editorial charter requiring full buy-in. Which decision rule (consensus, majority, or expert) fits best?`, ["Consensus", "Consensus decision-making", "Consensus rule"], "Consensus Decision-Making", "Consensus secures high commitment and unity for important long-term decisions."],
        ["Conflict Style Diagnosis", `Applied Scenario: Two editors in a ${ctx} face a complex, long-term workflow problem requiring creativity and full commitment. Which Thomas–Kilmann conflict style fits best?`, ["Collaborating", "Collaborating (Problem-Solving)", "Problem-solving"], "Collaborating", "Collaborating seeks a creative win-win solution for complex, long-term issues."],
        ["Conflict Style Diagnosis", `Applied Scenario: During a live broadcast emergency, a producer in a ${ctx} must enforce safety and ethics immediately. Which Thomas–Kilmann conflict style is appropriate?`, ["Competing", "Forcing", "Competing (Forcing)"], "Competing (Forcing)", "Competing is appropriate in emergencies or when defending vital principles."],
        ["Conflict Style Diagnosis", `Applied Scenario: Two members of a ${ctx} clash over a trivial seating preference while tempers are momentarily high. Which Thomas–Kilmann style lets emotions cool down?`, ["Avoiding", "Avoid"], "Avoiding", "Avoiding is useful when the issue is trivial or emotions need time to cool down."],
      ];
      const [topic, stem, ans, model, exp] = scenarios[randInt(rng, 0, scenarios.length - 1)];
      return buildApplication({
        topic,
        difficulty: "medium",
        stem,
        acceptedAnswers: ans,
        modelAnswer: model,
        explanation: exp,
        placeholder: "Enter the applicable decision rule or conflict style...",
        hint: "Enter the single best decision rule or Thomas–Kilmann style (e.g. Majority, Consensus, Expert, Collaborating).",
      });
    }

    default:
      return buildApplication({
        topic: "Applied Problem Solving",
        difficulty: "medium",
        stem: `Compute 2^${(index % 8) + 2} for ${courseCode}.`,
        acceptedAnswers: [`${2 ** ((index % 8) + 2)}`],
        numericAnswer: { value: 2 ** ((index % 8) + 2), tolerance: 0.01 },
        modelAnswer: `${2 ** ((index % 8) + 2)}`,
        explanation: "Evaluate power of 2.",
      });
  }
}

/* -------------------------------------------------------------------------- */
/*  STRICTLY COURSE-SCOPED ORDERING GENERATORS                                */
/* -------------------------------------------------------------------------- */

interface OrderingSeed {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  steps: string[];
  exp: string;
  courses: string[];
}

const CURATED_SEQUENCES: OrderingSeed[] = [
  {
    topic: "Instruction Cycle",
    difficulty: "easy",
    stem: "Arrange the fundamental CPU Fetch-Decode-Execute stages in proper chronological order:",
    steps: [
      "Fetch instruction from memory using Program Counter",
      "Increment Program Counter and place instruction in IR",
      "Control Unit decodes opcode and operands",
      "ALU executes operation or reads/writes memory",
      "Write result back into register or memory",
    ],
    exp: "Fetch → Increment/IR → Decode → Execute → Write-back.",
    courses: ["COS 101", "IFT 212"],
  },
  {
    topic: "Memory Hierarchy",
    difficulty: "easy",
    stem: "Order these memory tiers from FASTEST (top) to SLOWEST (bottom) access latency:",
    steps: [
      "CPU Registers",
      "L1 / L2 SRAM Cache",
      "Main Memory (DRAM)",
      "NVMe Solid State Drive (SSD)",
      "Magnetic Hard Disk / Tape Archive",
    ],
    exp: "Speed decreases down Registers → Cache → RAM → SSD → HDD/Tape.",
    courses: ["COS 101", "CSC 202", "IFT 212"],
  },
  {
    topic: "OSI Reference Model",
    difficulty: "medium",
    stem: "Arrange these OSI network layers from Layer 1 (Physical, top) up to Layer 5 (Session, bottom):",
    steps: [
      "Layer 1: Physical Layer (bits on wire)",
      "Layer 2: Data Link Layer (MAC frames)",
      "Layer 3: Network Layer (IP packets & routing)",
      "Layer 4: Transport Layer (TCP/UDP segments)",
      "Layer 5: Session Layer (dialogue control)",
    ],
    exp: "Physical → Data Link → Network → Transport → Session.",
    courses: ["TCS 102", "TCS 201", "TCS 205"],
  },
  {
    topic: "Program Development Life Cycle (PDLC)",
    difficulty: "medium",
    stem: "Arrange the Program Development Life Cycle stages in their proper engineering sequence:",
    steps: [
      "Problem Definition and Specification",
      "Program Analysis and Algorithm Design",
      "Coding in Target Language (e.g., C++)",
      "Testing and Debugging",
      "Documentation and Maintenance",
    ],
    exp: "PDLC flows Problem Definition → Design → Coding → Testing → Documentation & Maintenance.",
    courses: ["COS 102", "COS 201"],
  },
  {
    topic: "Software Development Lifecycle",
    difficulty: "easy",
    stem: "Arrange the classic Waterfall SDLC phases in sequential execution order:",
    steps: [
      "Requirements Gathering & Analysis",
      "System & Architecture Design",
      "Implementation (Coding)",
      "Verification & Testing",
      "Deployment & Maintenance",
    ],
    exp: "Requirements → Design → Implementation → Testing → Deployment/Maintenance.",
    courses: ["SEN 201", "IFT 205"],
  },
  {
    topic: "Event Propagation & DOM Flow",
    difficulty: "medium",
    stem: "Order the phases of standard W3C / DOM Event Propagation from outer root dispatch to completion:",
    steps: [
      "Capture phase descends from Window/Document toward parent",
      "Target phase fires listener directly on target element",
      "Bubble phase ascends from target back through ancestors",
      "Root/Document handlers complete cleanup",
    ],
    exp: "Capture phase → Target phase → Bubbling phase.",
    courses: ["IFT 203"],
  },
  {
    topic: "HTTP & Web Request Flow",
    difficulty: "medium",
    stem: "Order the steps when a browser loads a new HTTPS web page from start (top) to render (bottom):",
    steps: [
      "DNS resolves domain name to IP address",
      "TCP 3-way handshake and TLS negotiation complete",
      "Browser sends HTTP GET request to server",
      "Server returns HTML document response",
      "Browser parses DOM/CSSOM and renders page",
    ],
    exp: "DNS → TCP/TLS → HTTP Request → HTML Response → DOM Render.",
    courses: ["IFT 203", "CSC 206"],
  },
  {
    topic: "Asymptotic Complexity",
    difficulty: "easy",
    stem: "Order these Big-O time complexities from MOST EFFICIENT (top) to LEAST EFFICIENT (bottom):",
    steps: [
      "O(1) — Constant time",
      "O(log n) — Logarithmic time",
      "O(n) — Linear time",
      "O(n log n) — Linearithmic time",
      "O(n²) — Quadratic time",
    ],
    exp: "O(1) < O(log n) < O(n) < O(n log n) < O(n²).",
    courses: ["COS 102", "COS 202"],
  },
  {
    topic: "Matrix Inversion Workflow",
    difficulty: "medium",
    stem: "Arrange the steps to compute A⁻¹ using the determinant and adjugate method:",
    steps: [
      "Compute determinant det(A) and confirm det(A) ≠ 0",
      "Compute matrix of minors",
      "Apply alternating cofactor signs",
      "Transpose cofactor matrix to obtain adj(A)",
      "Divide adj(A) by det(A)",
    ],
    exp: "Determinant → Minors → Cofactors → Adjugate → Divide by det(A).",
    courses: ["TCS 207", "MTH 114"],
  },
  {
    topic: "Statistical Data Workflow",
    difficulty: "medium",
    stem: "Arrange the classical stages of a descriptive statistical study in chronological order:",
    steps: [
      "Define population and sampling frame",
      "Collect raw measurements using questionnaires/observation",
      "Organize observations into frequency tables & intervals",
      "Compute summary measures (mean, median, variance)",
      "Present visual charts (ogive, histogram) and interpret",
    ],
    exp: "Frame → Collect → Tabulate → Summarize → Present.",
    courses: ["STA 111", "STA 112"],
  },
  {
    topic: "Electromagnetic Spectrum",
    difficulty: "easy",
    stem: "Order these EM radiation bands from LOWEST frequency (top) to HIGHEST frequency (bottom):",
    steps: [
      "Radio Waves",
      "Microwaves",
      "Infrared Radiation",
      "Visible Light",
      "X-Rays & Gamma Rays",
    ],
    exp: "Radio → Microwave → Infrared → Visible → X-Ray/Gamma.",
    courses: ["PHY 102", "PHY 108", "TCS 203"],
  },
  {
    topic: "Cell Division (Mitosis)",
    difficulty: "easy",
    stem: "Arrange the phases of eukaryotic mitosis in chronological sequence:",
    steps: [
      "Prophase (chromatin condenses, spindle forms)",
      "Metaphase (chromosomes align at equator)",
      "Anaphase (sister chromatids separate)",
      "Telophase (nuclear envelopes reform)",
      "Cytokinesis (cytoplasm divides)",
    ],
    exp: "PMAT-C: Prophase → Metaphase → Anaphase → Telophase → Cytokinesis.",
    courses: ["BIO 101"],
  },
  {
    topic: "Knowledge Management (SECI)",
    difficulty: "medium",
    stem: "Arrange the four modes of Nonaka & Takeuchi's SECI Knowledge Spiral in sequence:",
    steps: [
      "Socialization (tacit to tacit via shared experience)",
      "Externalization (tacit to explicit via documentation)",
      "Combination (explicit to explicit via systematizing)",
      "Internalization (explicit back to tacit via practice)",
    ],
    exp: "Socialization → Externalization → Combination → Internalization.",
    courses: ["LIS 201"],
  },
  {
    topic: "Library Acquisition & Processing",
    difficulty: "easy",
    stem: "Arrange the technical services workflow for adding a new book to a library collection:",
    steps: [
      "Selection and Acquisition ordering",
      "Receiving, Invoice Verification, and Accessioning",
      "Cataloging and Subject Classification (DDC/LC)",
      "Physical Processing (spine label, stamp, barcode)",
      "Shelving and OPAC visibility",
    ],
    exp: "Acquisition → Accessioning → Cataloging → Processing → Shelving.",
    courses: ["LIS 213"],
  },
  {
    topic: "Venture Launch Workflow",
    difficulty: "easy",
    stem: "Order the entrepreneurial venture creation phases from ideation (top) to growth (bottom):",
    steps: [
      "Opportunity spotting and customer discovery",
      "Feasibility analysis and business model design",
      "Minimum Viable Product (MVP) prototyping",
      "Market launch and initial sales",
      "Scaling operations and financial optimization",
    ],
    exp: "Discovery → Feasibility → MVP → Launch → Scale.",
    courses: ["ENT 211"],
  },
  {
    topic: "Tuckman's Group Formation Stages",
    difficulty: "easy",
    stem: "Arrange Bruce Tuckman's five stages of group formation in their proper sequential order (first to final):",
    steps: [
      "Forming (exploring purpose, unclear roles)",
      "Storming (conflict, power struggles, role competition)",
      "Norming (rules agreed, trust and cohesion grow)",
      "Performing (fully functional, high productivity)",
      "Adjourning (tasks conclude, group disbands)",
    ],
    exp: "Tuckman's stages progress: Forming → Storming → Norming → Performing → Adjourning.",
    courses: ["MCM 201"],
  },
  {
    topic: "Fisher's Model of Decision Emergence",
    difficulty: "easy",
    stem: "Order the four phases of Fisher's Model of Decision Emergence from first (top) to last (bottom):",
    steps: [
      "Orientation (members acquaint and surface the problem)",
      "Conflict (debate and disagreement over solutions)",
      "Emergence (consensus begins forming)",
      "Reinforcement (final decision supported and acted upon)",
    ],
    exp: "Fisher's Decision Emergence phases: Orientation → Conflict → Emergence → Reinforcement.",
    courses: ["MCM 201"],
  },
  {
    topic: "Tubbs' Small Group Theory",
    difficulty: "easy",
    stem: "Arrange the four phases of Tubbs' Theory of Small Group Communication in sequence:",
    steps: [
      "Orientation",
      "Conflict",
      "Consensus",
      "Closure",
    ],
    exp: "Tubbs' 4 phases progress: Orientation → Conflict → Consensus → Closure.",
    courses: ["MCM 201"],
  },
  {
    topic: "Wheelan's Integrated Model (IMGD)",
    difficulty: "medium",
    stem: "Order Susan Wheelan's five stages of the Integrated Model of Group Development (IMGD) from Stage 1 to Stage 5:",
    steps: [
      "Stage 1: Dependency and Inclusion",
      "Stage 2: Counter-dependency and Fight",
      "Stage 3: Trust and Structure",
      "Stage 4: Productivity and Work",
      "Stage 5: Termination",
    ],
    exp: "Wheelan IMGD progresses: Dependency & Inclusion → Counter-dependency & Fight → Trust & Structure → Productivity & Work → Termination.",
    courses: ["MCM 201"],
  },
  {
    topic: "Group Problem Solving",
    difficulty: "medium",
    stem: "Arrange the 6 steps of the Standard Group Problem-Solving Model from Step 1 (top) to Step 6 (bottom):",
    steps: [
      "Identify and Define the Problem",
      "Analyze the Problem",
      "Generate Possible Solutions",
      "Evaluate and Select the Best Solution",
      "Implement the Solution",
      "Follow-Up and Evaluate Results",
    ],
    exp: "Standard model: Define → Analyze → Generate Solutions → Evaluate & Select → Implement → Follow-Up & Evaluate.",
    courses: ["MCM 201"],
  },
  {
    topic: "Gersick's Punctuated Equilibrium",
    difficulty: "medium",
    stem: "Order the key developmental sequence in Connie Gersick's Punctuated Equilibrium Model:",
    steps: [
      "Initial orientation and setting early norms",
      "Phase 1 inertia with slow, predictable progress",
      "Midpoint Transition and reassessment of goals and strategies",
      "Phase 2 acceleration and rapid reorganization",
      "Task completion and disbandment",
    ],
    exp: "Gersick's model moves: Early norms → Phase 1 inertia → Midpoint Transition → Phase 2 acceleration → Completion.",
    courses: ["MCM 201"],
  },
  {
    topic: "McGrath's TIP Theory",
    difficulty: "medium",
    stem: "Order Joseph McGrath's four TIP Theory performance modes from initial planning (top) to task completion (bottom):",
    steps: [
      "Inception activities (goal setting and direction)",
      "Problem-solving activities (generating solutions)",
      "Conflict resolution activities (managing disagreements)",
      "Execution activities (completing tasks efficiently)",
    ],
    exp: "McGrath's 4 modes (though non-linear in practice) flow logically: Inception → Problem-solving → Conflict resolution → Execution.",
    courses: ["MCM 201"],
  },
  {
    topic: "Functional Theory",
    difficulty: "medium",
    stem: "Order the five decision-making functions emphasized by Functional Theory in group communication:",
    steps: [
      "Problem analysis",
      "Goal setting",
      "Identification of alternatives",
      "Evaluation of positive and negative consequences",
      "Selecting the optimal alternative",
    ],
    exp: "Functional Theory tracks: Problem analysis → Goal setting → Identify alternatives → Evaluate consequences → Select optimal alternative.",
    courses: ["MCM 201"],
  },
];

function uniqueSortedInts(rng: () => number, count: number, min: number, max: number): number[] {
  const s = new Set<number>();
  while (s.size < count) s.add(randInt(rng, min, max));
  return [...s].sort((a, b) => a - b);
}

function generateParametricOrdering(
  courseCode: string,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  const matchingSeqs = CURATED_SEQUENCES.filter((s) => s.courses.includes(courseCode));
  if (matchingSeqs.length > 0 && index < matchingSeqs.length * 3 && index % 3 === 0) {
    const pick = matchingSeqs[Math.floor(index / 3) % matchingSeqs.length];
    return buildOrdering({
      topic: pick.topic,
      difficulty: pick.difficulty,
      stem: pick.stem,
      orderedSteps: pick.steps,
      explanation: pick.exp,
      rng,
    });
  }

  switch (courseCode) {
    case "LIS 213": {
      const start = randInt(rng, 100, 880);
      const nums: number[] = [];
      let cur = start + randInt(rng, 1, 9);
      for (let i = 0; i < 5; i++) {
        cur += randInt(rng, 1, 12);
        nums.push(cur);
      }
      const ordered = nums.map((n) => `${n}.${randInt(rng, 10, 95)} ENG`);
      return buildOrdering({
        topic: "Library Shelving Order",
        difficulty: "easy",
        stem: "Arrange these Dewey Decimal call numbers ({ITEMS}) in proper LEFT-TO-RIGHT shelving order:",
        orderedSteps: ordered,
        explanation: `Call numbers shelve numerically ascending: ${ordered.join(" → ")}.`,
        rng,
      });
    }

    case "LIS 201": {
      const counts = uniqueSortedInts(rng, 5, 5, 250);
      const ordered = counts.map((n) => `${n} codified articles`);
      return buildOrdering({
        topic: "Knowledge Base Growth",
        difficulty: "easy",
        stem: "Order these organizational KM repository snapshots ({ITEMS}) from SMALLEST (top) to LARGEST (bottom):",
        orderedSteps: ordered,
        explanation: `Ascending repository size: ${ordered.join(" < ")}.`,
        rng,
      });
    }

    case "BIO 101": {
      const startPop = randInt(rng, 4, 30) * 10;
      const ordered = [0, 1, 2, 3, 4].map((gen) => `${startPop * 2 ** gen} cells`);
      return buildOrdering({
        topic: "Microbial Growth Sequence",
        difficulty: "easy",
        stem: "Order these bacterial culture counts ({ITEMS}) from INITIAL generation (top) to FIFTH generation (bottom):",
        orderedSteps: ordered,
        explanation: `Binary fission doubles population each step: ${ordered.join(" → ")}.`,
        rng,
      });
    }

    case "ENT 211": {
      const sorted = uniqueSortedInts(rng, 5, 10, 350).map((n) => `₦${(n * 1000).toLocaleString()}`);
      return buildOrdering({
        topic: "Venture Revenue Ordering",
        difficulty: "easy",
        stem: "Order these quarterly startup revenue figures ({ITEMS}) from LOWEST (top) to HIGHEST (bottom):",
        orderedSteps: sorted,
        explanation: `Ascending revenue figures: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "PHY 101": {
      const sorted = uniqueSortedInts(rng, 5, 10, 500).map((n) => `${n} N`);
      return buildOrdering({
        topic: "Newtonian Mechanics",
        difficulty: "easy",
        stem: "Arrange these net mechanical forces ({ITEMS}) from SMALLEST magnitude (top) to LARGEST magnitude (bottom):",
        orderedSteps: sorted,
        explanation: `Ascending force magnitude: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "PHY 102": {
      const sorted = uniqueSortedInts(rng, 5, 5, 500).map((n) => `${n} Ω`);
      return buildOrdering({
        topic: "Electrical Resistance Ordering",
        difficulty: "easy",
        stem: "Order these measured resistor values ({ITEMS}) from LOWEST resistance (top) to HIGHEST resistance (bottom):",
        orderedSteps: sorted,
        explanation: `Ascending ohmic values: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "PHY 107": {
      const sorted = uniqueSortedInts(rng, 5, 10, 200).map((n) => `${(n / 10).toFixed(1)} cm`);
      return buildOrdering({
        topic: "Practical Measurement Ordering",
        difficulty: "easy",
        stem: "Arrange these measured spring extensions ({ITEMS}) from SHORTEST (top) to LONGEST (bottom):",
        orderedSteps: sorted,
        explanation: `Ascending extension lengths: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "PHY 108": {
      const sorted = uniqueSortedInts(rng, 5, 10, 120).map((n) => `${n} cm`);
      return buildOrdering({
        topic: "Thin Lenses & Optics",
        difficulty: "easy",
        stem: "Order these converging lens focal lengths ({ITEMS}) from STRONGEST refractive power (shortest f, top) to WEAKEST power (longest f, bottom):",
        orderedSteps: sorted,
        explanation: `Smaller focal length means stronger lens power (P = 1/f): ${sorted.join(" → ")}.`,
        rng,
      });
    }

    case "STA 111":
    case "STA 112": {
      const sorted = uniqueSortedInts(rng, 5, 10, 99);
      const isProb = courseCode === "STA 112";
      const orderedSteps = isProb ? sorted.map((v) => `${(v / 100).toFixed(2)}`) : sorted.map((v) => `${v}`);
      return buildOrdering({
        topic: isProb ? "Probability Magnitude Ordering" : "Order Statistics",
        difficulty: "easy",
        stem: isProb
          ? "Arrange these event probabilities ({ITEMS}) from LEAST LIKELY (top) to MOST LIKELY (bottom):"
          : "Sort these sample observations ({ITEMS}) into ASCENDING rank order:",
        orderedSteps,
        explanation: `Strictly ascending: ${orderedSteps.join(" < ")}.`,
        rng,
      });
    }

    case "MTH 101":
    case "MTH 102":
    case "MTH 103":
    case "MTH 114":
    case "MTH 201":
    case "MTH 202":
    case "TCS 207": {
      const sorted = uniqueSortedInts(rng, 5, 12, 950).map((n) => `${n}`);
      return buildOrdering({
        topic: "Quantitative Ordering",
        difficulty: "easy",
        stem: "Arrange these computed numerical values ({ITEMS}) in strictly ASCENDING order from smallest (top) to largest (bottom):",
        orderedSteps: sorted,
        explanation: `Strictly ascending order: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "COS 101":
    case "IFT 211":
    case "IFT 212":
    case "CSC 203": {
      const sorted = uniqueSortedInts(rng, 5, 12, 950);
      const orderedSteps = sorted.map((n) => `${n.toString(2)}₂`);
      return buildOrdering({
        topic: "Binary Magnitude Ordering",
        difficulty: "medium",
        stem: "Arrange these unsigned binary quantities ({ITEMS}) in strictly ASCENDING order (smallest value first):",
        orderedSteps,
        explanation: `Decimal equivalents ascend: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "TCS 201":
    case "TCS 203":
    case "TCS 205":
    case "TCS 101":
    case "TCS 102": {
      const sorted = uniqueSortedInts(rng, 5, 10, 900).map((n) => `${n} kbps`);
      return buildOrdering({
        topic: "Telecom Data Rate Ordering",
        difficulty: "easy",
        stem: "Order these link transmission rates ({ITEMS}) from SLOWEST (top) to FASTEST (bottom):",
        orderedSteps: sorted,
        explanation: `Ascending throughput rates: ${sorted.join(" < ")}.`,
        rng,
      });
    }

    case "MCM 201": {
      const mcmContexts = [
        "a newsroom team",
        "a PR crisis committee",
        "a radio crew",
        "an ad pitch group",
        "a documentary team",
        "a study circle",
        "a community media NGO",
        "an editorial board",
      ];
      const ctx = mcmContexts[randInt(rng, 0, mcmContexts.length - 1)];
      const m = index % 3;
      if (m === 0 && matchingSeqs.length > 0) {
        const pick = matchingSeqs[randInt(rng, 0, matchingSeqs.length - 1)];
        return buildOrdering({
          topic: pick.topic,
          difficulty: pick.difficulty,
          stem: `Context (${ctx}): ${pick.stem}`,
          orderedSteps: pick.steps,
          explanation: pick.exp,
          rng,
        });
      }
      if (m === 1) {
        const startWeeks = uniqueSortedInts(rng, 4, 2, 24).map((w) => w * 2);
        const ordered = startWeeks.map((w) => `${w}-week project (Midpoint at Week ${w / 2})`);
        return buildOrdering({
          topic: "Gersick's Punctuated Equilibrium",
          difficulty: "easy",
          stem: `Arrange these temporary ${ctx} timelines ({ITEMS}) from EARLIEST Midpoint Transition (top) to LATEST Midpoint Transition (bottom):`,
          orderedSteps: ordered,
          explanation: `Midpoint Transition scales as half of total project duration: ${ordered.join(" → ")}.`,
          rng,
        });
      }
      const sizes = uniqueSortedInts(rng, 5, 3, 45);
      const ordered = sizes.map((n) => `${n}-member group (Majority = ${Math.floor(n / 2) + 1})`);
      return buildOrdering({
        topic: "Decision Rules & Group Size",
        difficulty: "easy",
        stem: `Order these ${ctx} sizes ({ITEMS}) from SMALLEST majority threshold (top) to LARGEST majority threshold (bottom):`,
        orderedSteps: ordered,
        explanation: `Larger groups require higher majority thresholds: ${ordered.join(" < ")}.`,
        rng,
      });
    }

    default: {
      // COS 102, CSC 102, COS 201, COS 202, CSC 202, CSC 206, CSC 208, IFT 101/102/104/203/205, SEN 201
      const base = randInt(rng, 2, 5);
      const pStart = randInt(rng, 1, 4);
      const sorted = uniqueSortedInts(rng, 5, pStart + 1, pStart + 25);
      const orderedSteps = sorted.map((v) => `${v * base} ms`);
      return buildOrdering({
        topic: "Execution Latency Ordering",
        difficulty: "easy",
        stem: "Arrange these measured execution timings ({ITEMS}) from FASTEST (lowest latency, top) to SLOWEST (bottom):",
        orderedSteps,
        explanation: `Latency ascends: ${orderedSteps.join(" < ")}.`,
        rng,
      });
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  STRICTLY COURSE-SCOPED THEORY QUESTIONS (ZERO OVERLAP, NO REPHRASINGS)    */
/* -------------------------------------------------------------------------- */

interface TheorySeed {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  modelAnswer: string;
  concepts?: RubricConceptGroup[];
  examples?: RubricConceptGroup[];
  minExamples?: number;
  courses: string[];
}

const THEORY_BANK: TheorySeed[] = [
  {
    topic: "Operating Systems",
    difficulty: "medium",
    stem: "Define an Operating System and state any two core functions it performs for a computer.",
    modelAnswer:
      "An Operating System (OS) is system software that acts as an intermediary between computer hardware and users/application programs, managing CPU scheduling, memory allocation, file systems, and I/O devices.",
    concepts: [
      { label: "System software / intermediary", aliases: ["system software", "software", "interface", "intermediary", "program"] },
      { label: "Hardware / resource management", aliases: ["hardware", "resource", "cpu", "memory", "ram", "device"] },
      { label: "Controls / allocates / manages", aliases: ["manage", "control", "allocate", "schedule", "coordinate", "run application"] },
    ],
    courses: ["CSC 102"],
  },
  {
    topic: "Secondary Storage",
    difficulty: "easy",
    stem: "List any 5 examples of non-volatile secondary storage media or devices used with computers.",
    modelAnswer:
      "Hard Disk Drive (HDD), Solid State Drive (SSD / NVMe), USB Flash Drive, Optical Disc (CD/DVD), SD Memory Card, and Magnetic Tape.",
    examples: [
      { label: "Hard Disk Drive (HDD)", aliases: ["hard disk", "hdd", "hard drive", "magnetic disk"] },
      { label: "Solid State Drive (SSD)", aliases: ["solid state", "ssd", "nvme", "m2 drive"] },
      { label: "USB Flash Drive", aliases: ["flash drive", "usb", "pen drive", "thumb drive"] },
      { label: "Memory / SD Card", aliases: ["sd card", "memory card", "microsd"] },
      { label: "Optical Disc (CD/DVD)", aliases: ["cd", "dvd", "compact disc", "optical disc", "bluray"] },
      { label: "Magnetic Tape", aliases: ["magnetic tape", "tape drive", "tape"] },
    ],
    minExamples: 5,
    courses: ["COS 101", "CSC 202", "IFT 212", "IFT 205"],
  },
  {
    topic: "Input & Output Devices",
    difficulty: "easy",
    stem: "Give 5 examples of computer input devices used to enter data or commands into a system.",
    modelAnswer:
      "Keyboard, Mouse, Scanner, Microphone, Webcam/Camera, Joystick, Touchpad, and Barcode Reader.",
    examples: [
      { label: "Keyboard", aliases: ["keyboard", "keypad"] },
      { label: "Mouse / Touchpad", aliases: ["mouse", "trackball", "touchpad"] },
      { label: "Scanner / Barcode Reader", aliases: ["scanner", "ocr", "omr", "barcode reader"] },
      { label: "Microphone", aliases: ["microphone", "mic"] },
      { label: "Webcam / Camera", aliases: ["webcam", "camera"] },
      { label: "Joystick / Touchscreen", aliases: ["joystick", "gamepad", "touchscreen", "stylus"] },
    ],
    minExamples: 5,
    courses: ["COS 101", "CSC 202", "IFT 205"],
  },
  {
    topic: "OOP Principles",
    difficulty: "medium",
    stem: "Define Polymorphism in Object-Oriented Programming and explain why it is useful in software design.",
    modelAnswer:
      "Polymorphism means 'many forms': the ability of objects of different subclasses to respond differently to the same method call (via overriding or overloading), improving extensibility and reuse.",
    concepts: [
      { label: "Many forms / same interface, different behavior", aliases: ["many form", "same method", "different behavior", "override", "overload", "multiple form"] },
      { label: "Classes / subclasses / inheritance", aliases: ["object", "class", "subclass", "parent", "inherit", "interface"] },
      { label: "Extensibility / reuse", aliases: ["reus", "extensib", "flexib", "maintain"] },
    ],
    courses: ["COS 202", "COS 201"],
  },
  {
    topic: "OOP Pillars",
    difficulty: "easy",
    stem: "List the 4 fundamental pillars of Object-Oriented Programming (OOP).",
    modelAnswer: "Encapsulation, Abstraction, Inheritance, and Polymorphism.",
    examples: [
      { label: "Encapsulation", aliases: ["encapsulation", "data hiding"] },
      { label: "Abstraction", aliases: ["abstraction"] },
      { label: "Inheritance", aliases: ["inheritance", "extends"] },
      { label: "Polymorphism", aliases: ["polymorphism"] },
    ],
    minExamples: 4,
    courses: ["COS 202", "COS 201"],
  },
  {
    topic: "C++ Pass-by-Reference & Scope",
    difficulty: "medium",
    stem: "Distinguish between Pass-by-Value and Pass-by-Reference (`&`) in C++ functions and explain when each should be used.",
    modelAnswer:
      "Pass-by-value copies the argument so changes inside the function do not affect the caller; pass-by-reference passes an alias (`int&`) to the caller's memory so modifications persist back in main().",
    concepts: [
      { label: "Pass-by-value copies value without changing caller", aliases: ["copy", "pass by value", "original unchanged", "does not modify"] },
      { label: "Pass-by-reference aliases/modifies caller variable (&)", aliases: ["reference", "alias", "memory", "modify original", "ampersand", "&"] },
    ],
    courses: ["CSC 208"],
  },
  {
    topic: "Propositional Logic & Gates",
    difficulty: "medium",
    stem: "Explain why NAND and NOR are referred to as universal logic gates and give the propositional connective each corresponds to.",
    modelAnswer:
      "NAND (NOT-AND) and NOR (NOT-OR) are universal because any fundamental gate (NOT, AND, OR) and any Boolean circuit can be built using only NAND gates or only NOR gates.",
    concepts: [
      { label: "Can construct NOT, AND, OR / any Boolean circuit", aliases: ["any circuit", "construct", "all other gate", "not and or", "universal"] },
      { label: "NAND = inverted AND; NOR = inverted OR", aliases: ["not and", "not or", "negat", "invert"] },
    ],
    courses: ["CSC 203"],
  },
  {
    topic: "Networking Topologies",
    difficulty: "easy",
    stem: "Define network topology and list any 4 common physical or logical network topologies.",
    modelAnswer:
      "Network topology is the physical or logical layout of nodes and links in a network. Examples include Star, Bus, Ring, Mesh, Tree, and Hybrid.",
    concepts: [
      { label: "Layout / arrangement of nodes & links", aliases: ["layout", "arrangement", "structure", "connected", "nodes"] },
    ],
    examples: [
      { label: "Star Topology", aliases: ["star"] },
      { label: "Bus Topology", aliases: ["bus"] },
      { label: "Ring Topology", aliases: ["ring"] },
      { label: "Mesh Topology", aliases: ["mesh"] },
      { label: "Tree / Hybrid", aliases: ["tree", "hybrid"] },
    ],
    minExamples: 4,
    courses: ["TCS 102", "TCS 201", "TCS 205"],
  },
  {
    topic: "Probability Distributions",
    difficulty: "medium",
    stem: "State the conditions required for a random experiment to follow a Binomial distribution (at least 3 properties).",
    modelAnswer:
      "1) Fixed finite number n of trials, 2) Two outcomes per trial (success/failure), 3) Constant probability p, 4) Independent trials.",
    concepts: [
      { label: "Fixed n trials", aliases: ["fixed number", "n trials", "finite trial"] },
      { label: "Binary outcome", aliases: ["two outcome", "success and failure", "binary", "bernoulli"] },
      { label: "Independent & constant p", aliases: ["independent", "constant probability", "same probability"] },
    ],
    courses: ["STA 112"],
  },
  {
    topic: "Electric Circuits",
    difficulty: "easy",
    stem: "State Ohm's Law in words and write the equation relating voltage, current, and resistance.",
    modelAnswer:
      "Ohm's Law states that current through a metallic conductor is directly proportional to potential difference across it at constant temperature: V = IR.",
    concepts: [
      { label: "Current proportional to voltage", aliases: ["proportional", "voltage", "potential difference", "current"] },
      { label: "Constant temperature condition", aliases: ["constant temperature", "physical condition"] },
      { label: "V = IR", aliases: ["v ir", "v = ir", "i = v r"] },
    ],
    courses: ["PHY 102", "PHY 108"],
  },
  {
    topic: "Cell Biology",
    difficulty: "medium",
    stem: "State 3 core differences between Mitosis and Meiosis in eukaryotic cell division.",
    modelAnswer:
      "Mitosis occurs in somatic cells and produces 2 genetically identical diploid (2n) daughter cells in 1 division; Meiosis occurs in germ cells to produce 4 genetically diverse haploid (n) gametes across 2 divisions.",
    concepts: [
      { label: "Daughter count (2 vs 4)", aliases: ["2 daughter", "two daughter", "4 daughter", "four daughter"] },
      { label: "Ploidy (diploid vs haploid)", aliases: ["diploid", "haploid", "2n", "half"] },
      { label: "Identical vs genetic variation", aliases: ["identical", "variation", "diverse", "crossing over"] },
    ],
    courses: ["BIO 101"],
  },
  {
    topic: "Knowledge Management",
    difficulty: "medium",
    stem: "Distinguish clearly between Tacit Knowledge and Explicit Knowledge with one example of each.",
    modelAnswer:
      "Tacit knowledge is personal, experience-based know-how in human minds (e.g., mentoring intuition). Explicit knowledge is codified, documented, and stored in manuals or databases.",
    concepts: [
      { label: "Tacit = personal / unwritten experience", aliases: ["tacit", "personal", "experience", "unwritten", "intuition"] },
      { label: "Explicit = documented / codified", aliases: ["explicit", "document", "codified", "manual", "book", "database"] },
    ],
    courses: ["LIS 201"],
  },
  {
    topic: "Bibliographical Sources",
    difficulty: "medium",
    stem: "Distinguish between Primary, Secondary, and Tertiary information sources with examples.",
    modelAnswer:
      "Primary sources publish original research (journal papers, theses); secondary sources summarize/index primary works (abstracts, textbooks); tertiary sources compile or point to information (directories, encyclopedias).",
    concepts: [
      { label: "Primary = original first-hand research", aliases: ["original", "first hand", "journal", "thesis"] },
      { label: "Secondary / Tertiary = index, summarize, compile", aliases: ["summarize", "index", "abstract", "textbook", "encyclopedia", "directory"] },
    ],
    courses: ["LIS 213"],
  },
  {
    topic: "Entrepreneurship",
    difficulty: "easy",
    stem: "What does SWOT analysis stand for? List all 4 components and state its business purpose.",
    modelAnswer:
      "SWOT stands for Strengths, Weaknesses, Opportunities, and Threats; used to evaluate internal capabilities and external market factors.",
    examples: [
      { label: "Strengths", aliases: ["strength", "strengths"] },
      { label: "Weaknesses", aliases: ["weakness", "weaknesses"] },
      { label: "Opportunities", aliases: ["opportunity", "opportunities"] },
      { label: "Threats", aliases: ["threat", "threats"] },
    ],
    minExamples: 4,
    courses: ["ENT 211"],
  },
];

interface CourseTheorySpec {
  topic: string;
  term: string;
  stem?: string;
  difficulty?: Difficulty;
  definition: string;
  groups?: RubricConceptGroup[];
  examples?: RubricConceptGroup[];
  minExamples?: number;
}

const t = (
  topic: string,
  term: string,
  definition: string,
  groups: [string, string[]][],
  opts?: { stem?: string; difficulty?: Difficulty; examples?: [string, string[]][]; minExamples?: number },
): CourseTheorySpec => ({
  topic,
  term,
  stem: opts?.stem,
  difficulty: opts?.difficulty,
  definition,
  groups: groups.map(([label, aliases]) => ({ label, aliases })),
  examples: opts?.examples?.map(([label, aliases]) => ({ label, aliases })),
  minExamples: opts?.minExamples,
});

// Course-specific single-framing theory concepts across all 39 non-GST courses (NEVER leaked across courses)
const COURSE_THEORY_CONCEPTS: Record<string, CourseTheorySpec[]> = {
  "BIO 101": [
    t("Cell Biology", "Prokaryotic vs Eukaryotic Cells", "Prokaryotic cells lack a membrane-bound nucleus and membrane-bound organelles (bacteria), whereas eukaryotic cells possess a true double-membrane nucleus and organelles like mitochondria.", [["No nucleus vs true nucleus", ["nucleus", "membrane", "prokaryot", "eukaryot"]], ["Organelles difference", ["organelle", "mitochondria", "ribosome"]]]),
    t("Cell Biology & Organelles", "Cellular Organelles & Functions", "List any 4 membrane-bound organelles in eukaryotic cells and their key roles (e.g., Mitochondria, Nucleus, Chloroplast, Golgi Apparatus).", [], { stem: "List any 4 membrane-bound organelles found in eukaryotic cells (or examples of cell organelles).", examples: [["Mitochondria", ["mitochondria"]], ["Nucleus", ["nucleus", "nucleolus"]], ["Chloroplast", ["chloroplast", "plastid"]], ["Endoplasmic Reticulum / Golgi", ["endoplasmic", "golgi", "reticulum"]], ["Lysosome / Vacuole", ["lysosome", "vacuole"]]], minExamples: 4 }),
    t("Cellular Respiration", "Aerobic vs Anaerobic Respiration", "Aerobic respiration requires oxygen to oxidize glucose completely into CO2, water, and ~36-38 ATP; anaerobic respiration occurs without oxygen yielding lactic acid or ethanol plus 2 ATP.", [["Oxygen requirement & end products", ["oxygen", "lactic", "ethanol", "carbon dioxide"]], ["ATP energy yield", ["atp", "energy", "higher", "2 atp"]]]),
    t("Molecular Genetics", "DNA Replication vs Transcription", "DNA replication synthesizes an identical double-stranded DNA copy via DNA polymerase, whereas transcription synthesizes single-stranded mRNA from a DNA template via RNA polymerase.", [["Polymerase & product difference", ["rna", "mrna", "dna polymerase", "rna polymerase"]], ["Purpose of each process", ["copy", "gene", "template", "protein"]]]),
    t("Mendelian Genetics", "Genotype vs Phenotype", "Genotype is the underlying genetic allele constitution of an organism (e.g. Tt), whereas phenotype is its observable morphological or physiological trait expression.", [["Genetic allele composition", ["allele", "genetic", "makeup", "genes"]], ["Observable trait expression", ["observable", "physical", "appearance", "trait"]]]),
    t("Taxonomy & Classification", "Linnaean Taxonomic Hierarchy", "Biological classification organizes organisms hierarchically from Kingdom and Phylum down to Class, Order, Family, Genus, and Species using binomial nomenclature.", [["Hierarchical ranks", ["kingdom", "phylum", "class", "order", "family", "genus", "species"]], ["Binomial naming system", ["binomial", "genus", "species", "linnaeus"]]]),
    t("Evolution & Ecology", "Biotic vs Abiotic Ecosystem Factors", "Biotic factors comprise living organisms (producers, consumers, decomposers), while abiotic factors encompass non-living physical conditions (sunlight, temperature, pH, soil moisture).", [["Living biological components", ["living", "producer", "consumer", "decomposer", "organism"]], ["Non-living physical conditions", ["non living", "temperature", "sunlight", "water", "soil", "ph"]]]),
  ],
  "COS 101": [
    t("Computer Architecture", "Von Neumann Architecture Units", "Von Neumann architecture stores instructions and data together in memory and executes via CPU (ALU + Control Unit + Registers), Memory Unit, and Input/Output.", [["Stored-program concept", ["stored program", "memory", "data and instruction"]], ["CPU components (ALU, CU, Registers)", ["alu", "control unit", "register", "cpu", "input", "output"]]]),
    t("CPU & ISA Architecture", "Control Unit (CU) vs ALU", "The Arithmetic Logic Unit (ALU) performs arithmetic and bitwise/comparison operations, while the Control Unit fetches, decodes, and coordinates instruction timing across system buses.", [["ALU executes math and logic", ["arithmetic", "logic", "calculat", "compar"]], ["CU directs instruction cycle & timing", ["control", "fetch", "decode", "coordinate", "signal"]]]),
    t("Memory Hierarchy", "Volatile vs Non-Volatile Memory", "Volatile memory (SRAM/DRAM/RAM) loses stored data when power is removed, while non-volatile memory (ROM, SSD, HDD, Flash) preserves contents across power cycles.", [["Volatile loses data without power", ["volatile", "loses", "power", "ram"]], ["Non-volatile retains stored data", ["non volatile", "retains", "permanent", "rom", "flash", "ssd"]]]),
    t("Instruction Cycle", "Fetch-Decode-Execute Cycle", "Each machine instruction is fetched from RAM via PC/MAR/MDR into IR, decoded by the Control Unit, executed in the ALU, and results written back.", [["Fetch & PC/IR registers", ["fetch", "program counter", "memory", "instruction"]], ["Decode & execute stages", ["decode", "execute", "alu", "control unit"]]]),
    t("Programming Languages & Translators", "Assembler, Compiler, and Interpreter", "Assemblers convert assembly mnemonics to machine code; compilers translate whole high-level programs upfront; interpreters translate and run statements line-by-line.", [["Assembler maps assembly to machine code", ["assembler", "assembly", "mnemonic"]], ["Compiler vs interpreter execution", ["compiler", "whole", "interpreter", "line by line"]]]),
    t("Number Systems", "Positional Number Systems in Computing", "List the 4 common positional number bases used in digital computing along with their radix.", [], { stem: "List the 4 standard positional number systems studied in COS 101 (with base/radix).", examples: [["Binary (Base 2)", ["binary", "base 2"]], ["Octal (Base 8)", ["octal", "base 8"]], ["Decimal (Base 10)", ["decimal", "base 10"]], ["Hexadecimal (Base 16)", ["hex", "hexadecimal", "base 16"]]], minExamples: 4 }),
  ],
  "MTH 101": [
    t("Set Theory & Venn Diagrams", "Subset vs Proper Subset", "A set A is a subset of B (A ⊆ B) if every element of A is in B; A is a proper subset (A ⊂ B) when A ⊆ B and A ≠ B (meaning B has at least one extra element).", [["Every element belongs to B", ["every element", "member", "contained"]], ["Proper subset excludes equality", ["not equal", "extra element", "strict", "proper"]]]),
    t("Set Theory & Venn Diagrams", "De Morgan's Laws for Sets", "De Morgan's laws state (A ∪ B)' = A' ∩ B' and (A ∩ B)' = A' ∪ B': complement distributes while flipping union and intersection.", [["Complement of union equals intersection of complements", ["complement", "union", "intersection"]], ["Operator reversal between ∪ and ∩", ["flip", "interchange", "distribution", "prime"]]]),
    t("Quadratic Equations", "Quadratic Discriminant (Δ = b² - 4ac)", "For ax²+bx+c=0, Δ > 0 gives two distinct real roots, Δ = 0 gives one repeated real root, and Δ < 0 gives two complex conjugate roots.", [["Δ > 0 distinct real roots", ["distinct", "two real", "greater than zero"]], ["Δ = 0 equal; Δ < 0 complex roots", ["equal", "repeated", "complex", "imaginary"]]]),
    t("Sequences & Series", "Arithmetic vs Geometric Progression", "An Arithmetic Progression adds a constant common difference d between successive terms (a + (n-1)d), whereas a Geometric Progression multiplies by a constant common ratio r (a·r^(n-1)).", [["AP uses constant common difference", ["difference", "add", "arithmetic"]], ["GP uses constant common ratio", ["ratio", "multiply", "geometric"]]]),
    t("Complex Numbers", "Argand Diagram & Complex Conjugate", "For complex number z = x + iy, its conjugate is z̄ = x - iy (reflecting across the real axis) and its modulus is |z| = √(x² + y²) so z·z̄ = x² + y².", [["Conjugate negates imaginary part", ["conjugate", "imaginary", "sign", "minus"]], ["Modulus via Pythagorean norm", ["modulus", "square root", "real", "magnitude"]]]),
    t("Algebra, Trigonometry & Complex Numbers", "De Moivre's Theorem", "For any real θ and integer n, De Moivre's theorem states (cos θ + i sin θ)^n = cos(nθ) + i sin(nθ), simplifying powers and nth roots of complex numbers.", [["Polar power formula cos(nθ)+i sin(nθ)", ["cos", "sin", "power", "angle", "n theta"]], ["Application to complex roots", ["root", "polar", "modulus"]]]),
    t("Algebra, Trigonometry & Complex Numbers", "Binomial Theorem Expansion", "For positive integer n, (a+b)^n expands as Σ C(n,k) a^(n-k) b^k with (n+1) terms whose coefficients come from Pascal's triangle / combinations.", [["Combination coefficients nCr", ["combination", "pascal", "coefficient", "ncr"]], ["Total n+1 terms & exponents sum to n", ["n+1", "power", "expand", "terms"]]]),
    t("Quadratic Equations", "Principle of Mathematical Induction", "Mathematical induction proves ∀n ≥ n₀ P(n) in two steps: verify base case P(n₀), then prove inductive step P(k) ⇒ P(k+1).", [["Base step verification", ["base case", "n=1", "initial"]], ["Inductive hypothesis P(k) implies P(k+1)", ["inductive", "assume", "k+1", "hypothesis"]]]),
  ],
  "MTH 102": [
    t("Limits & Continuity", "Continuity at a Point x = c", "A function f(x) is continuous at x = c iff f(c) is defined, the two-sided limit lim_{x→c} f(x) exists, and lim_{x→c} f(x) = f(c).", [["f(c) defined & limit exists", ["defined", "limit exists", "left", "right"]], ["Limit equals function value", ["equal", "f(c)"]]]),
    t("Differential Calculus", "First-Principles Definition of Derivative", "The derivative f'(x) = lim_{h→0} [f(x+h) - f(x)] / h represents the instantaneous rate of change and tangent slope at x.", [["Difference quotient limit as h→0", ["limit", "h to 0", "f(x+h)", "quotient"]], ["Instantaneous rate / tangent slope", ["rate of change", "slope", "tangent"]]]),
    t("Stationary Points & Extrema", "First vs Second Derivative Test", "A critical point f'(c)=0 is a local minimum if f''(c) > 0 (concave up) or f' changes - to +, and a local maximum if f''(c) < 0 (concave down) or f' changes + to -.", [["f''(c) > 0 local minimum", ["minimum", "greater than zero", "concave up"]], ["f''(c) < 0 local maximum", ["maximum", "less than zero", "concave down"]]]),
    t("Integral Calculus", "Fundamental Theorem of Calculus", "Integration and differentiation are inverse operations: if F'(x)=f(x), then definite integral ∫_a^b f(x)dx = F(b) - F(a) computes net signed area.", [["Inverse relationship between derivative & integral", ["inverse", "antiderivative", "f(b) - f(a)"]], ["Signed area under curve", ["area", "definite", "interval"]]]),
    t("Functions & Domains", "Even vs Odd Functions", "An even function satisfies f(-x) = f(x) (symmetric about the y-axis, e.g., cos x, x²), while an odd function satisfies f(-x) = -f(x) (symmetric about the origin, e.g., sin x, x³).", [["Even: f(-x) = f(x), y-axis symmetry", ["even", "y axis", "f(-x) = f(x)"]], ["Odd: f(-x) = -f(x), origin symmetry", ["odd", "origin", "negative", "f(-x) = -f(x)"]]]),
    t("Integral Calculus", "Integration by Parts Formula", "Derived from the product rule, integration by parts evaluates ∫ u dv = u·v - ∫ v du, choosing u using LIATE (Logs, Inverse trig, Algebraic, Trig, Exponential).", [["Formula u*v - integral(v du)", ["u v", "v du", "product rule"]], ["Choosing simpler du / LIATE", ["liate", "choice", "simplify"]]]),
    t("Exponential Functions", "Properties of Natural Logarithm ln(x)", "Defined for x > 0 as the inverse of e^x, ln(xy) = ln x + ln y, ln(x^k) = k ln x, ln(1) = 0, and d/dx[ln x] = 1/x.", [["Domain x > 0 & product/power rules", ["x > 0", "positive", "ln(xy)", "sum"]], ["Derivative 1/x & inverse of e^x", ["1/x", "inverse", "exponential"]]]),
    t("Limits & Continuity", "Removable vs Jump Discontinuity", "A removable discontinuity has an equal finite limit not equal to f(c) (a single hole), whereas a jump discontinuity has unequal finite left-hand and right-hand limits.", [["Removable: limit exists (hole)", ["hole", "removable", "limit exists"]], ["Jump: left and right limits differ", ["jump", "left", "right", "differ"]]]),
  ],
  "MTH 103": [
    t("Vector Algebra & Dot Product", "Dot Product vs Cross Product", "The scalar (dot) product a·b = |a||b|cos θ returns a scalar indicating orthogonality when zero, whereas the vector (cross) product a × b returns a perpendicular vector with magnitude |a||b|sin θ.", [["Dot product yields scalar & tests orthogonality", ["scalar", "cosine", "perpendicular", "zero"]], ["Cross product yields perpendicular vector", ["vector", "sine", "normal", "cross"]]]),
    t("Vector Modulus & Unit Vectors", "Unit Vector & Direction Cosines", "A unit vector û = v / |v| has magnitude 1 along v, and its components (cos α, cos β, cos γ) satisfy cos²α + cos²β + cos²γ = 1.", [["Normalized v / |v| with magnitude 1", ["divide", "magnitude 1", "unit", "length"]], ["Direction cosines square-sum equals 1", ["direction cosine", "cos", "sum to 1"]]]),
    t("Coordinate Geometry", "Condition for Parallel vs Perpendicular Lines", "Two lines with slopes m₁, m₂ are parallel if m₁ = m₂ and perpendicular if m₁·m₂ = -1 (or zero dot product of direction vectors).", [["Parallel lines have equal slopes", ["parallel", "equal slope", "m1 = m2"]], ["Perpendicular slopes multiply to -1", ["perpendicular", "-1", "product", "orthogonal"]]]),
    t("Conic Sections (Circle)", "General Equation of a Circle", "The circle x² + y² + 2gx + 2fy + c = 0 has center (-g, -f) and radius r = √(g² + f² - c) provided g² + f² > c.", [["Center coordinates (-g, -f)", ["center", "-g", "-f", "half coefficient"]], ["Radius formula sqrt(g^2+f^2-c)", ["radius", "square root"]]]),
    t("Vector Calculus", "Velocity & Acceleration Vectors from Position r(t)", "Instantaneous velocity v(t) = dr/dt is tangent to the trajectory, and acceleration a(t) = dv/dt = d²r/dt² measures rate of change of velocity.", [["v(t) = first derivative dr/dt", ["velocity", "derivative", "dr/dt", "tangent"]], ["a(t) = second derivative dv/dt", ["acceleration", "second derivative", "dv/dt"]]]),
    t("Kinematics & Position Vectors", "Resultant & Relative Velocity Vectors", "The resultant of two displacement or force vectors is computed via parallelogram/head-to-tail component addition, and relative velocity v_AB = v_A - v_B.", [["Component-wise vector addition", ["component", "parallelogram", "head to tail", "resultant"]], ["Relative velocity vA - vB", ["relative", "subtract", "observer"]]]),
    t("Vector Projection & Dot Product", "Scalar Projection of Vector a onto b", "The scalar projection of vector a onto b is (a · b) / |b|, giving the signed length of a's shadow along b's unit direction.", [["Formula (a dot b) / |b|", ["dot product", "divide", "magnitude", "unit vector"]], ["Geometric shadow / component interpretation", ["component", "shadow", "along"]]]),
    t("Conic Sections (Circle)", "Equation of Tangent & Normal to a Circle", "At point (x₁, y₁) on circle x²+y²=r², tangent line is x·x₁ + y·y₁ = r² and the normal passes directly through center (0,0) perpendicular to the tangent.", [["Tangent xx1 + yy1 = r^2", ["tangent", "perpendicular", "radius"]], ["Normal passes through center", ["normal", "center"]]]),
  ],
  "MTH 114": [
    t("Binary Operations", "Closure, Commutativity & Associativity", "A binary operation * on set S is closed if a*b ∈ S, commutative if a*b = b*a, and associative if (a*b)*c = a*(b*c).", [["Closure stays inside set S", ["closure", "set", "element"]], ["Commutative & associative laws", ["commutative", "associative", "order", "bracket"]]]),
    t("Binary Operations", "Identity & Inverse Elements under *", "An identity element e satisfies a*e = e*a = a for all a ∈ S, while inverse a⁻¹ satisfies a*a⁻¹ = e.", [["Identity leaves operand unchanged", ["identity", "unchanged", "a * e = a"]], ["Inverse maps element to identity", ["inverse", "identity", "e"]]]),
    t("Composite Functions", "Injective, Surjective & Bijective Functions", "A function is injective (one-to-one) if distinct inputs map to distinct outputs, surjective (onto) if range equals codomain, and bijective (invertible) if both hold.", [["One-to-one (injective) & onto (surjective)", ["one to one", "injective", "onto", "surjective"]], ["Bijective guarantees an inverse", ["bijective", "inverse", "both"]]]),
    t("Inverse Functions", "Computing & Graphing an Inverse Function f⁻¹", "To invert y = f(x), swap x and y and solve for y; the graph of f⁻¹ reflects f symmetrically across line y = x.", [["Swap variables & solve for y", ["swap", "interchange", "solve"]], ["Reflection across line y = x", ["reflect", "y = x", "domain", "range"]]]),
    t("Indicial Equations", "Laws of Indices", "List any 4 algebraic laws of indices (exponents) for non-zero base a.", [], { stem: "State any 4 algebraic laws of indices for base a > 0 (e.g., multiplication, division, zero, negative exponent).", examples: [["Product: a^m · a^n = a^(m+n)", ["add exponent", "a^(m+n)", "m+n", "multiply"]], ["Quotient: a^m / a^n = a^(m-n)", ["subtract", "m-n", "divide"]], ["Zero power: a^0 = 1", ["zero", "equals 1", "a^0"]], ["Negative power: a^(-n) = 1/a^n", ["negative", "reciprocal", "1/a"]], ["Power of power: (a^m)^n = a^(mn)", ["mn", "power of power"]]], minExamples: 4 }),
    t("Logarithmic Functions", "Change of Base Formula in Logarithms", "For positive bases a, c ≠ 1, log_a(b) = log_c(b) / log_c(a), allowing any logarithm to convert to base 10 or base e.", [["Ratio log_c(b) / log_c(a)", ["divide", "ratio", "log", "base"]], ["Converts between base 10 and base e", ["base 10", "ln", "natural", "convert"]]]),
    t("Algebra of Functions", "Domain vs Range Restrictions", "The domain is the set of permissible inputs avoiding zero denominators and negative square roots, while the range is the set of all attained output values.", [["Avoid zero denominators & negative even roots", ["denominator", "zero", "negative", "square root", "input"]], ["Range is set of realized outputs", ["range", "output", "image"]]]),
    t("Composite Functions", "Function Composition f(g(x)) Order Sensitivity", "Composition (f ∘ g)(x) = f(g(x)) applies g first then f, and is generally non-commutative: f(g(x)) ≠ g(f(x)).", [["Applies inner function first", ["inner", "first", "f(g(x))"]], ["Generally non-commutative", ["not equal", "commutative", "order"]]]),
  ],
  "MTH 201": [
    t("Limits & L'Hopital Rule", "L'Hopital's Rule for Indeterminate Forms", "When lim f(x)/g(x) produces 0/0 or ∞/∞ and derivatives exist with g'(x)≠0 nearby, lim f(x)/g(x) = lim f'(x)/g'(x).", [["Applies to 0/0 or ∞/∞ indeterminate forms", ["0/0", "infinity", "indeterminate"]], ["Differentiate numerator and denominator separately", ["differentiate", "numerator", "denominator", "not quotient rule"]]]),
    t("Mean Value & Rolle's Theorems", "Rolle's Theorem Hypotheses & Conclusion", "If f is continuous on [a,b], differentiable on (a,b), and f(a)=f(b), then at least one c ∈ (a,b) has horizontal tangent f'(c) = 0.", [["Continuity [a,b], differentiability (a,b), f(a)=f(b)", ["continuous", "differentiable", "f(a)", "f(b)"]], ["Existence of c where f'(c) = 0", ["f'(c) = 0", "zero", "horizontal"]]]),
    t("Partial Derivatives", "Partial Derivatives & Clairaut's Theorem", "Partial derivative ∂f/∂x differentiates wrt x treating y constant; by Clairaut's theorem, continuous mixed partials satisfy f_xy = f_yx.", [["Hold other variables constant", ["constant", "hold", "other variable"]], ["Mixed partials f_xy = f_yx when continuous", ["mixed", "equal", "symmetric", "clairaut"]]]),
    t("Taylor & Maclaurin Series", "Taylor Series vs Maclaurin Series", "A Taylor series expands an infinitely differentiable function around arbitrary center a via Σ f^(n)(a)(x-a)^n/n!, while Maclaurin is the special case centered at a = 0.", [["Taylor expands around center x = a", ["center", "x-a", "derivative", "factorial"]], ["Maclaurin is Taylor at a = 0", ["zero", "a = 0", "special case"]]]),
    t("Critical Points & Extrema", "Second Derivative Test D = f_xx f_yy - (f_xy)² in 2D", "At stationary point (f_x=0, f_y=0): D > 0 & f_xx > 0 gives local minimum; D > 0 & f_xx < 0 gives local maximum; D < 0 indicates a saddle point.", [["D > 0 gives extremum (min/max by f_xx)", ["d > 0", "minimum", "maximum", "f_xx"]], ["D < 0 indicates saddle point", ["saddle", "less than zero"]]]),
    t("Partial Derivatives & Harmonic Functions", "Laplace Equation & Harmonic Functions", "A C² function u(x,y) is harmonic on a domain when it satisfies Laplace's equation u_xx + u_yy = 0.", [["Sum of pure second partials equals zero", ["u_xx", "u_yy", "second partial", "zero", "laplace"]]]),
    t("Continuity & Discontinuities", "Uniform Continuity vs Pointwise Continuity", "Pointwise continuity allows δ to depend on x and ε, whereas uniform continuity guarantees a single δ(ε) works simultaneously across the whole interval.", [["Single uniform δ independent of x", ["single", "delta", "independent", "entire"]]]),
    t("Line & Multiple Integrals", "Fubini's Theorem for Double Integrals", "For a continuous function over rectangle [a,b]×[c,d], Fubini's theorem permits evaluating double integral ∬ f dA as iterated integrals in either dx dy or dy dx order.", [["Reverse integration order / iterated integral", ["order", "iterated", "dx dy", "continuous", "rectangle"]]]),
  ],
  "MTH 202": [
    t("Order & Degree of ODEs", "Order vs Degree of an ODE", "Order is the highest derivative present in the ODE, while Degree is the algebraic power of that highest derivative once fractional/radical powers are cleared.", [["Order = highest derivative", ["highest derivative", "order"]], ["Degree = exponent after rationalizing", ["power", "exponent", "polynomial", "radical"]]]),
    t("Separable ODEs & IVPs", "Linear vs Non-Linear Differential Equations", "An ODE is linear if y and its derivatives appear solely to the first degree without products among themselves or transcendental functions like sin(y) or y².", [["First power of y & derivatives, no y·y'", ["first power", "first degree", "no product", "linear"]]]),
    t("Integrating Factors", "Integrating Factor Method for First-Order Linear ODE", "For standard form dy/dx + P(x)y = Q(x), multiply through by integrating factor μ(x) = exp(∫ P(x) dx) to turn the LHS into d/dx[μ(x)y].", [["Standard form + μ = exp(∫ P dx)", ["exp", "p(x)", "integrating factor", "standard form"]], ["Product derivative LHS d(μy)/dx", ["product rule", "integrate"]]]),
    t("Exact Differential Equations", "Exactness Condition ∂M/∂y = ∂N/∂x", "Differential equation M(x,y)dx + N(x,y)dy = 0 is exact on a simply connected region iff ∂M/∂y = ∂N/∂x, giving solution F(x,y) = C.", [["Partial derivative equality ∂M/∂y = ∂N/∂x", ["dm/dy", "dn/dx", "partial", "exact"]], ["Potential function F(x,y) = C", ["potential", "constant"]]]),
    t("Homogeneous 2nd-Order ODEs", "Characteristic Equation Roots for ay'' + by' + cy = 0", "Solving ar²+br+c=0 yields: two distinct real roots → c₁e^(r₁x)+c₂e^(r₂x); repeated root → (c₁+c₂x)e^(rx); complex α±iβ → e^(αx)(c₁cos βx + c₂sin βx).", [["Distinct real exponential roots", ["distinct", "exponential"]], ["Repeated x-factor & complex trig roots", ["repeated", "complex", "cosine", "sine"]]]),
    t("Homogeneous 2nd-Order ODEs", "Wronskian Test for Linear Independence", "For solutions y₁, y₂ of a 2nd-order homogeneous linear ODE, the Wronskian W = y₁y₂' - y₁'y₂ is non-zero whenever y₁ and y₂ are linearly independent.", [["Determinant y1 y2' - y1' y2", ["determinant", "wronskian", "y1", "y2"]], ["Non-zero implies linear independence", ["non zero", "not zero", "independent"]]]),
    t("Separable ODEs & IVPs", "General Solution vs Particular Solution (IVP)", "The general solution of an nth-order ODE retains n arbitrary integration constants, while an Initial Value Problem uses boundary/initial conditions to pin unique constant values.", [["General retains arbitrary constants", ["arbitrary constant", "general"]], ["Particular applies initial conditions", ["initial condition", "particular", "unique"]]]),
    t("Exact Differential Equations", "Integrating Factors μ(x) or μ(y) for Non-Exact ODEs", "When ∂M/∂y ≠ ∂N/∂x, a non-exact ODE can become exact if (M_y - N_x)/N depends solely on x, yielding μ(x) = exp(∫ ((M_y - N_x)/N) dx).", [["Transform non-exact into exact via μ", ["multiply", "exact", "function of x", "function of y"]]]),
  ],
  "PHY 101": [
    t("Newtonian Mechanics", "Newton's Three Laws of Motion", "1st: inertia maintains rest/uniform velocity unless acted upon by net force; 2nd: F_net = dp/dt = ma; 3rd: every action has an equal and opposite reaction force on the second body.", [["Inertia & F = ma", ["inertia", "f = ma", "acceleration", "momentum"]], ["Equal and opposite reaction", ["equal", "opposite", "reaction"]]]),
    t("Work, Energy & Power", "Work-Energy Theorem & Conservation", "Net work done equals change in kinetic energy (W_net = ΔKE), and under conservative forces total mechanical energy KE + PE stays constant.", [["W = ΔKE & conservative forces", ["kinetic", "potential", "conserved", "constant"]]]),
    t("Elasticity & Hooke's Law", "Stress, Strain & Young's Modulus", "Tensile stress σ = F/A (Pa), tensile strain ε = ΔL/L (dimensionless), and within proportional limit Young's modulus Y = Stress / Strain.", [["Stress F/A & Strain ΔL/L", ["force", "area", "extension", "original length"]], ["Young modulus = Stress / Strain", ["young", "ratio", "elastic"]]]),
    t("Kinematics", "Scalar vs Vector Quantities (With Examples)", "Scalars carry magnitude only (mass, speed, work, temperature), whereas vectors require magnitude and direction (displacement, velocity, force, momentum).", [["Scalar magnitude only", ["magnitude only", "speed", "mass"]], ["Vector magnitude and direction", ["direction", "velocity", "force"]]]),
    t("Elasticity & Hooke's Law", "Elastic Limit vs Yield Point", "Hooke's law F = kx applies up to the proportional/elastic limit where removal of load restores original dimensions; beyond the yield point permanent plastic deformation remains.", [["Reversible below elastic limit", ["proportional", "original", "return", "hooke"]], ["Permanent deformation past yield", ["permanent", "plastic", "yield"]]]),
    t("Newtonian Mechanics", "Elastic vs Inelastic Collisions", "Total linear momentum is conserved in both, but kinetic energy is conserved ONLY in elastic collisions (some KE turns into heat/sound/deformation in inelastic impacts).", [["Momentum conserved in all isolated collisions", ["momentum conserved", "both"]], ["KE conserved strictly in elastic", ["kinetic energy", "elastic", "inelastic", "heat"]]]),
    t("Kinematics", "Projectile Motion Independence of Axes", "Neglecting air drag, horizontal motion has constant velocity (a_x = 0) while vertical motion undergoes constant downward gravitational acceleration a_y = -g.", [["Horizontal constant velocity", ["horizontal", "constant velocity", "zero acceleration"]], ["Vertical constant g acceleration", ["vertical", "gravity", "9.8", "g"]]]),
  ],
  "PHY 102": [
    t("Electrostatics & Electric Fields", "Coulomb's Law vs Gauss's Law", "Coulomb's law gives electrostatic force F = kq₁q₂/r² between point charges; Gauss's law relates net electric flux through a closed surface to enclosed charge Q_enc/ε₀.", [["Inverse-square point-charge force", ["charge", "distance squared", "inverse square"]], ["Closed-surface flux equals Q_enc/ε0", ["flux", "closed surface", "enclosed"]]]),
    t("DC Circuits & Kirchhoff's Laws", "Kirchhoff's Current Law (KCL) & Voltage Law (KVL)", "KCL expresses conservation of charge at a node (ΣI_in = ΣI_out); KVL expresses conservation of energy around any closed loop (ΣΔV = 0).", [["KCL: charge conservation at node", ["current", "junction", "node", "charge"]], ["KVL: energy conservation around loop", ["voltage", "closed loop", "energy", "zero"]]]),
    t("Capacitance & Dielectrics", "Effect of Inserting a Dielectric in a Capacitor", "A dielectric of relative permittivity ε_r > 1 weakens internal E-field via polarization and multiplies capacitance to C = ε_r C₀.", [["Increases capacitance by factor κ / ε_r", ["increase", "dielectric", "permittivity", "polarization"]]]),
    t("Electricity, Magnetism & Circuits", "Faraday's Law & Lenz's Law of Induction", "Faraday's law states induced EMF equals minus rate of change of magnetic flux (-dΦ_B/dt), and Lenz's law ensures the induced current opposes the flux change producing it.", [["Rate of flux change induces EMF", ["flux", "rate", "faraday", "emf"]], ["Lenz opposes cause (energy conservation)", ["oppose", "lenz", "direction"]]]),
    t("DC Circuits & Kirchhoff's Laws", "EMF vs Terminal Potential Difference of a Cell", "EMF (E) is total energy per unit charge supplied by chemical reaction on open circuit, while terminal PD V = E - Ir is reduced when current I drops across internal resistance r.", [["Open-circuit EMF vs loaded V = E - Ir", ["internal resistance", "emf", "terminal", "e - ir"]]]),
    t("Magnetism & Electromagnetic Force", "Lorentz Force on Moving Charge & Current", "A charge q moving at v in magnetic field B experiences force F = q(v × B) perpendicular to v and B, performing zero work and causing circular deflection.", [["Force qvB sin θ perpendicular to velocity", ["perpendicular", "qv b", "circular", "right hand"]]]),
    t("Electromagnetic Spectrum", "Transverse Nature & Vacuum Speed of EM Waves", "Electromagnetic waves consist of mutually perpendicular oscillating E and B fields propagating transverse to energy travel at c = 1/√(μ₀ε₀) ≈ 3×10⁸ m/s.", [["Perpendicular E, B fields & travel direction", ["perpendicular", "transverse", "electric", "magnetic", "speed of light"]]]),
  ],
  "PHY 107": [
    t("Experimental Physics & Error Analysis", "Zero Error & Micrometer / Vernier Calibration", "Zero error occurs when jaws close without aligning to 0.00; positive zero error is subtracted from raw readings while negative zero error is added back.", [["Positive subtracted; negative added", ["zero error", "subtract", "add", "reading", "micrometer", "vernier"]]]),
    t("Simple Pendulum Linearization", "Why Plot T² against L in PHY 107?", "Because T = 2π√(L/g) is curved, plotting T² vs L produces a straight line of slope m = 4π²/g, allowing accurate graphical determination of g = 4π²/m.", [["Transforms square-root curve into linear graph", ["straight line", "linear", "t squared", "slope"]], ["Derives g = 4π² / slope", ["4pi", "slope", "gravity"]]]),
    t("Graphical Slope Error", "Estimating Uncertainty from Line-of-Best-Fit", "Plot experimental points with error bars, draw the steepest/shallowest reasonable chords through scatter band w, or evaluate Δm = 4w / (nR) across point span R.", [["Line of best fit reduces scatter", ["best fit", "error", "scatter", "chord", "slope"]]]),
    t("Elasticity", "Hooke's Law Spring Practical & Effective Mass", "Hanging slotted weights extends a spiral spring linearly F = ke; plotting load against extension gives stiffness k from slope, avoiding dynamic shock or overload.", [["Linear load-extension below elastic limit", ["extension", "load", "spring constant", "linear"]]]),
    t("Experimental Physics & Error Analysis", "Accuracy vs Precision in Lab Measurements", "Accuracy measures closeness of readings to the accepted true value (affected by systematic bias), whereas precision measures repeatability/spread among trials.", [["Accuracy = nearness to true value", ["true value", "accurate", "bias"]], ["Precision = repeatability / tight spread", ["repeatab", "consistent", "spread", "precise"]]]),
    t("Measurement & Error Analysis", "Combining Relative Errors in Products/Quotients", "For Z = A·B^n / C, fractional/percentage uncertainties add: ΔZ/Z = ΔA/A + |n|(ΔB/B) + ΔC/C regardless of division sign.", [["Fractional errors always add", ["add", "fractional", "percentage", "power"]]]),
    t("Experimental Physics & Error Analysis", "Oscillation Timing Over 20 Cycles", "Timing 20 continuous pendulum swings instead of 1 divides human stopwatch reaction-time uncertainty by 20.", [["Reduces human reaction error by N cycles", ["reaction time", "20", "divide", "average"]]]),
  ],
  "PHY 108": [
    t("Optics & Microscope Measurement", "Compound Microscope Optical Arrangement", "A compound microscope uses a short-focal-length objective forming a real magnified inverted intermediate image inside the eyepiece's focal length, then magnified virtually.", [["Objective real image + eyepiece virtual magnification", ["objective", "eyepiece", "real", "virtual", "magnif"]]]),
    t("Potentiometer & Internal Resistance", "Why Potentiometer Beats Voltmeter for EMF", "At the null balance point a potentiometer draws zero current from the test cell, measuring true open-circuit EMF without internal-resistance voltage drop Ir.", [["Zero current drawn at null point", ["zero current", "null", "no current", "internal resistance"]]]),
    t("Sonometer & Sound Waves", "Sonometer Transverse Wave Laws", "Fundamental frequency f = (1/2L)√(T/μ): inversely proportional to vibrating length L, proportional to √tension T, and inversely proportional to √linear density μ.", [["Inversely proportional to length L", ["length", "inversely", "tension", "linear density"]]]),
    t("Refraction & Critical Angle", "Total Internal Reflection (TIR) Conditions", "TIR occurs ONLY when light travels from an optically denser medium toward a rarer medium (n₁ > n₂) AND angle of incidence exceeds critical angle θ_c = arcsin(n₂/n₁).", [["Denser to rarer medium", ["denser", "rarer", "higher refractive"]], ["Incidence > critical angle", ["critical angle", "exceed", "greater"]]]),
    t("Thin Lenses & Optics", "Parallax Method for Locating Real Images", "When eye movement sideways produces no apparent shift between an inverted real image pin and object reference pin, no parallax confirms exact coincidence.", [["No relative lateral shift with eye motion", ["no shift", "eye", "pin", "coincid", "parallax"]]]),
    t("Circuit Practical Measurements", "Metre Bridge Wheatstone Balance Principle", "Using a 100 cm uniform resistance wire, null galvanometer deflection indicates R₁ / R₂ = L₁ / (100 - L₁), insensitive to battery voltage.", [["Balanced ratio R1/R2 = L1/(100-L1)", ["ratio", "null", "galvanometer", "100", "wheatstone"]]]),
    t("Thin Lenses & Optics", "Sign Convention (Real is Positive)", "Under Real-is-Positive sign convention, real object distance u, real image v, and converging focal length f are positive, while virtual image distances and diverging f are negative.", [["Real distances positive; virtual/diverging negative", ["real positive", "virtual negative", "converging", "diverging"]]]),
  ],
  "STA 111": [
    t("Measurement Scales & Data Types", "Four Scales of Measurement (NOIR)", "List the 4 statistical measurement scales (Nominal, Ordinal, Interval, Ratio) in hierarchy order.", [], { stem: "List the 4 statistical scales of measurement from weakest to strongest.", examples: [["Nominal", ["nominal"]], ["Ordinal", ["ordinal"]], ["Interval", ["interval"]], ["Ratio", ["ratio"]]], minExamples: 4 }),
    t("Measures of Dispersion", "Standard Deviation vs Variance", "Variance (s²) is the mean squared deviation from the mean (in squared units), whereas standard deviation (s = √s²) restores original measurement units.", [["Square root relationship & units", ["square root", "squared unit", "original unit", "spread"]]]),
    t("Skewness, Kurtosis & Shape", "Kurtosis Types (Lepto, Meso, Platy)", "Mesokurtic matches normal peakedness (excess kurtosis ≈ 0), leptokurtic has sharper central peak and heavier tails (>0), and platykurtic is flatter with lighter tails (<0).", [["Mesokurtic = normal; Lepto = peaked; Platy = flat", ["mesokurtic", "leptokurtic", "platykurtic", "peak", "tail"]]]),
    t("Measures of Dispersion", "Coefficient of Variation (CV)", "CV = (s / x̄) × 100% expresses standard deviation relative to the mean as a dimensionless percentage, enabling comparison across datasets with different units or scales.", [["Relative unitless dispersion (s / mean)", ["unitless", "dimensionless", "ratio", "compare", "percentage"]]]),
    t("Regression & Correlation", "Correlation (r) vs Linear Regression", "Pearson's r (-1 ≤ r ≤ +1) measures symmetric linear association strength/direction without claiming causality, whereas regression fits predictive equation ŷ = a + bx.", [["r in [-1, 1] measures association", ["association", "strength", "-1", "1"]], ["Regression fits predictive line", ["predict", "equation", "slope", "dependent"]]]),
    t("Descriptive Statistics & Graphs", "Histogram vs Bar Chart", "Histograms plot contiguous class boundaries for continuous grouped intervals with zero gaps and area proportional to frequency, whereas bar charts display discrete gaps for categorical data.", [["Continuous vs discrete gaps", ["continuous", "gap", "no gap", "categorical", "frequency"]]]),
  ],
  "STA 112": [
    t("Probability & Random Variables", "Mutually Exclusive vs Independent Events", "Mutually exclusive events cannot happen simultaneously (P(A∩B)=0), whereas independent events do not alter each other's probabilities (P(A∩B)=P(A)P(B)).", [["Mutually exclusive: P(A∩B) = 0", ["cannot both", "disjoint", "zero"]], ["Independent: P(A∩B) = P(A)P(B)", ["affect", "product", "conditional"]]]),
    t("Poisson Distribution", "Poisson Process & Binomial Approximation", "Poisson models rare discrete events occurring randomly over continuous time/space at average rate λ (E[X]=Var[X]=λ), approximating Binomial when n is large and p is small (λ = np).", [["Rare events / rate λ", ["rate", "rare", "mean equals variance"]], ["Approximates large-n small-p Binomial", ["large n", "small p", "np"]]]),
    t("Normal Distribution", "Properties of Standard Normal Curve N(0,1)", "Bell-shaped, symmetric around μ=0 where mean=median=mode, total area = 1, ~68.3% within ±1σ, ~95.4% within ±2σ, asymptotes to x-axis.", [["Symmetric bell curve centered at 0", ["bell", "symmetric", "zero", "area 1", "68", "95"]]]),
    t("Probability & Random Variables", "Bayes' Theorem Statement & Purpose", "Bayes' theorem updates prior probability P(A) into posterior P(A|B) = P(B|A)P(A) / P(B) given observed new evidence B.", [["Updates prior to posterior given evidence", ["prior", "posterior", "evidence", "conditional", "p(b|a)"]]]),
    t("Geometric Distribution", "Memoryless Property of Geometric Distribution", "Counting trials until first success, P(X > m+n | X > m) = P(X > n): prior failures do not alter future waiting probability.", [["Past failures do not affect future trials", ["memoryless", "past", "independent", "future"]]]),
    t("Uniform Distribution", "Discrete Uniform vs Continuous Uniform PDF", "Discrete uniform assigns 1/k to each of k outcomes, while continuous uniform on [a,b] has constant density f(x) = 1/(b-a) inside [a,b] and zero elsewhere.", [["Constant probability density 1/(b-a)", ["constant", "equal", "1/(b-a)", "interval"]]]),
    t("Probability & Random Variables", "Axioms of Probability (Kolmogorov)", "For sample space Ω: 1) P(A) ≥ 0, 2) P(Ω) = 1, and 3) for countable pairwise disjoint events A_i, P(∪ A_i) = Σ P(A_i).", [["Non-negative, P(S)=1, additive for disjoint events", ["non negative", "sample space", "disjoint", "sum"]]]),
  ],
  "COS 102": [
    t("Algorithms", "Characteristics of a Good Algorithm", "List all 5 classical properties of an algorithm (Input, Output, Definiteness, Finiteness, Effectiveness).", [], { stem: "List the 5 fundamental properties every valid algorithm must satisfy.", examples: [["Input (0 or more)", ["input"]], ["Output (at least 1)", ["output"]], ["Definiteness (unambiguous)", ["definiteness", "unambiguous"]], ["Finiteness (terminates)", ["finiteness", "terminate"]], ["Effectiveness (feasible steps)", ["effectiveness", "feasible"]]], minExamples: 5 }),
    t("Algorithms", "Pseudocode vs Flowchart", "Pseudocode writes structured algorithm logic in English-like indentation close to code, whereas flowcharts depict control flow graphically using standard ovals, parallelograms, rectangles, and diamonds.", [["Textual structured notation vs visual diagram", ["text", "visual", "diagram", "diamond", "symbol"]]]),
    t("Recursion", "Base Case vs Recursive Case in Recursion", "A recursive function solves sub-problems by calling itself toward a smaller input (recursive case) until reaching a directly solved stopping condition (base case) to prevent stack overflow.", [["Stopping base case prevents stack overflow", ["base case", "stop", "stack overflow"]], ["Progressively shrinks problem size", ["smaller", "calls itself", "recursive"]]]),
    t("Searching Algorithms & Complexity", "Linear Search vs Binary Search", "Linear search scans sequentially in O(n) on any unsorted list, whereas binary search requires a sorted array and halves the interval each step in O(log n).", [["Linear = unsorted O(n)", ["unsorted", "sequential", "o(n)"]], ["Binary = sorted O(log n)", ["sorted", "halve", "middle", "log"]]]),
    t("Asymptotic Complexity", "Meaning of Big-O Notation", "Big-O characterizes an upper asymptotic bound on how algorithm runtime or memory grows as input size n → ∞, ignoring constant factors.", [["Upper growth bound as n grows large", ["upper bound", "growth rate", "input size", "ignore constant"]]]),
    t("Program Development Life Cycle (PDLC)", "Debugging Syntax vs Logic Errors", "Syntax errors violate language grammar and halt compilation, whereas logic errors compile and run cleanly yet compute wrong answers due to flawed algorithm design.", [["Syntax breaks grammar; logic produces wrong result", ["grammar", "compile", "wrong result", "logic"]]]),
    t("Linear Data Structures", "Divide-and-Conquer Strategy", "Divide-and-conquer breaks a large problem into independent smaller sub-problems, solves them recursively, and merges results (e.g., Merge Sort, Binary Search).", [["Divide, solve recursively, combine results", ["break", "subproblem", "recursively", "combine", "merge"]]]),
    t("Problem Solving & Computing Foundations", "Top-Down Modular Decomposition", "Top-down design breaks an overall computing problem iteratively into smaller self-contained sub-modules/procedures until each sub-task is trivial to implement.", [["Stepwise refinement into sub-modules", ["stepwise", "break down", "module", "subproblem"]]]),
  ],
  "CSC 102": [
    t("Process Management", "Process vs Thread", "A process owns an independent isolated memory address space and PCB, whereas threads inside the same process share code, heap, and open files with lighter context switches.", [["Process = isolated memory space", ["isolated", "address space", "pcb"]], ["Thread = shared memory within process", ["share", "lightweight", "same process"]]]),
    t("Process Scheduling", "Deadlock & Coffman's 4 Conditions", "List the 4 Coffman conditions that must hold simultaneously for a resource deadlock to occur.", [], { stem: "List the 4 necessary conditions (Coffman conditions) required for OS deadlock.", examples: [["Mutual Exclusion", ["mutual exclusion"]], ["Hold and Wait", ["hold and wait"]], ["No Preemption", ["no preemption", "non preemptive"]], ["Circular Wait", ["circular wait"]]], minExamples: 4 }),
    t("Memory Management & Paging", "Internal vs External Fragmentation", "Internal fragmentation wastes unused space inside fixed-size allocated frames/blocks; external fragmentation leaves free holes scattered between variable partitions.", [["Internal = wasted inside block", ["inside", "fixed", "page"]], ["External = scattered holes between blocks", ["between", "scatter", "contiguous", "compaction"]]]),
    t("CPU Scheduling", "Context Switching Overhead", "Context switching saves the outgoing CPU registers/PC to its PCB and restores the next process state; it is pure OS overhead doing no direct user work.", [["Save/restore PCB state without user computation", ["pcb", "register", "save", "restore", "overhead"]]]),
    t("OS Types", "Batch, Timesharing, and Real-Time OS", "Batch groups jobs offline without interaction; time-sharing gives interactive users rapid CPU slices; real-time OS (RTOS) enforces deterministic strict deadlines.", [["Time-sharing slices interactively; RTOS meets deadlines", ["batch", "time sharing", "real time", "deadline"]]]),
    t("Process Management", "Ready, Running, and Blocked Process States", "A newly ready process sits in the ready queue waiting for CPU dispatch, runs while holding the core, and enters Blocked/Waiting state when awaiting I/O completion.", [["State transitions Ready -> Running -> Blocked", ["ready", "running", "blocked", "waiting", "i/o"]]]),
    t("Virtual Memory", "Thrashing in Paging Systems", "Thrashing occurs when working sets exceed physical RAM frames, causing constant page faults and disk swapping so CPU utilization collapses.", [["Excessive page faults stalling CPU work", ["page fault", "swap", "ram", "thrashing"]]]),
  ],
  "IFT 101": [
    t("Information Systems", "5 Components of an Information System", "List the 5 core interacting components that form a computer-based Information System.", [], { stem: "List all 5 core components of a computer-based Information System.", examples: [["Hardware", ["hardware"]], ["Software", ["software"]], ["Data / Database", ["data", "database"]], ["Procedures / Processes", ["procedure", "process"]], ["People", ["people", "user"]]], minExamples: 5 }),
    t("Data, Information & Knowledge", "Data vs Information vs Knowledge", "Data consists of raw unprocessed facts/symbols; information is data organized into useful context; knowledge applies experience and rules to information for decision-making.", [["Raw facts -> contextualized -> actionable wisdom", ["raw", "processed", "context", "decision"]]]),
    t("Types of Information Systems", "TPS vs MIS vs DSS", "Transaction Processing Systems (TPS) capture daily operational records; MIS summarizes routine management reports; DSS aids semi-structured ad-hoc strategic analysis.", [["TPS operational, MIS reporting, DSS analytical", ["tps", "mis", "dss", "transaction", "decision"]]]),
    t("Information Systems", "Qualities of Good Information", "Give 5 characteristics that make organizational information valuable for decision making (e.g., Accurate, Timely, Relevant, Complete, Cost-effective).", [], { stem: "List any 5 essential qualities of good/useful information in IFT 101.", examples: [["Accurate / Reliable", ["accurate", "accuracy", "reliable"]], ["Timely", ["timely", "timeliness"]], ["Relevant", ["relevant", "relevance"]], ["Complete", ["complete", "completeness"]], ["Concise / Cost-effective / Accessible", ["concise", "accessible", "verifiable", "cost"]]], minExamples: 4 }),
    t("ICT & Society Impacts", "Manual vs Computerized Information Processing", "Computerized systems achieve vastly higher speed, accuracy, search indexing, and storage density over manual paper ledgers, though requiring infrastructure and security governance.", [["Speed, accuracy, storage density, automation", ["speed", "accuracy", "storage", "manual", "security"]]]),
    t("ICT & Society Impacts", "Digital Divide in ICT", "The digital divide refers to the economic and social gap between communities with reliable ICT devices/broadband literacy and those lacking access.", [["Inequality of access to ICT & digital skills", ["gap", "access", "internet", "inequality", "literacy"]]]),
    t("Information Systems Economics", "Tangible vs Intangible IS Benefits", "Tangible benefits can be quantified directly in currency (reduced payroll, faster billing), whereas intangible benefits improve goodwill, morale, and faster customer satisfaction.", [["Quantifiable financial gains vs qualitative value", ["quantif", "money", "goodwill", "morale", "tangible"]]]),
    t("Information Systems", "Closed vs Open Information Systems", "An open system continuously exchanges data, energy, and feedback with its external business environment, whereas a closed system operates in relative isolation.", [["Interacts with external environment via feedback", ["environment", "feedback", "interact", "isolated"]]]),
  ],
  "IFT 102": [
    t("Visual Basic IDE", "Event-Driven vs Procedural Execution", "In procedural code a program dictates one top-down flow; in event-driven Visual Basic, UI controls wait idly until a user/system event (e.g. Click, Load) triggers a handler.", [["Reacts asynchronously to user/system events", ["event", "click", "handler", "sequential", "user"]]]),
    t("Visual Basic IDE", "Common VB Windows Forms Controls", "List any 5 common Visual Basic Toolbox controls placed on a Form.", [], { stem: "List any 5 standard Visual Basic Toolbox UI controls used when designing Forms.", examples: [["Button / CommandButton", ["button"]], ["TextBox", ["textbox", "text box"]], ["Label", ["label"]], ["ComboBox / ListBox", ["combobox", "listbox"]], ["CheckBox / RadioButton", ["checkbox", "radio"]], ["Timer / PictureBox", ["timer", "picturebox"]]], minExamples: 5 }),
    t("VB Variables & Data Types", "Option Explicit in Visual Basic", "Enabling `Option Explicit` forces every variable to be explicitly declared (`Dim x As Integer`) before use, catching costly typo bugs at compile time.", [["Enforces Dim declaration before variable use", ["declare", "dim", "typo", "compile error"]]]),
    t("VB Variables & Data Types", "Dim vs Const vs Static Declarations", "`Dim` declares mutable procedure/module variables; `Const` stores immutable compile-time constants; `Static` preserves a local variable's value across procedure calls.", [["Dim variable; Const fixed; Static persists", ["dim", "const", "immutable", "static", "persist"]]]),
    t("VB Control Structures", "Sub Procedure vs Function in Visual Basic", "A `Sub` executes actions without returning a value directly to the expression, whereas a `Function` performs work and returns a typed result via `Return` or its function name.", [["Function returns value; Sub does not", ["return", "sub", "function", "value"]]]),
    t("VB Control Structures", "Select Case vs Nested If...ElseIf", "`Select Case` branches cleanly against multiple constant values or ranges of one expression, yielding cleaner readability than deeply nested `If...ElseIf` blocks.", [["Multi-way branch on single test expression", ["multiple", "branch", "readability", "expression"]]]),
    t("VB Variables & Data Types", "Scope of Local vs Global (Module) Variables", "Local variables declared inside a `Sub`/`Function` live only during that routine, whereas module/public variables are visible across procedures in the form or module.", [["Procedure-level lifetime vs module-wide visibility", ["local", "procedure", "module", "public", "scope"]]]),
    t("VB Control Structures", "Do While vs Do Until Loops in VB", "`Do While` continues looping as long as its condition evaluates True, whereas `Do Until` continues looping until its condition becomes True.", [["While runs when True; Until stops when True", ["while", "true", "until", "false"]]]),
  ],
  "IFT 104": [
    t("Linux Permissions & Security", "Linux User, Group, and Other Permissions (rwx)", "Linux file mode assigns Read (4), Write (2), and Execute (1) separately to Owner (u), Group (g), and Others (o), managed via `chmod` and `chown`.", [["Owner/Group/Others triads & 4/2/1 bits", ["owner", "group", "others", "read", "write", "execute", "chmod"]]]),
    t("System Services & CLI Tools", "Common Linux System Administration Commands", "List any 5 essential Linux shell commands used by system administrators to inspect files, processes, or networks.", [], { stem: "List any 5 essential Linux administration CLI commands (e.g. directory listing, process check, permissions).", examples: [["ls / cd / pwd", ["ls", "cd", "pwd"]], ["chmod / chown", ["chmod", "chown"]], ["ps / top / htop", ["ps", "top", "htop"]], ["grep / cat / tail", ["grep", "cat", "tail"]], ["df / du / free", ["df", "du", "free"]], ["systemctl / service / ping", ["systemctl", "ping", "ip", "ifconfig"]]], minExamples: 5 }),
    t("System Services & CLI Tools", "Root / Sudo Principle of Least Privilege", "Administrators log in as ordinary non-privileged users and invoke `sudo` solely for elevated commands rather than staying permanently logged in as `root`, limiting blast radius.", [["Use elevated sudo sparingly, avoid constant root", ["sudo", "root", "least privilege", "mistake", "audit"]]]),
    t("System Backup & Recovery", "Full vs Incremental vs Differential Backup", "Full copies everything; Differential copies all changes since the last Full backup; Incremental copies only changes since the very last backup (fastest backup, multi-tape restore).", [["Incremental = since last backup; Differential = since full", ["full", "incremental", "differential", "restore", "speed"]]]),
    t("Linux Permissions & Security", "Absolute vs Relative File Paths", "Absolute paths begin from root `/` (e.g., `/etc/passwd`) uniquely regardless of working directory, whereas relative paths traverse from current directory (`.`, `..`).", [["Root / origin vs current directory relative", ["root", "/", "working directory", "current"]]]),
    t("System Services & CLI Tools", "Standard Streams (stdin, stdout, stderr) & Piping", "Linux processes read stdin (FD 0), write normal output to stdout (FD 1), and log errors to stderr (FD 2); piping (`|`) connects stdout of one command into stdin of the next.", [["FD 0/1/2 & pipe operator |", ["stdin", "stdout", "stderr", "pipe", "redirect"]]]),
    t("System Services & CLI Tools", "Daemons and Systemd Services", "A daemon is a background server process (e.g., `sshd`, `nginx`) managed via `systemctl start/enable/status` without attaching directly to an interactive terminal.", [["Background non-interactive system service", ["background", "daemon", "systemctl", "service"]]]),
    t("System Backup & Recovery", "3-2-1 Backup Strategy", "The 3-2-1 rule preserves 3 total copies of critical data across at least 2 distinct storage media types with 1 copy stored off-site (or immutable cloud).", [["3 copies, 2 media types, 1 offsite", ["3 copies", "2", "offsite", "media"]]]),
  ],
  "TCS 101": [
    t("Telecommunication Foundations", "Elements of a Telecommunication System", "Shannon's model comprises an Information Source, Transmitter (encoder/modulator), Transmission Channel (subject to noise), Receiver (demodulator/decoder), and Destination.", [["Source, Transmitter, Channel, Receiver, Destination", ["source", "transmitter", "channel", "receiver", "noise"]]]),
    t("Analog & Digital Signals", "Analog vs Digital Signals", "Analog signals vary continuously over time and amplitude, whereas digital signals assume discrete finite levels/symbols enabling noise regeneration and compression.", [["Continuous amplitude vs discrete levels/binary", ["continuous", "discrete", "noise", "regeneration"]]]),
    t("Transmission Media", "Guided vs Unguided Transmission Media", "List 2 guided (wired) and 2 unguided (wireless) telecommunication transmission media (at least 4 total).", [], { stem: "List at least 4 telecommunication transmission media spanning guided and unguided channels.", examples: [["Twisted Pair (UTP/STP)", ["twisted pair", "utp", "cat5", "cat6"]], ["Coaxial Cable", ["coaxial", "coax"]], ["Optical Fiber", ["fiber", "optical fiber"]], ["Radio / Terrestrial Microwave", ["radio", "microwave"]], ["Satellite / Infrared", ["satellite", "infrared"]]], minExamples: 4 }),
    t("Optical Fiber Transmission", "Total Internal Reflection in Optical Fiber", "A high-refractive-index glass core surrounded by lower-index cladding traps light pulses via total internal reflection, offering ultra-high bandwidth and EMI immunity.", [["Core > cladding refractive index + EMI immunity", ["core", "cladding", "refractive", "interference", "bandwidth"]]]),
    t("Multiplexing (FDM & TDM)", "FDM vs TDM Multiplexing", "Frequency-Division Multiplexing splits channel bandwidth into distinct carrier frequency bands simultaneously, while Time-Division Multiplexing assigns rotating full-bandwidth time slots.", [["FDM shares frequency; TDM shares time slots", ["frequency", "fdm", "time slot", "tdm", "simultaneous"]]]),
    t("Modulation", "Why Modulation is Necessary in Telecom", "Modulation translates low-frequency baseband info onto high-frequency carriers to shrink antenna sizes (λ/4), prevent mutual channel interference, and fight noise.", [["Practical antenna size & multiplexing over RF", ["antenna", "frequency", "interference", "carrier", "baseband"]]]),
    t("Transmission Time & Bandwidth", "Bandwidth vs Throughput", "Bandwidth is theoretical maximum link bit capacity per second (bps) or Hz span, whereas throughput is actual achieved net data transfer rate under latency/protocol overhead.", [["Theoretical capacity vs actual achieved speed", ["maximum", "theoretical", "actual", "overhead"]]]),
    t("Telecommunication Foundations", "Simplex, Half-Duplex, and Full-Duplex Modes", "Simplex flows one-way only (broadcast TV), half-duplex alternates directions (walkie-talkie), and full-duplex transmits and receives concurrently (telephone/Ethernet).", [["One-way vs alternating vs simultaneous bidirectional", ["simplex", "half duplex", "full duplex", "simultaneous"]]]),
  ],
  "TCS 102": [
    t("Circuit vs Packet Switching", "Circuit Switching vs Packet Switching", "Circuit switching reserves a dedicated end-to-end physical path upfront (guaranteed delay, idle waste); packet switching splits data into routed packets for shared statistical multiplexing.", [["Dedicated circuit vs shared dynamic packets", ["dedicated", "path", "packet", "statistical", "share"]]]),
    t("OSI Reference Model", "OSI 7 Layers in Stack Order", "List the 7 layers of the ISO OSI Reference Model (Physical through Application).", [], { stem: "List any 5 of the 7 layers of the ISO OSI Reference Model.", examples: [["Physical Layer", ["physical"]], ["Data Link Layer", ["data link", "datalink"]], ["Network Layer", ["network"]], ["Transport Layer", ["transport"]], ["Session Layer", ["session"]], ["Presentation Layer", ["presentation"]], ["Application Layer", ["application"]]], minExamples: 5 }),
    t("Enterprise Routing & OSI", "Switch (Layer 2) vs Router (Layer 3)", "Switches forward Ethernet frames within a LAN using MAC addresses, whereas routers forward IP packets across distinct subnets using IP addresses and routing tables.", [["Switch = MAC/LAN L2; Router = IP/inter-network L3", ["mac", "frame", "switch", "ip", "router", "packet"]]]),
    t("Packet Switching & Store-and-Forward", "Store-and-Forward Packet Delay Components", "Total nodal delay comprises processing delay, queuing delay in buffers, serialization/transmission delay (L/R), and physical propagation delay (d/s).", [["Transmission L/R, propagation d/s, queuing, processing", ["transmission", "propagation", "queuing", "processing"]]]),
    t("Transmission Impairments", "Attenuation vs Crosstalk vs Thermal Noise", "Attenuation weakens signal power with distance; crosstalk couples unwanted energy from adjacent pairs; thermal noise arises from random electron thermal agitation.", [["Distance loss, adjacent coupling, thermal agitation", ["attenuation", "crosstalk", "thermal", "distance", "coupling"]]]),
    t("Circuit vs Packet Switching", "Virtual Circuit vs Datagram Packet Networks", "Datagram networks route each packet independently via destination IP without setup, while virtual circuits establish signaling labels so packets follow one pinned path in order.", [["Stateless independent routing vs pre-signaled VC path", ["independent", "virtual circuit", "setup", "label", "path"]]]),
    t("OSI Reference Model", "Encapsulation Across Protocol Layers", "Going down the sender stack, each layer wraps the upper PDU with its own header (and trailer at Data Link): Data → Segment → Packet → Frame → Bits.", [["Headers added downward: segment, packet, frame, bits", ["header", "segment", "packet", "frame", "encapsulation"]]]),
  ],
  "COS 201": [
    t("Programming Paradigms & Languages", "Procedural vs Object-Oriented Paradigms", "Procedural programming decomposes tasks into sequential functions acting on separate data, while OOP bundles state and methods inside cohesive class objects with encapsulation and polymorphism.", [["Functions + external data vs encapsulated objects", ["function", "object", "class", "encapsulat", "data"]]]),
    t("C++ Syntax, Types & Arrays", "Static Typing vs Dynamic Typing", "Statically typed languages (C++, Java) check variable types at compile time catching mismatches early, whereas dynamically typed languages resolve types at runtime.", [["Compile-time vs runtime type enforcement", ["compile", "runtime", "static", "dynamic", "type"]]]),
    t("C++ Structured Programming", "Entry-Controlled (`while`/`for`) vs Exit-Controlled (`do-while`) Loops", "Entry-controlled loops test the guard condition before iteration 1 (running ≥0 times), whereas `do-while` runs the body once first before checking (running ≥1 time).", [["Runs 0+ times vs guaranteed at least 1 pass", ["before", "after", "at least once", "do while"]]]),
    t("Pass-by-Reference", "Function Overloading in C++", "Function overloading defines multiple functions sharing one name within a scope provided their parameter types or counts differ so the compiler resolves the right call.", [["Same name, distinct parameter signatures", ["same name", "parameter", "signature", "compile"]]]),
    t("C++ Operators & Expressions", "Prefix (++i) vs Postfix (i++) Increment", "Prefix `++i` increments `i` first and yields the updated value, whereas postfix `i++` yields the old value first before incrementing `i`.", [["Pre-increment returns new; post-increment returns old", ["before", "after", "old value", "new value"]]]),
    t("Problem Solving & PDLC", "Syntax Errors vs Semantic/Logic Errors vs Runtime Crashes", "Syntax errors fail parsing/compilation, logic errors execute cleanly but output wrong results, and runtime errors crash mid-execution (e.g., division by zero).", [["Compile rejection vs wrong result vs crash", ["syntax", "logic", "runtime", "division by zero"]]]),
  ],
  "COS 202": [
    t("OOP Principles", "Encapsulation & Access Modifiers", "Encapsulation hides internal fields behind `private` access and exposes controlled `public` getters/setters or methods, protecting class invariants.", [["Hide internal data with private + public methods", ["private", "public", "hide", "protect", "invariant"]]]),
    t("OOP Principles", "Method Overloading vs Method Overriding", "Overloading binds same-named methods with different parameters at compile time; overriding redefines an inherited superclass method with the same signature in a subclass at runtime.", [["Compile-time different params vs runtime subclass override", ["overload", "override", "signature", "subclass", "runtime"]]]),
    t("Exception Handling & OOP", "Checked vs Unchecked Exceptions in Java", "Checked exceptions (e.g. `IOException`) must be caught or declared via `throws` at compile time; unchecked `RuntimeException`s (e.g. `NullPointerException`) are not compiler-enforced.", [["Compile-enforced vs RuntimeException", ["checked", "unchecked", "compile", "throws", "runtimeexception"]]]),
    t("Trees & Traversals", "Binary Search Tree (BST) Search & Insertion Rule", "In a BST, every node's left subtree keys are strictly smaller and right subtree keys strictly larger, giving O(h) lookup and sorted keys on In-Order traversal.", [["Left < root < right & In-Order yields sorted keys", ["left", "right", "smaller", "larger", "in order"]]]),
    t("Sorting", "Merge Sort vs Quick Sort", "Merge Sort guarantees O(n log n) worst-case stability using O(n) extra merge memory; Quick Sort sorts in-place in average O(n log n) but degrades to O(n²) on bad pivots.", [["Worst-case O(n log n) stable vs in-place pivot-sensitive", ["merge", "quick", "worst case", "space", "pivot"]]]),
    t("Graphs", "BFS vs DFS Graph Traversal", "Breadth-First Search explores level-by-level via a Queue finding shortest unweighted paths; Depth-First Search dives deep via a Stack/recursion for topological sort or cycle checks.", [["BFS uses Queue (shortest path); DFS uses Stack", ["bfs", "dfs", "queue", "stack", "level"]]]),
  ],
  "CSC 202": [
    t("Motherboard & System Architecture", "CPU System Buses (Data, Address, Control)", "The Address bus specifies target memory locations (width bounds max RAM), Data bus transfers read/write payloads, and Control bus carries timing, R/W, and IRQ signals.", [["Address width, Data payload, Control coordination", ["address", "data", "control", "bus"]]]),
    t("Cache Hierarchy & Memory", "Why L1/L2/L3 Cache Exists Between CPU & DRAM", "Caches hold frequently accessed blocks in fast expensive SRAM near the execution core via temporal and spatial locality to bridge the speed gap to slower DRAM.", [["Fast SRAM exploiting locality to hide DRAM latency", ["sram", "fast", "locality", "dram", "latency"]]]),
    t("BIOS, UEFI & Boot Sequence", "POST & Bootstrap Boot Process (BIOS/UEFI)", "On power-on, firmware runs POST hardware diagnostics, initializes devices, loads the bootloader from ESP/MBR into RAM, and transfers control to the OS kernel.", [["POST -> Bootloader -> OS Kernel handoff", ["post", "bios", "uefi", "bootloader", "kernel"]]]),
    t("Hardware Installation & ESD Safety", "Preventing Electrostatic Discharge (ESD) During Repair", "Technicians ground themselves via an anti-static wrist strap on an ESD mat and handle PCBs/DIMMs strictly by their insulated edges.", [["Anti-static wrist strap, mat, edge handling", ["wrist strap", "static", "ground", "edge"]]]),
    t("Input & Output Devices", "Core Hardware Units Inside a Desktop System Unit", "List any 5 essential internal components inside a desktop PC case.", [], { stem: "List any 5 core internal hardware components housed inside a desktop computer chassis.", examples: [["Motherboard", ["motherboard"]], ["CPU / Processor", ["cpu", "processor"]], ["RAM / Memory Modules", ["ram", "memory"]], ["PSU / Power Supply Unit", ["psu", "power supply"]], ["SSD / HDD Storage Drive", ["ssd", "hdd", "hard drive"]], ["GPU / Graphics Card / Cooling Fan", ["gpu", "graphics", "fan", "heatsink"]]], minExamples: 5 }),
    t("Power Supply & Electrical Safety", "UPS vs Surge Protector", "A surge protector only clamps high-voltage spikes, whereas an Uninterruptible Power Supply (UPS) adds a battery/inverter to sustain power smoothly through blackouts for safe shutdown.", [["Voltage spike clamping vs battery blackout continuity", ["battery", "blackout", "surge", "backup", "ups"]]]),
  ],
  "CSC 203": [
    t("Propositional Logic & Connectives", "Tautology, Contradiction, and Contingency", "A tautology is true under every truth assignment (e.g. P∨¬P); a contradiction is always false (P∧¬P); a contingency is true for some rows and false for others.", [["Always true, always false, mixed truth values", ["tautology", "contradiction", "contingency", "always true", "always false"]]]),
    t("Propositional Logic & Connectives", "Converse, Inverse, and Contrapositive of P → Q", "For conditional P → Q: converse is Q → P, inverse is ¬P → ¬Q, and contrapositive is ¬Q → ¬P (which is always logically equivalent to P → Q).", [["Contrapositive ¬Q → ¬P is logically equivalent", ["converse", "inverse", "contrapositive", "equivalent"]]]),
    t("Laws of Boolean Algebra", "De Morgan's Laws in Boolean Logic", "State both Boolean De Morgan's identities: ¬(P ∧ Q) ≡ ¬P ∨ ¬Q and ¬(P ∨ Q) ≡ ¬P ∧ ¬Q.", [["Break the bar / change the sign (AND ↔ OR)", ["not", "and", "or", "equivalent", "negat"]]]),
    t("Basic & Derived Logic Gates", "Fundamental vs Derived Logic Gates", "List 5 standard digital logic gates taught in CSC 203 (e.g., AND, OR, NOT, NAND, NOR, XOR, XNOR).", [], { stem: "List any 5 standard Boolean logic gates studied in CSC 203.", examples: [["AND Gate", ["and"]], ["OR Gate", ["or"]], ["NOT / Inverter", ["not", "inverter"]], ["NAND Gate", ["nand"]], ["NOR Gate", ["nor"]], ["XOR / XNOR Gate", ["xor", "xnor"]]], minExamples: 5 }),
    t("Basic & Derived Logic Gates", "XOR vs XNOR Gate Behavior", "XOR outputs 1 when inputs differ (A≠B, odd-parity detector), whereas XNOR outputs 1 when inputs match (A=B, equivalence gate).", [["XOR = differs (A != B); XNOR = matches (A == B)", ["differ", "same", "equal", "parity", "equivalence"]]]),
    t("Truth Tables & Circuit Evaluation", "Minterms (SOP) vs Maxterms (POS)", "A minterm is a product (AND) term equaling 1 for a single row combined into Sum-of-Products; a maxterm is a sum (OR) term equaling 0 for one row combined into Product-of-Sums.", [["SOP sums 1-rows; POS multiplies 0-rows", ["minterm", "maxterm", "sum of products", "product of sums"]]]),
    t("Propositional Logic & Connectives", "Universal vs Existential Quantifiers (∀, ∃)", "Universal quantifier ∀x P(x) asserts P holds for every domain member (refuted by one counterexample); existential ∃x P(x) asserts at least one element satisfies P.", [["For all (∀) vs there exists at least one (∃)", ["for all", "every", "exists", "counterexample"]]]),
  ],
  "CSC 206": [
    t("Semantic HTML5", "Purpose of Semantic HTML5 Elements", "Semantic tags (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`) describe structural meaning rather than presentation alone, improving SEO indexing and screen-reader accessibility.", [["Meaningful structure for SEO & accessibility", ["meaning", "seo", "accessibility", "screen reader", "header"]]]),
    t("XML & Markup", "Well-Formed XML Requirements", "Well-formed XML needs a single root element, strictly closed nested tags (no overlap), quoted attributes, and case-sensitive matching start/end names.", [["Single root, properly nested/closed, case-sensitive", ["root", "close", "nested", "case sensitive", "quote"]]]),
    t("E-Commerce Models", "Core E-Commerce Business Models", "List the 4 major e-commerce transaction models (B2B, B2C, C2C, C2B/G2C) with brief distinction.", [], { stem: "List any 4 major e-commerce transaction models (e.g., B2B, B2C, C2C).", examples: [["B2B (Business-to-Business)", ["b2b", "business to business"]], ["B2C (Business-to-Consumer)", ["b2c", "business to consumer"]], ["C2C (Consumer-to-Consumer)", ["c2c", "consumer to consumer"]], ["C2B / G2C / B2G", ["c2b", "g2c", "b2g", "government"]]], minExamples: 4 }),
    t("CSS Box Model", "CSS Box Model Layers Inside-to-Outside", "Every HTML element forms nested rectangular boxes: innermost Content area, surrounded by Padding, Border, and outer transparent Margin spacing neighbors.", [["Content -> Padding -> Border -> Margin", ["content", "padding", "border", "margin"]]]),
    t("DHTML & Scripting", "Components Forming Dynamic HTML (DHTML)", "DHTML blends HTML (structure), CSS (presentation), JavaScript (client behavior), and the DOM API so pages update interactively after load without full server reloads.", [["HTML + CSS + JS + DOM live manipulation", ["html", "css", "javascript", "dom"]]]),
    t("HTTP & Web Request Flow", "GET vs POST HTTP Request Methods", "GET encodes parameters in the URL query string and should be idempotent/read-only, while POST sends payloads in the HTTP body for state updates, uploads, or sensitive form submissions.", [["GET URL/read-only vs POST request body/state change", ["url", "body", "idempotent", "form", "sensitive"]]]),
    t("HTTP & Web Request Flow", "Stateless HTTP & Session Cookies", "HTTP is stateless (each request is independent), so servers issue small Session IDs inside HTTP Cookies so browsers maintain authentication and shopping-cart state.", [["Cookies maintain user/cart session across stateless HTTP", ["stateless", "cookie", "session", "cart", "login"]]]),
  ],
  "CSC 208": [
    t("C++ Structured Programming", "Top-Down Modularity & Function Decomposition", "Breaking a C++ program into small single-purpose functions avoids code duplication, simplifies unit debugging, and keeps `main()` readable.", [["Reuse, maintainability, isolated debugging", ["reuse", "debug", "modular", "readable"]]]),
    t("Sentinel Loops & Input Validation", "Counter-Controlled vs Sentinel-Controlled Loops", "Counter-controlled loops repeat a predetermined integer count (`for (i=0; i<N; i++)`), while sentinel loops repeat until the user enters a designated termination marker (e.g. `-1`).", [["Fixed count vs special stopping sentinel input", ["count", "known", "sentinel", "marker", "stop"]]]),
    t("C++ Selection & Conditions", "Dangling-Else Problem & Brace Scope `{}`", "In nested `if/else` statements without braces, `else` binds to the nearest unmatched `if`; enclosing blocks in `{}` avoids subtle indentation-driven logic bugs.", [["else binds to nearest if; braces prevent ambiguity", ["nearest", "brace", "curly", "ambigu"]]]),
    t("Loop Tracing & Iteration", "`break` vs `continue` Inside C++ Loops", "`break` immediately exits the enclosing loop/switch completely, whereas `continue` skips only the remainder of the current iteration and proceeds to the next pass.", [["break exits loop; continue skips to next pass", ["exit", "terminate", "skip", "next iteration"]]]),
    t("Pass-by-Reference & Function Overloading", "`const` Reference Parameters (`const int&`)", "Passing `const T&` avoids copying large objects (speed) while promising the compiler the callee cannot accidentally mutate the caller's data.", [["Zero-copy efficiency + read-only protection", ["no copy", "fast", "read only", "modify", "protect"]]]),
    t("C++ Functions & cmath Library", "Standard `<cmath>` Functions in C++", "List any 5 mathematical functions provided by the C++ `<cmath>` header.", [], { stem: "List any 5 mathematical functions provided by the C++ `<cmath>` library (e.g. square root, power, rounding).", examples: [["sqrt(x)", ["sqrt"]], ["pow(x, y)", ["pow"]], ["abs(x) / fabs(x)", ["abs", "fabs"]], ["floor(x) / ceil(x)", ["floor", "ceil"]], ["sin / cos / log / exp", ["sin", "cos", "tan", "log", "exp"]]], minExamples: 5 }),
    t("C++ Expression Tracing", "Local Scope vs Global Variables & Shadowing", "A local variable exists only inside its enclosing `{}` block and hides any identically named global variable (shadowing); globals risk unintended cross-function side effects.", [["Block lifetime, shadowing, shared side effects", ["local", "global", "block", "shadow", "side effect"]]]),
  ],
  "ENT 211": [
    t("Entrepreneurship", "Entrepreneur vs Intrapreneur", "An entrepreneur risks personal/venture capital founding an independent business, while an intrapreneur innovates new products or ventures inside an established parent corporation.", [["Independent founder vs internal corporate innovator", ["independent", "own business", "inside", "company", "risk"]]]),
    t("Entrepreneurship & Business Strategy", "Core Contents of a Business Plan", "List any 5 key sections included in a formal bankable business plan.", [], { stem: "List any 5 essential sections of a structured Business Plan.", examples: [["Executive Summary", ["executive summary"]], ["Market / Industry Analysis", ["market analysis", "market research", "customer"]], ["Marketing & Sales Strategy", ["marketing plan", "sales strategy"]], ["Operations / Management Plan", ["operations", "management", "organization"]], ["Financial Projections / Cash Flow", ["financial", "cash flow", "budget", "revenue"]]], minExamples: 5 }),
    t("Break-Even & Profit Planning", "Fixed Costs vs Variable Costs & Break-Even Point", "Fixed costs (rent, salaries) stay constant regardless of output, variable costs (raw materials) scale with units produced, and break-even occurs where Total Revenue equals Total Cost.", [["Constant fixed vs per-unit variable; TR = TC", ["fixed", "variable", "revenue equals cost", "zero profit"]]]),
    t("Working Capital", "Importance of Working Capital Management", "Working capital (Current Assets minus Current Liabilities) funds daily payroll, inventory, and bills; even profitable startups fail if cash illiquidity prevents paying short-term obligations.", [["Current assets - liabilities for daily liquidity", ["liquidity", "cash flow", "current asset", "current liabilit", "daily"]]]),
    t("Profitability", "Debt Financing vs Equity Financing", "Debt borrows repayable principal plus interest without diluting ownership (loans/bonds); equity raises capital by selling ownership shares without mandatory loan repayments.", [["Borrowed interest-bearing vs ownership dilution", ["loan", "interest", "ownership", "shares", "equity"]]]),
    t("Entrepreneurship & Management Principles", "Sole Proprietorship vs Limited Liability Company (LLC)", "A sole proprietorship is cheap/simple to register but exposes personal assets to unlimited liability; an LLC separates legal personality protecting owners' personal wealth.", [["Unlimited personal liability vs corporate limited liability", ["unlimited", "limited liability", "personal asset", "separate legal"]]]),
    t("Entrepreneurship & Business Strategy", "Sources of Nigerian SME Startup Finance", "List any 4 formal or informal sources of capital for launching a small business in Nigeria.", [], { stem: "List any 4 viable sources of startup capital for entrepreneurs in Nigeria.", examples: [["Personal Savings / Bootstrapping", ["savings", "personal"]], ["Family and Friends", ["family", "friend"]], ["Commercial / Microfinance / BOI Loans", ["bank", "loan", "microfinance", "boi"]], ["Angel Investors / Venture Capital / Cooperatives", ["angel", "venture capital", "cooperative", "grant"]]], minExamples: 4 }),
  ],
  "IFT 203": [
    t("Semantic HTML5", "HTML Elements vs Attributes", "An HTML element consists of opening tag, content, and closing tag (structure), while attributes inside the start tag provide extra metadata like `href`, `src`, `id`, or `alt`.", [["Tag+content building block vs start-tag modifier", ["tag", "content", "attribute", "href", "metadata"]]]),
    t("CSS Box Model", "`box-sizing: content-box` vs `border-box`", "Under default `content-box`, padding and border add onto declared width; under `border-box`, declared width absorbs padding and border so layout grids stay predictable.", [["Padding/border added outside vs absorbed inside width", ["width", "padding", "border", "border box", "content box"]]]),
    t("Event Propagation & DOM Flow", "DOM Event Capturing, Bubbling, and `stopPropagation()`", "Browser events travel down from `document` to the target (Capture phase), trigger on the target, and ascend back up parents (Bubble phase) unless halted via `stopPropagation()`.", [["Capture down, target fires, bubble up", ["capture", "bubble", "target", "parent", "stoppropagation"]]]),
    t("JavaScript & DOM", "`var`, `let`, and `const` Scoping in JavaScript", "`var` is function-scoped and hoisted; `let` and `const` are block-scoped (`{}`) with temporal dead zone (`const` also blocks variable reassignment).", [["Function vs block scope + reassignment", ["function scope", "block scope", "reassign", "const", "let", "var"]]]),
    t("CSS Selectors & Specificity", "CSS Inline, Internal, and External Stylesheets", "Inline `style=` targets one tag with highest specificity; internal `<style>` lives in `<head>` for one page; external `.css` linked cleanly lets browsers cache shared rules across a whole site.", [["Inline per-tag, internal per-page, external site-wide", ["inline", "internal", "external", "cache", "reusable"]]]),
    t("JavaScript & DOM", "Client-Side vs Server-Side Web Scripting", "Client-side JavaScript updates the DOM and validates forms immediately in the user's browser; server-side scripts securely query databases and enforce business/auth rules.", [["Browser UI speed vs server database & security", ["browser", "client", "server", "database", "security"]]]),
    t("JavaScript & DOM", "Common DOM Manipulation API Methods", "List any 4 JavaScript DOM methods or properties used to select or update page elements.", [], { stem: "List any 4 JavaScript DOM API methods/properties used to locate or modify HTML elements.", examples: [["getElementById / querySelector", ["getelementbyid", "queryselector"]], ["addEventListener", ["addeventlistener"]], ["textContent / innerHTML", ["textcontent", "innerhtml"]], ["createElement / appendChild", ["createelement", "appendchild", "classlist"]]], minExamples: 4 }),
  ],
  "IFT 205": [
    t("IT Security Hygiene", "CIA Triad of Information Security", "List and briefly explain the 3 core pillars of the CIA information security triad.", [], { stem: "State and define all 3 pillars of the CIA Information Security Triad.", examples: [["Confidentiality (authorized access only)", ["confidentiality"]], ["Integrity (accuracy & untampered data)", ["integrity"]], ["Availability (reliable uptime when needed)", ["availability"]]], minExamples: 3 }),
    t("Cloud & Modern IT Services", "IaaS vs PaaS vs SaaS Cloud Models", "IaaS rents raw virtual machines/storage (e.g. EC2), PaaS gives managed app runtimes/databases, and SaaS delivers ready-to-use browser apps like Gmail or Office 365.", [["Infrastructure VMs vs managed platform vs turnkey app", ["iaas", "paas", "saas", "infrastructure", "platform", "software"]]]),
    t("Internet Protocols & Services", "Role of DNS vs HTTP on the Internet", "DNS translates human-friendly domain names into numeric IP addresses, while HTTP governs the request/response transfer of web pages and API resources.", [["DNS name-to-IP resolution; HTTP web transfer", ["dns", "domain", "ip", "http", "web"]]]),
    t("IT Security Hygiene", "Phishing vs Ransomware Malware", "Phishing socially engineers victims via fake emails/sites to steal credentials; ransomware encrypts victim files and demands payment for decryption keys.", [["Credential theft deception vs file-locking extortion", ["phishing", "credential", "ransomware", "encrypt", "extort"]]]),
    t("IT Data Encoding & Files", "ASCII vs Unicode (UTF-8)", "ASCII uses 7 bits covering 128 English characters; UTF-8 is a variable-width Unicode encoding preserving ASCII compatibility while supporting over a million global scripts and emojis.", [["7-bit English limit vs universal multilingual Unicode", ["ascii", "128", "unicode", "utf", "international"]]]),
    t("Software Development Lifecycle", "Authentication vs Authorization", "Authentication verifies claimed user identity (`who are you?`, e.g., password/MFA), while authorization determines permitted actions/resources (`what may you access?`).", [["Identity verification vs access permissions", ["identity", "who", "permission", "access", "role"]]]),
  ],
  "IFT 211": [
    t("Combinational vs Sequential", "Combinational vs Sequential Digital Circuits", "Combinational outputs depend solely on current inputs (MUX, Adder); sequential circuits include flip-flop memory elements so outputs depend on both inputs and prior state.", [["Memoryless current inputs vs clock/state history", ["current input", "memory", "flip flop", "state", "clock"]]]),
    t("Digital Logic Design", "Universal Logic Gates (NAND & NOR)", "NAND and NOR are functionally complete universal gates because NOT, AND, and OR functions—and any arbitrary combinational circuit—can be realized using only NANDs or only NORs.", [["Can implement NOT, AND, OR / any gate", ["universal", "not and or", "any circuit", "construct"]]]),
    t("Karnaugh Maps (K-Maps)", "Simplification Principle Using Karnaugh Maps", "Adjacent K-map cells (including wrap-around edges) differ in exactly 1 variable via Gray coding; grouping 1s in powers of 2 eliminates changing literals to minimize gate count.", [["Power-of-2 adjacent Gray-coded groups cancel variables", ["adjacent", "power of 2", "gray", "eliminate", "minimize"]]]),
    t("Combinational vs Sequential", "Half Adder vs Full Adder", "A Half Adder adds two bits (A, B) producing Sum and Carry; a Full Adder accepts three bits (A, B, C_in) enabling multi-bit ripple-carry chaining.", [["2 inputs vs 3 inputs including carry-in", ["half adder", "full adder", "carry in", "3 input", "2 input"]]]),
    t("Number Systems & Complements", "Advantages of Two's Complement Arithmetic", "Two's complement provides a unique zero representation and lets addition and subtraction execute using identical binary adder hardware without separate sign checks.", [["Single zero & unified adder/subtractor hardware", ["unique zero", "single zero", "subtraction", "adder"]]]),
    t("Combinational vs Sequential", "Multiplexer (MUX) vs Demultiplexer (DEMUX)", "A MUX selects one of 2^n data inputs onto a single output using n select lines; a DEMUX routes one input line onto one of 2^n selected outputs.", [["Many-to-one data selector vs one-to-many distributor", ["selector", "many to one", "one to many", "select line"]]]),
    t("Digital Logic Design", "Edge-Triggered Flip-Flop vs Level-Sensitive Latch", "A latch stays transparent throughout an active enable level, whereas an edge-triggered flip-flop updates stored Q strictly at a rising or falling clock edge.", [["Level transparency vs synchronous clock transition", ["level", "clock edge", "rising", "falling", "transparent"]]]),
    t("Laws of Boolean Algebra", "Absorption & Consensus Laws in Boolean Simplification", "Boolean absorption simplifies A + A·B = A and A·(A + B) = A, collapsing redundant product literals without altering truth-table output.", [["A + AB = A collapses redundant terms", ["a + ab", "redundant", "simplify", "absorb"]]]),
  ],
  "IFT 212": [
    t("CPU & ISA Architecture", "RISC vs CISC Instruction Set Architecture", "RISC uses fixed-width simple instructions, Load/Store memory model, and many registers ideal for pipelining; CISC offers variable-length rich instructions executing multi-step tasks.", [["Fixed simple Load/Store vs complex variable length", ["risc", "cisc", "fixed", "register", "pipeline", "load"]]]),
    t("CPU & ISA Architecture", "General Purpose CPU Registers (PC, IR, MAR, MDR, ACC)", "List any 4 core CPU registers and state their brief hardware duties.", [], { stem: "List any 4 dedicated CPU registers involved in instruction fetch/execution (e.g. PC, IR, MAR, MDR).", examples: [["Program Counter (PC)", ["program counter", "pc"]], ["Instruction Register (IR)", ["instruction register", "ir"]], ["Memory Address Register (MAR)", ["mar", "memory address"]], ["Memory Data/Buffer Register (MDR/MBR)", ["mdr", "mbr", "memory data"]], ["Accumulator / Status Flags", ["accumulator", "status", "flag"]]], minExamples: 4 }),
    t("ALU & Bitwise Instructions", "Instruction Pipelining & Pipeline Hazards", "Pipelining overlaps Fetch, Decode, Execute, Memory, and Writeback stages across instructions to lift throughput, facing Structural, Data, and Control (branch) hazards.", [["Overlapped instruction stages + structural/data/branch hazards", ["overlap", "throughput", "hazard", "branch", "data", "stall"]]]),
    t("Memory Architecture & Buses", "SRAM vs DRAM Memory Technologies", "SRAM stores bits using 6-transistor flip-flops needing no refresh (ultra-fast L1/L2 cache); DRAM stores bits on leaky capacitors requiring periodic refresh (high-density main RAM).", [["Flip-flop no-refresh cache vs capacitor-refresh main RAM", ["sram", "dram", "capacitor", "refresh", "cache", "transistor"]]]),
    t("Boolean Algebra", "Logical Shift vs Arithmetic Right Shift", "Logical right shift inserts 0 at the MSB, whereas Arithmetic Right Shift replicates the existing MSB sign bit to preserve signed negative values during division by 2.", [["Zero fill vs sign-bit extension", ["sign bit", "msb", "preserve", "zero", "negative"]]]),
    t("CPU Architecture", "Interrupt-Driven I/O vs Polling (Programmed I/O)", "Polling wastes CPU cycles spinning on device status flags, while Interrupt-Driven I/O lets the CPU run useful work until peripherals signal an IRQ on completion.", [["Eliminates busy-waiting via async hardware IRQ", ["busy wait", "polling", "interrupt", "irq", "efficient"]]]),
    t("CPU & ISA Architecture", "Direct Mapping vs Set-Associative Cache", "Direct-mapped cache maps each memory block to one fixed line (fast lookup, conflict misses); N-way set-associative allows N candidate slots per set cutting thrashing misses.", [["One fixed slot vs N candidate slots per set", ["conflict", "associative", "slot", "set", "miss"]]]),
  ],
  "SEN 201": [
    t("SDLC Models", "Waterfall Model vs Agile Scrum Methodology", "Waterfall sequences rigid phase gates with heavy upfront documentation suited to fixed specs, while Agile Scrum iterates in short 2-week sprints welcoming changing requirements.", [["Sequential phases vs iterative sprints & adaptability", ["sequential", "waterfall", "agile", "sprint", "iterative", "change"]]]),
    t("Software Development Lifecycle", "Functional vs Non-Functional Requirements", "Functional requirements define specific behaviors/services the system performs (e.g., login, compute tax); non-functional requirements constrain qualities like latency, uptime, and security.", [["System actions/features vs quality/performance constraints", ["behavior", "feature", "performance", "security", "uptime", "quality"]]]),
    t("Software Testing", "Black-Box vs White-Box Testing", "Black-box testing validates functional specs against inputs/outputs without viewing code; white-box testing inspects internal branches, paths, and coverage inside source code.", [["Specification inputs/outputs vs internal path structure", ["black box", "white box", "internal", "code", "branch", "spec"]]]),
    t("Verification vs Validation", "Verification vs Validation", "Verification checks 'Are we building the product right?' (reviews, static specs conformance); Validation checks 'Are we building the right product?' (testing against real user needs).", [["Right way vs right product for user", ["building the product right", "right product", "user need", "spec"]]]),
    t("Software Testing", "Four Levels of Software Testing", "List the 4 standard levels of software testing from smallest component to full user sign-off.", [], { stem: "List all 4 standard hierarchical levels of Software Testing.", examples: [["Unit Testing", ["unit"]], ["Integration Testing", ["integration"]], ["System Testing", ["system"]], ["Acceptance Testing (UAT)", ["acceptance", "uat"]]], minExamples: 4 }),
    t("Software Testing & Metrics", "Software Coupling & Cohesion Principle", "High-quality modular architecture maximizes Cohesion (focused single-purpose module internals) while minimizing Coupling (tight dependencies between distinct modules).", [["High cohesion, low coupling", ["high cohesion", "low coupling", "independent", "focused"]]]),
    t("Software Quality & Testing", "Regression Testing Purpose", "Regression testing re-runs existing automated tests after bug fixes or feature edits to confirm earlier working capabilities were not inadvertently broken.", [["Re-test after edits to detect unintended breakage", ["re run", "after change", "broken", "existing"]]]),
    t("Software Development Lifecycle", "Types of Software Maintenance", "List all 4 categories of software maintenance performed after deployment (Corrective, Adaptive, Perfective, Preventive).", [], { stem: "List the 4 classical categories of Software Maintenance in SEN 201.", examples: [["Corrective (fixing bugs)", ["corrective"]], ["Adaptive (new OS/hardware)", ["adaptive"]], ["Perfective (enhancing features/speed)", ["perfective"]], ["Preventive (refactoring future risk)", ["preventive"]]], minExamples: 4 }),
  ],
  "LIS 201": [
    t("Knowledge Hierarchy", "DIKW Knowledge Pyramid", "Order and explain the 4 tiers of the DIKW hierarchy: Data (raw signals), Information (structured meaning), Knowledge (actionable patterns), and Wisdom (ethical judgment).", [["Data -> Information -> Knowledge -> Wisdom", ["data", "information", "knowledge", "wisdom"]]]),
    t("Knowledge Management (SECI)", "Nonaka & Takeuchi SECI Conversion Modes", "List all 4 conversion modes in the SECI Knowledge Spiral (Socialization, Externalization, Combination, Internalization).", [], { stem: "List all 4 knowledge conversion modes of Nonaka & Takeuchi's SECI model.", examples: [["Socialization (Tacit→Tacit)", ["socialization"]], ["Externalization (Tacit→Explicit)", ["externalization"]], ["Combination (Explicit→Explicit)", ["combination"]], ["Internalization (Explicit→Tacit)", ["internalization"]]], minExamples: 4 }),
    t("Knowledge Sharing & CoPs", "Communities of Practice (CoPs)", "A Community of Practice is a voluntary peer group sharing a common craft/domain that collaborates regularly to exchange tacit solutions, tools, and best practices.", [["Shared domain peers exchanging tacit practice", ["community", "domain", "practice", "share", "peer"]]]),
    t("Knowledge Capture & Repositories", "Knowledge Audit Objectives", "A knowledge audit inventories what critical knowledge an organization holds, where bottlenecks or retirement gaps sit, and how workflows connect people to resources.", [["Identifies existing assets, gaps, and flows", ["inventory", "gap", "asset", "flow", "retirement"]]]),
    t("Knowledge Repositories", "Knowledge Codification vs Personalization Strategies", "Codification documents reusable explicit guides into searchable IT repositories (people-to-document), while Personalization links experts directly for dialogue (people-to-people).", [["Repository documentation vs direct expert networks", ["codification", "document", "database", "personalization", "expert"]]]),
    t("Knowledge Sharing & CoPs", "Organizational Culture Barriers to Knowledge Sharing", "Hoarding knowledge for job security, lack of leadership trust, missing incentives, and siloed departments hinder KM; organizations counter these with recognition and open mentoring.", [["Hoarding, silos, lack of trust vs incentives", ["hoarding", "trust", "culture", "incentive", "silo"]]]),
    t("KM Models", "Knowledge Retention Strategies for Retiring Staff", "Organizations capture retiring specialists' expertise through structured exit interviews, mentoring/apprenticeship pairing, storytelling, and documented lessons-learned after-action reviews.", [["Mentoring, exit interviews, shadowing, lessons learned", ["mentor", "exit interview", "shadow", "retir", "after action"]]]),
  ],
  "LIS 213": [
    t("MARC 21 Cataloguing", "Descriptive Cataloguing vs Subject Cataloguing", "Descriptive cataloguing records physical/identifying metadata (author, title, publisher, ISBN, pagination), whereas subject cataloguing assigns topical subject headings and classification numbers.", [["Physical/bibliographic identity vs topical subject tags", ["author", "title", "isbn", "subject", "classification"]]]),
    t("Dewey Decimal Classification", "Ten Main Classes of Dewey Decimal (DDC)", "List any 5 of the 10 main subject classes (000–900) in the Dewey Decimal Classification scheme.", [], { stem: "List any 5 of Melvil Dewey's 10 main DDC knowledge classes (with domain or 000–900 code).", examples: [["000 Computer Science & Generalities", ["000", "generalities", "computer science"]], ["100 Philosophy & Psychology", ["100", "philosophy", "psychology"]], ["200 Religion", ["200", "religion"]], ["300 Social Sciences", ["300", "social science"]], ["500/600 Pure Sciences & Technology", ["500", "600", "science", "technology"]], ["800/900 Literature & History/Geography", ["800", "900", "literature", "history"]]], minExamples: 5 }),
    t("MARC 21 Cataloguing", "Purpose of MARC 21 Record Tags", "MARC 21 encodes standardized numeric field tags (e.g. 100 author, 245 title, 260/264 imprint, 650 subject) so library automation software exchanges OPAC records globally.", [["Machine-readable standardized tags enabling OPAC sharing", ["machine readable", "tag", "100", "245", "opac", "exchange"]]]),
    t("Types of Bibliography", "Analytical vs Enumerative Bibliography", "Enumerative bibliography compiles systematic lists of publications by topic/author/region, whereas analytical/descriptive bibliography investigates physical book manufacture, paper, type, and collation.", [["Systematic citation list vs physical book study", ["list", "systematic", "physical", "printing", "paper"]]]),
    t("Information Retrieval", "Precision vs Recall in Information Retrieval", "Precision measures the fraction of retrieved search results that are truly relevant; Recall measures the fraction of all relevant items in the collection successfully retrieved.", [["Precision = accuracy of results; Recall = completeness", ["relevant retrieved", "completeness", "fraction", "precision", "recall"]]]),
    t("Dewey Decimal Classification", "Library Call Number Components", "A call number combines the subject classification notation (e.g. DDC/LC class) plus the Cutter/author mark (and year) to pinpoint one unique shelf position.", [["Class number + Cutter/author mark for unique shelf spot", ["classification", "cutter", "author mark", "shelf", "unique"]]]),
    t("MARC 21 Cataloguing", "Catalog vs Bibliography vs Index", "A library catalog locates items owned by a specific library via shelf call numbers; a bibliography surveys literature regardless of ownership; an index pinpoints sub-topics inside works.", [["Local inventory vs universal literature vs granular locators", ["holding", "library", "call number", "bibliography", "index"]]]),
  ],
  "TCS 201": [
    t("Analog-to-Digital Conversion", "Sampling, Quantization & Encoding in PCM", "PCM converts analog waves to bits in 3 stages: periodic Sampling (at ≥ Nyquist 2·f_max), discrete amplitude Quantization into L=2^n levels, and binary bit Encoding.", [["Sample >= 2*fmax, Quantize into levels, Encode bits", ["sample", "nyquist", "quantiz", "encod", "binary"]]]),
    t("Analog-to-Digital Conversion", "Aliasing & How Anti-Aliasing Prevents It", "Sampling below Nyquist (< 2·f_max) causes high frequencies to fold destructively into lower baseband frequencies (aliasing); an analog low-pass filter strips excess frequencies pre-sampling.", [["Sub-Nyquist frequency folding mitigated by low-pass filter", ["alias", "fold", "low pass", "2 fmax", "nyquist"]]]),
    t("Quantization & PCM", "Quantization Error & Companding (A-law / μ-law)", "Rounding samples to finite levels adds quantization noise inversely tied to bit depth n; non-uniform companding uses finer steps at quiet voice amplitudes for higher speech SNR.", [["Rounding noise reduced by bit depth & companding", ["rounding", "quantization noise", "bit", "compand", "quiet"]]]),
    t("Channel Capacity (Shannon)", "Shannon-Hartley Capacity Formula Implications", "C = B log₂(1 + S/N) establishes the strict upper bound on error-free data rate given bandwidth B (Hz) and Signal-to-Noise ratio S/N; power and bandwidth can trade off.", [["Maximum error-free rate tied to bandwidth & log SNR", ["bandwidth", "snr", "error free", "log", "shannon"]]]),
    t("IP Fragmentation", "Role of IPv4 Flags, Identification, and Fragment Offset", "Identical 16-bit Identification fields group fragments of one packet; MF (More Fragments) marks non-final pieces; Fragment Offset positions payloads in 8-byte blocks at destination reassembly.", [["ID links fragments, MF marks more, Offset tracks 8-byte position", ["identification", "offset", "8 byte", "reassembl", "more fragments"]]]),
    t("Enterprise Routing & OSI", "Distance Vector vs Link-State Routing", "Distance Vector (RIP) trades neighbor hop tables blindly; Link-State (OSPF) floods full topology updates so every router builds the whole network graph and runs Dijkstra SPF.", [["Neighbor distance sharing vs full link graph + Dijkstra", ["rip", "ospf", "dijkstra", "neighbor", "topology"]]]),
    t("Network Services", "TCP Flow Control (Sliding Window) vs Congestion Control", "Sliding-window flow control keeps fast senders from overflowing a receiver's buffer (`rwnd`), whereas congestion control (`cwnd`) throttles transmission rate when network links drop packets.", [["Receiver buffer protection vs network bottleneck relief", ["window", "receiver", "buffer", "network congestion", "drop"]]]),
  ],
  "TCS 203": [
    t("Modulation Systems", "AM vs FM Modulation Noise Immunity & Bandwidth", "AM encodes message in carrier amplitude (narrow bandwidth 2f_m, vulnerable to noise spikes), while FM varies frequency (wider BW by Carson's rule, high noise capture immunity).", [["AM varies amplitude (2fm); FM varies frequency (noise-immune)", ["amplitude", "frequency", "bandwidth", "noise", "immune"]]]),
    t("Modulation Systems", "Overmodulation Distortion in AM (m > 1)", "When modulation index m exceeds 1, the negative envelope clips/inverts phase, creating nonlinear splatter distortion that cheap envelope detectors cannot recover cleanly.", [["m > 1 clips/inverts envelope causing detector distortion", ["m > 1", "envelope", "phase", "distortion", "clip"]]]),
    t("Line Coding", "Manchester Line Coding Advantages", "Manchester encoding embeds a mid-bit voltage transition for every 0 and 1, avoiding DC baseline wander and enabling embedded clock recovery at the receiver.", [["Self-clocking mid-bit transitions & zero DC component", ["clock", "transition", "dc", "baseline"]]]),
    t("Signal-to-Noise Ratio & Decibels", "Why Decibels (dB) Are Used in Link Budgets", "Decibels compress vast power ratios logarithmically (10 log₁₀ P_out/P_in) so cascaded amplifier gains (+) and cable/path losses (-) combine via simple arithmetic addition.", [["Logarithmic scale turns multiplication/division into addition", ["logarithm", "addition", "gain", "loss", "ratio"]]]),
    t("Radio & EM Wave Propagation", "Ground, Sky, and Line-of-Sight Radio Propagation", "Low/Medium frequencies hug Earth via ground waves; HF bounces globally off the ionosphere (sky wave); VHF/UHF/microwaves travel in straight Line-of-Sight paths above the horizon.", [["Ground hugs surface, Sky reflects ionosphere, LOS straight line", ["ground wave", "sky wave", "ionosphere", "line of sight"]]]),
    t("Electromagnetic Spectrum", "Major Bands of the Electromagnetic Radio Spectrum", "List any 4 wireless spectrum frequency bands (e.g. HF, VHF, UHF, Microwave/SHF) with an example service.", [], { stem: "List any 4 radio/EM spectrum bands used in telecommunications (e.g., HF, VHF, UHF, SHF/EHF).", examples: [["HF / MF (AM/Shortwave)", ["hf", "mf", "shortwave"]], ["VHF (FM Radio / Air Traffic)", ["vhf", "fm"]], ["UHF (Cellular / TV / Wi-Fi 2.4)", ["uhf", "cellular"]], ["SHF / EHF (Microwave / Satellite / 5G)", ["shf", "ehf", "microwave", "satellite"]]], minExamples: 4 }),
    t("Line Coding", "Unipolar vs Polar vs Bipolar AMI Line Coding", "Unipolar uses single polarity (0/+V, bad DC wander); Polar uses +V/-V; Bipolar AMI alternates +V and -V on 1s with 0 V on 0s, suppressing DC component and catching single-bit errors.", [["Voltage polarity levels + DC suppression in AMI", ["unipolar", "polar", "bipolar", "ami", "dc", "alternate"]]]),
    t("Transmission Link Budgets", "Free-Space Path Loss Factors", "Free-space path loss (FSPL) rises quadratically with both transmission distance and carrier frequency (meaning higher GHz bands attenuate faster over open air).", [["Proportional to distance² and frequency²", ["distance", "frequency", "inverse square", "attenuat"]]]),
  ],
  "TCS 205": [
    t("IP Subnetting & Routing", "Why CIDR Replaced Classful IPv4 Addressing", "Classful A/B/C blocks wasted vast IPv4 spaces (e.g. forcing 300-host orgs into 65k Class B); CIDR allocates variable subnet prefixes (`/n`) and aggregates routes smoothly.", [["Variable /n masks eliminate waste & shrink routing tables", ["classful", "waste", "variable", "prefix", "aggregation"]]]),
    t("Enterprise Networking", "NAT (Network Address Translation) Purpose", "NAT translates private RFC 1918 LAN addresses (`10.x`, `192.168.x`) into scarce public IPv4 addresses at edge gateways, conserving global IPv4 pools and hiding internal hosts.", [["Maps private LAN IPs to shared public IPs", ["private", "public", "conserve", "ipv4", "translate"]]]),
    t("Enterprise Networking", "Advantages of Network VLAN Segmentation", "VLANs logically partition switches into isolated broadcast domains, limiting ARP traffic floods, isolating finance/guest security zones, and easing adds/moves without rewiring.", [["Broadcast domain isolation, security, logical flexibility", ["broadcast domain", "security", "isolate", "arp", "switch"]]]),
    t("Enterprise Routing & OSI", "DHCP DORA Lease Negotiation Process", "Clients broadcast Discover, servers reply with Offer, client broadcasts Request accepting one lease, and server confirms via Acknowledge (D-O-R-A).", [["Discover -> Offer -> Request -> Acknowledge", ["discover", "offer", "request", "acknowledge"]]]),
    t("Enterprise Routing & OSI", "ARP (Address Resolution Protocol) Operation", "Before building a Layer-2 Ethernet frame on a LAN, a host broadcasts an ARP Request asking 'Who has IP X?' and receives the target's 48-bit MAC address in an ARP Reply.", [["Resolves known IPv4 address into Layer-2 MAC", ["ip", "mac", "broadcast", "ethernet", "layer 2"]]]),
    t("IP Subnet Design", "Network ID vs Broadcast Address in a Subnet", "Inside every CIDR block, the very first address (all host bits 0) identifies the subnet itself and the very last address (all host bits 1) broadcasts to all hosts—leaving 2^h - 2 usable.", [["First all-0 host reserved; last all-1 broadcast reserved", ["first", "last", "broadcast", "network", "all zero", "all one"]]]),
    t("Data Throughput & Bandwidth", "Static Routing vs Dynamic Routing Protocols", "Static routes are manually configured for small predictable stubs (zero CPU/bandwidth overhead); dynamic protocols (OSPF, BGP) recalculate alternate paths automatically after link failures.", [["Manual simplicity vs automatic failover recovery", ["manual", "automatic", "failover", "ospf", "overhead"]]]),
  ],
  "TCS 207": [
    t("Matrices & Determinants", "Conditions for Matrix Invertibility", "An n×n square matrix A is invertible (non-singular) iff its determinant det(A) ≠ 0, equivalently having full rank n and linearly independent columns/rows.", [["Square + non-zero determinant (non-singular)", ["square", "determinant", "not zero", "non singular", "rank"]]]),
    t("Matrices & Determinants", "Cramer's Rule Applicability & Limitation", "Cramer's rule expresses unique solution x_i = det(A_i)/det(A) when A is square and det(A)≠0, though Gaussian elimination is far faster for large systems.", [["Determinant ratios for unique det(A)!=0 solutions", ["determinant", "not zero", "cramer", "unique", "gaussian"]]]),
    t("Matrices & Determinants", "Singular vs Non-Singular Matrices", "A singular square matrix has det(A) = 0, cannot be inverted, and maps non-zero vectors to zero (linear dependence), while a non-singular matrix has det(A) ≠ 0 and unique inverse A⁻¹.", [["det = 0 non-invertible vs det != 0 invertible", ["zero", "inverse", "singular", "non singular"]]]),
    t("Engineering Integral Calculus", "Definite Integral in Area & Signal Energy Computation", "In engineering math, definite integral ∫_a^b f(t)dt accumulates continuous rates (charge from current, total signal energy from instantaneous power) across interval [a,b].", [["Accumulates continuous physical rates over time/interval", ["area", "accumulate", "interval", "energy", "rate"]]]),
    t("Engineering Integral Calculus", "Simpson's Rule vs Trapezoidal Numerical Integration", "Trapezoidal rule fits straight chords across sub-intervals (O(h²)); Simpson's 1/3 rule requires even sub-intervals and fits quadratic parabolas for superior O(h⁴) engineering accuracy.", [["Linear chords vs parabolic curves (even n intervals)", ["linear", "parabola", "quadratic", "even", "accurate"]]]),
    t("Matrices & Determinants", "Eigenvalues & Eigenvectors (Av = λv)", "A non-zero vector v is an eigenvector of square matrix A if multiplying A·v only scales v by scalar eigenvalue λ (det(A - λI) = 0).", [["Direction invariant under A, solved via det(A-λI)=0", ["scale", "direction", "det", "characteristic", "lambda"]]]),
    t("Matrices & Determinants", "Matrix Multiplication Non-Commutativity", "AB is defined only when columns of A equal rows of B, and in general AB ≠ BA even when both square products exist.", [["Inner dimensions must match & order matters (AB != BA)", ["dimension", "row", "column", "not commutative"]]]),
    t("Engineering Integral Calculus", "Proper vs Improper Definite Integrals", "An improper integral either integrates to ±∞ on an unbounded interval or integrates over a vertical asymptote inside [a,b], evaluated by taking limits of finite sub-integrals.", [["Unbounded domain or integrand singularity solved via limit", ["infinity", "limit", "converge", "asymptote", "unbounded"]]]),
  ],
  "MCM 201": [
    t(
      "Nature & Definition of Group Communication",
      "Definition of Group Communication vs Interpersonal and Public Speaking",
      "Group communication is the exchange of verbal and nonverbal messages among three or more individuals who share a common purpose and influence one another (Tubbs, 1995). It differs from interpersonal communication (one-to-one) and public speaking (one-to-many) because the group acts simultaneously as both communicator and audience.",
      [
        ["Three or more individuals sharing a common purpose and mutual influence", ["three", "3", "common purpose", "shared goal", "influence"]],
        ["Differs from one-to-one interpersonal and one-to-many public speaking", ["interpersonal", "public speaking", "communicator", "audience"]],
      ],
      {
        stem: "Define Group Communication (citing Tubbs, 1995) and explain how it differs from interpersonal communication and public speaking.",
      },
    ),
    t(
      "Elements & Structure of Group Communication",
      "Six Key Elements of Group Communication",
      "The six core elements are: (1) Participants (senders/receivers), (2) Messages (content), (3) Channels/Media (face-to-face, email, video, messaging), (4) Feedback (verbal and nonverbal responses), (5) Noise/Barriers (physical, semantic, psychological, cultural), and (6) Context (time, place, culture, power relations).",
      [],
      {
        stem: "List any 5 of the 6 core elements/features of Group Communication studied in UIL-MCM 201.",
        examples: [
          ["Participants (senders/receivers)", ["participant", "sender", "receiver"]],
          ["Messages (content)", ["message", "content"]],
          ["Channels / Media", ["channel", "media", "medium"]],
          ["Feedback (verbal/nonverbal)", ["feedback", "response"]],
          ["Noise / Barriers", ["noise", "barrier"]],
          ["Context (time, place, culture, power)", ["context", "environment"]],
        ],
        minExamples: 5,
      },
    ),
    t(
      "Elements & Structure of Group Communication",
      "Centralized vs Decentralized Group Communication Structures",
      "In a centralized structure, one person acts as the communication hub controlling information flow (useful for speed/hierarchy), whereas in a decentralized structure, members interact more equally in open discussion, improving morale and shared ownership.",
      [
        ["Centralized: one person serves as hub", ["centraliz", "hub", "one person", "leader"]],
        ["Decentralized: equal open discussion among members", ["decentraliz", "equal", "open", "participat"]],
      ],
      {
        stem: "Distinguish between centralized and decentralized internal communication structures in groups.",
      },
    ),
    t(
      "Theoretical Paradigms & Models",
      "Systems Theory vs Functional Theory in Group Communication",
      "Systems Theory views a group as an open system of interdependent inputs (resources, member attributes), processes (interaction), and outputs (decisions) where changing one part affects the whole. Functional Theory judges communication by how well it performs task functions: problem analysis, goal setting, identifying alternatives, evaluating consequences, and choosing the optimal option.",
      [
        ["Systems Theory: interdependent inputs, processes, and outputs", ["system", "input", "process", "output", "interdepend"]],
        ["Functional Theory: problem analysis, alternatives, consequences, optimal choice", ["functional", "problem analysis", "alternative", "consequence", "optimal"]],
      ],
      {
        stem: "Compare Systems Theory and Functional Theory as paradigms for analyzing group communication.",
      },
    ),
    t(
      "Theoretical Paradigms & Models",
      "Symbolic Convergence Theory (SCT) & Structuration Theory",
      "Ernest Bormann's Symbolic Convergence Theory (SCT) proposes that sharing 'fantasy themes', narratives, and stories creates a shared consciousness and sense of 'we' that builds cohesion. Anthony Giddens' Structuration Theory holds that communication both creates and is constrained by social structure (rules and norms).",
      [
        ["SCT (Bormann): fantasy themes/stories create shared consciousness and cohesion", ["bormann", "fantasy", "story", "narrative", "cohesion", "we"]],
        ["Structuration (Giddens): communication creates and is constrained by norms/rules", ["giddens", "structuration", "norm", "rule", "constrain"]],
      ],
      {
        stem: "Explain Ernest Bormann's Symbolic Convergence Theory (SCT) and Anthony Giddens' Structuration Theory in group communication.",
      },
    ),
    t(
      "Theoretical Paradigms & Models",
      "Fisher's Model vs Poole's Multiple Sequence Model",
      "Fisher's Model proposes four linear phases of decision emergence: Orientation, Conflict, Emergence, and Reinforcement. Poole's Multiple Sequence Model rejects strict linearity, arguing groups weave across task, relational, and topical communication tracks punctuated by breakpoints where direction shifts.",
      [
        ["Fisher's 4 linear phases (Orientation, Conflict, Emergence, Reinforcement)", ["orientation", "conflict", "emergence", "reinforcement"]],
        ["Poole's non-linear tracks (task, relational, topical) and breakpoints", ["track", "task", "relational", "topical", "breakpoint", "linear"]],
      ],
      {
        stem: "Compare Fisher's Model of Decision Emergence with Poole's Multiple Sequence Model.",
      },
    ),
    t(
      "Group Formation & Development Models",
      "Tuckman's Five Stages of Group Formation",
      "Bruce Tuckman's five stages are: (1) Forming (members gather, explore purpose, roles unclear), (2) Storming (power struggles, competing opinions/roles), (3) Norming (rules established, cooperation and trust grow), (4) Performing (fully functional, well-defined roles, high productivity), and (5) Adjourning (tasks conclude and group disbands).",
      [],
      {
        stem: "List and briefly describe all 5 stages of Bruce Tuckman's Group Formation model.",
        examples: [
          ["Forming (initial gathering, unclear roles)", ["forming"]],
          ["Storming (conflict, power struggles)", ["storming"]],
          ["Norming (rules, norms, cohesion)", ["norming"]],
          ["Performing (fully functional, high productivity)", ["performing"]],
          ["Adjourning (disbanding after task completion)", ["adjourning"]],
        ],
        minExamples: 5,
      },
    ),
    t(
      "Group Formation & Development Models",
      "Tuckman's Model vs Gersick's Punctuated Equilibrium Model",
      "Tuckman models group development as gradual, linear interpersonal stages suited to long-term ongoing groups. Connie Gersick's Punctuated Equilibrium Model (1988, 1991) models temporary deadline-driven project groups as two phases—Phase 1 inertia followed by a sudden Midpoint Transition halfway through the timeline and Phase 2 acceleration toward completion.",
      [
        ["Tuckman: gradual linear stages for ongoing/long-term groups", ["tuckman", "linear", "gradual", "stage", "long term"]],
        ["Gersick: two phases + sudden midpoint transition for temporary deadline groups", ["gersick", "midpoint", "inertia", "temporary", "deadline", "sudden"]],
      ],
      {
        stem: "Compare Bruce Tuckman's stage model with Connie Gersick's Punctuated Equilibrium Model.",
      },
    ),
    t(
      "Group Formation & Development Models",
      "Wheelan's IMGD & McGrath's TIP Theory",
      "Susan Wheelan's Integrated Model of Group Development (IMGD) refines Tuckman empirically into Dependency & Inclusion, Counter-dependency & Fight, Trust & Structure, Productivity & Work (only Stage 4 achieves true high performance), and Termination. Joseph McGrath's TIP Theory is cyclical and task-driven, spanning three domains (production, well-being, member support) and four non-linear modes (inception, problem-solving, conflict resolution, execution).",
      [
        ["Wheelan IMGD: 4 core stages + termination, Stage 4 high productivity", ["wheelan", "dependency", "counter", "trust", "productivity"]],
        ["McGrath TIP: task-driven cyclical modes (inception, problem-solving, conflict resolution, execution)", ["mcgrath", "tip", "inception", "execution", "production", "well being"]],
      ],
      {
        stem: "Outline Susan Wheelan's Integrated Model of Group Development (IMGD) and Joseph McGrath's TIP Theory.",
      },
    ),
    t(
      "Conflict in Group Communication",
      "Five Types of Conflict in Group Communication",
      "The 5 conflict types are: (1) Task Conflict (disagreements over content, goals, or procedures—often beneficial), (2) Relationship Conflict (emotional/personality clashes—usually harmful), (3) Process Conflict (how work is divided, roles, timelines), (4) Value Conflict (deeply held ethical/cultural beliefs), and (5) Structural Conflict (organizational resource limits, unclear roles, hierarchy).",
      [],
      {
        stem: "List all 5 types of conflict identified in UIL-MCM 201 Group Communication.",
        examples: [
          ["Task Conflict", ["task"]],
          ["Relationship Conflict", ["relationship", "interpersonal"]],
          ["Process Conflict", ["process"]],
          ["Value Conflict", ["value", "ethics", "belief"]],
          ["Structural Conflict", ["structural", "hierarchy", "resource"]],
        ],
        minExamples: 5,
      },
    ),
    t(
      "Conflict Management (Thomas–Kilmann Model)",
      "Thomas–Kilmann Conflict Management Styles",
      "The five styles in the Thomas–Kilmann Model are Avoiding (withdrawing on trivial issues), Accommodating/Yielding (preserving relationships), Competing/Forcing (using authority in emergencies), Compromising (quick middle-ground concessions), and Collaborating/Problem-Solving (win-win creative integration).",
      [],
      {
        stem: "List all 5 conflict management styles in the Thomas–Kilmann Model.",
        examples: [
          ["Avoiding", ["avoid"]],
          ["Accommodating (Yielding)", ["accommodat", "yield"]],
          ["Competing (Forcing)", ["compet", "forc"]],
          ["Compromising", ["compromis"]],
          ["Collaborating (Problem-Solving)", ["collaborat", "problem solving"]],
        ],
        minExamples: 5,
      },
    ),
    t(
      "Decision Making & Decision Rules",
      "Consensus vs Majority vs Expert Decision Rules",
      "Consensus requires all members to agree/support the decision (high commitment, but time-consuming and risks groupthink). Majority Rule passes with >50% votes (fast and democratic for large/routine decisions, though minorities may feel ignored). Expert Rule delegates to the most knowledgeable member (accurate and fast on technical issues, but risks overreliance and exclusion).",
      [
        ["Consensus: unanimous support, high commitment, groupthink/time risk", ["consensus", "all member", "commitment", "groupthink"]],
        ["Majority: >50% vote, fast/democratic, minority ignored", ["majority", "half", "vote", "minority", "fast"]],
        ["Expert: most knowledgeable member decides, technical accuracy, exclusion risk", ["expert", "knowledge", "technical", "exclud"]],
      ],
      {
        stem: "Compare Consensus, Majority Rule, and Expert Decision Rule in group decision-making, noting one advantage and one disadvantage of each.",
      },
    ),
    t(
      "Group Problem Solving",
      "Six Steps of the Standard Group Problem-Solving Model",
      "Step 1: Identify and Define the Problem; Step 2: Analyze the Problem; Step 3: Generate Possible Solutions; Step 4: Evaluate and Select the Best Solution; Step 5: Implement the Solution; Step 6: Follow-Up and Evaluate Results.",
      [],
      {
        stem: "List all 6 steps of the Standard Group Problem-Solving Model in order.",
        examples: [
          ["Identify and Define the Problem", ["identify", "define"]],
          ["Analyze the Problem", ["analyze", "analyse"]],
          ["Generate Possible Solutions (Brainstorming)", ["generate", "brainstorm", "possible solution"]],
          ["Evaluate and Select the Best Solution", ["evaluate", "select", "best solution"]],
          ["Implement the Solution", ["implement"]],
          ["Follow-Up and Evaluate Results", ["follow up", "monitor", "evaluate result"]],
        ],
        minExamples: 6,
      },
    ),
    t(
      "Group Roles & Member Types",
      "Benne & Sheats' Group Role Categories and Handling Difficult Members",
      "Benne & Sheats (1948) classify group roles into task-oriented, maintenance (relationship-oriented), and self-oriented (individualistic) roles. Handling difficult members includes redirecting Dominators with turn-taking rules, inviting Silent members via gentle direct questions or pair work, refocusing Aggressive members onto issues rather than personalities, and pairing Critics' feedback with solution-building.",
      [
        ["Three role categories: task, maintenance, self-oriented", ["task", "maintenance", "self oriented", "individualistic"]],
        ["Constructive handling strategies (turn-taking, gentle questions, issue focus)", ["dominator", "silent", "aggressive", "critic", "redirect", "turn taking", "issue"]],
      ],
      {
        stem: "State Benne & Sheats' (1948) three categories of group roles and explain how to handle any two challenging member types (e.g., Dominator, Silent, Aggressive, or Self-Centered).",
      },
    ),
    t(
      "Types of Groups",
      "Classification of Groups in Communication Studies",
      "Seven main group types include Primary groups (small, close emotional ties like family), Secondary groups (larger, task-oriented like committees), Formal groups (organizationally defined roles), Informal groups (naturally formed friendships/interests), Task groups (built for one assignment, then disbanding), Learning groups (study groups/workshops), and Self-help/Support groups (mutual encouragement).",
      [],
      {
        stem: "List and briefly characterize any 5 types of groups studied in UIL-MCM 201.",
        examples: [
          ["Primary Groups (close emotional ties)", ["primary"]],
          ["Secondary Groups (larger, task-oriented)", ["secondary"]],
          ["Formal Groups (organizationally defined)", ["formal"]],
          ["Informal Groups (natural social ties)", ["informal"]],
          ["Task Groups (single assignment/problem)", ["task group"]],
          ["Learning Groups (study/skill development)", ["learning"]],
          ["Self-help or Support Groups (mutual support)", ["self help", "support"]],
        ],
        minExamples: 5,
      },
    ),
    t(
      "Virtual & Mediated Group Communication",
      "Synchronous vs Asynchronous Virtual Group Communication, Challenges & Best Practices",
      "Synchronous communication occurs in real time (video/teleconferencing), whereas asynchronous communication occurs with time delays (email, discussion boards). Challenges include lack of nonverbal social cues, member isolation, and time-zone coordination. Best practices include clear agendas, response-time norms, shared collaborative documents, and periodic check-ins.",
      [
        ["Synchronous (real-time video) vs asynchronous (email/boards)", ["synchronous", "asynchronous", "video", "email"]],
        ["Challenges: lack of social cues, isolation, time zones", ["cue", "isolation", "time zone"]],
        ["Best practices: agenda, response norms, shared tools, check-ins", ["agenda", "norm", "shared", "check in"]],
      ],
      {
        stem: "Distinguish between synchronous and asynchronous virtual group communication, and state two challenges and two best practices.",
      },
    ),
  ],
};

function generateTheoryQuestion(
  courseCode: string,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  const pool = getTheoryQuestionsForCourse(courseCode);
  if (index < pool.length) {
    return pool[index];
  }
  return generateParametricApplication(courseCode, index + randInt(rng, 1, 99), rng);
}

/** Returns strictly course-scoped Theory & Essay questions (zero cross-course bleed; empty for GST). */
export function getTheoryQuestionsForCourse(courseCode: string): UniversalGeneratedPayload[] {
  if (courseCode.startsWith("GST")) return [];
  const matchingSeeds = THEORY_BANK.filter((s) => s.courses.includes(courseCode));
  const out: UniversalGeneratedPayload[] = matchingSeeds.map((s) =>
    buildTheory({
      topic: s.topic,
      difficulty: s.difficulty,
      stem: s.stem,
      modelAnswer: s.modelAnswer,
      conceptGroups: s.concepts,
      examplePool: s.examples,
      minExamples: s.minExamples,
    }),
  );

  for (const variant of COURSE_THEORY_CONCEPTS[courseCode] ?? []) {
    out.push(
      buildTheory({
        topic: variant.topic,
        difficulty: variant.difficulty ?? "medium",
        stem: variant.stem ?? `Define or explain "${variant.term}" clearly with its core principles in ${courseCode}.`,
        modelAnswer: variant.definition,
        conceptGroups: variant.groups,
        examplePool: variant.examples,
        minExamples: variant.minExamples,
      }),
    );
  }
  return out;
}

/**
 * Generates course-scoped interactive CBT questions across all 4 rich kinds:
 * fill_gap, application, ordering, theory.
 */
export function generateInteractiveQuestion(
  courseCode: string,
  kind: Exclude<QuestionKind, "mcq">,
  index: number,
  rng: () => number,
): UniversalGeneratedPayload {
  if (kind === "fill_gap") {
    return generateParametricFillGap(courseCode, index, rng);
  }
  if (kind === "application") {
    return generateParametricApplication(courseCode, index, rng);
  }
  if (kind === "ordering") {
    return generateParametricOrdering(courseCode, index, rng);
  }
  return generateTheoryQuestion(courseCode, index, rng);
}
