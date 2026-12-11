import type {
  QuestionEvaluation,
  QuestionRubric,
  QuestionWithAnswer,
  RubricConceptGroup,
  StudentAnswerValue,
} from "@/lib/cbt/types";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "of",
  "in",
  "on",
  "at",
  "to",
  "for",
  "from",
  "by",
  "with",
  "as",
  "that",
  "which",
  "who",
  "whom",
  "whose",
  "this",
  "these",
  "those",
  "it",
  "its",
  "and",
  "or",
  "into",
  "onto",
  "can",
  "may",
  "used",
  "use",
  "using",
  "e.g",
  "eg",
  "etc",
]);

const SPELLING_NORMALIZATIONS: [RegExp, string][] = [
  [/\bcolour\b/g, "color"],
  [/\bbehaviour\b/g, "behavior"],
  [/\borganisation\b/g, "organization"],
  [/\banalyse\b/g, "analyze"],
  [/\bprogramme\b/g, "program"],
  [/\bmodelling\b/g, "modeling"],
  [/\bcentre\b/g, "center"],
  [/\bfibre\b/g, "fiber"],
  [/\banalogue\b/g, "analog"],
  [/\bcataloguing\b/g, "cataloging"],
  [/\bcatalogue\b/g, "catalog"],
  [/\butilise\b/g, "use"],
  [/\butilize\b/g, "use"],
];

function normalizeRawText(input: string): string {
  let out = input.toLowerCase().trim();
  for (const [rx, rep] of SPELLING_NORMALIZATIONS) {
    out = out.replace(rx, rep);
  }
  out = out
    .replace(/['’`]/g, "")
    .replace(/[²]/g, "2")
    .replace(/[³]/g, "3")
    .replace(/[₂]/g, "2")
    .replace(/[^a-z0-9.+*/^%_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return out;
}

function tokenizeWords(input: string): string[] {
  const norm = normalizeRawText(input);
  if (!norm) return [];
  return norm
    .replace(/[.+*/^%_-]+/g, " ")
    .split(/\s+/)
    .map((t) => lightStem(t))
    .filter(Boolean);
}

function lightStem(word: string): string {
  if (/^\d/.test(word) || word.length <= 4) return word;
  if (word.endsWith("ies") && word.length > 5) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 6) return word.slice(0, -3);
  if (word.endsWith("sses") && word.length > 6) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us") && !word.endsWith("is")) {
    return word.slice(0, -1);
  }
  if (word.endsWith("ed") && word.length > 5) return word.slice(0, -2);
  return word;
}

/** Damerau-Levenshtein distance (tolerates transpositions, typos, omissions, insertions). */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;

  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array<number>(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[la][lb];
}

function stringSimilarity(a: string, b: string): number {
  const cleanA = normalizeRawText(a).replace(/\s+/g, "");
  const cleanB = normalizeRawText(b).replace(/\s+/g, "");
  if (!cleanA || !cleanB) return 0;
  if (cleanA === cleanB) return 1;
  const maxLen = Math.max(cleanA.length, cleanB.length);
  return 1 - editDistance(cleanA, cleanB) / maxLen;
}

function tokensMatchFuzzy(studentTok: string, targetTok: string): boolean {
  if (studentTok === targetTok) return true;
  if (/^\d/.test(targetTok) || /^\d/.test(studentTok)) {
    return studentTok === targetTok;
  }
  if (targetTok.length <= 3 || studentTok.length <= 3) {
    return studentTok === targetTok;
  }
  const dist = editDistance(studentTok, targetTok);
  if (targetTok.length <= 6) return dist <= 1;
  if (targetTok.length <= 10) return dist <= 2;
  return dist <= 3;
}

function matchesAliasPhrase(studentTokens: string[], studentJoined: string, alias: string): boolean {
  const rawTokens = tokenizeWords(alias);
  if (rawTokens.length === 0) return false;

  const contentTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const targetTokens = contentTokens.length > 0 ? contentTokens : rawTokens;

  // Allow concatenated compound typo matches like "harddisk" or "pseudocode"
  const compactAlias = targetTokens.join("");
  if (compactAlias.length >= 6) {
    for (const tok of studentTokens) {
      if (tok.length >= 5 && tokensMatchFuzzy(tok, compactAlias)) return true;
    }
    if (studentJoined.includes(compactAlias)) return true;
  }

  // Every required key token in the alias phrase must appear (fuzzy-matched, any order)
  return targetTokens.every((tTok) => studentTokens.some((sTok) => tokensMatchFuzzy(sTok, tTok)));
}

function matchesConceptGroup(
  studentTokens: string[],
  studentJoined: string,
  group: RubricConceptGroup,
): boolean {
  return group.aliases.some((alias) => matchesAliasPhrase(studentTokens, studentJoined, alias));
}

/** Tiny safe recursive-descent arithmetic evaluator (numbers, +, -, *, /, ^, %, parentheses). */
function evaluateArithmetic(exprRaw: string): number | null {
  const cleaned = exprRaw
    .replace(/,/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s+/g, "");
  if (!cleaned || !/^[0-9.+*/^()%_-]+$/.test(cleaned)) return null;
  const expr = cleaned.replace(/%/g, "");
  if (!expr) return null;

  let pos = 0;
  function peek(): string {
    return expr[pos] ?? "";
  }
  function parseExpression(): number | null {
    let val = parseTerm();
    if (val === null) return null;
    while (peek() === "+" || peek() === "-") {
      const op = expr[pos++];
      const rhs = parseTerm();
      if (rhs === null) return null;
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm(): number | null {
    let val = parsePower();
    if (val === null) return null;
    while (peek() === "*" || peek() === "/") {
      const op = expr[pos++];
      const rhs = parsePower();
      if (rhs === null || (op === "/" && rhs === 0)) return null;
      val = op === "*" ? val * rhs : val / rhs;
    }
    return val;
  }
  function parsePower(): number | null {
    const base = parseFactor();
    if (base === null) return null;
    if (peek() === "^") {
      pos++;
      const exp = parsePower();
      if (exp === null) return null;
      return base ** exp;
    }
    return base;
  }
  function parseFactor(): number | null {
    if (peek() === "-") {
      pos++;
      const v = parseFactor();
      return v === null ? null : -v;
    }
    if (peek() === "(") {
      pos++;
      const inner = parseExpression();
      if (inner === null || peek() !== ")") return null;
      pos++;
      return inner;
    }
    const start = pos;
    while (/[0-9.]/.test(peek())) pos++;
    if (pos === start) return null;
    const num = Number(expr.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  }

  const res = parseExpression();
  if (res === null || pos !== expr.length || !Number.isFinite(res)) return null;
  return res;
}

function tryExtractNumericAnswer(raw: string, unitAliases: string[] = []): number | null {
  let cleaned = raw.trim().toLowerCase().replace(/,/g, "").replace(/^₦/, "");
  const defaultUnits = [
    "hosts",
    "host",
    "units",
    "unit",
    "years",
    "year",
    "secs",
    "sec",
    "seconds",
    "second",
    "ms",
    "kbps",
    "mbps",
    "gbps",
    "bits",
    "bit",
    "bytes",
    "byte",
    "kcal",
    "ohms",
    "ohm",
    "watts",
    "watt",
    "volts",
    "volt",
    "amps",
    "amp",
    "joules",
    "joule",
    "newtons",
    "newton",
    "cm/s",
    "m/s2",
    "m/s",
    "n/m",
    "hz",
    "khz",
    "mhz",
    "cm",
    "km",
    "kg",
    "%",
    "n",
    "m",
    "j",
    "w",
    "v",
    "a",
    "s",
  ];
  const allUnits = [...unitAliases.map((u) => u.toLowerCase()), ...defaultUnits].sort(
    (a, b) => b.length - a.length,
  );
  for (const unit of allUnits) {
    if (cleaned.endsWith(unit)) {
      const prefix = cleaned.slice(0, cleaned.length - unit.length).trim();
      if (/^[0-9.+*/^()% -]+$/.test(prefix)) {
        cleaned = prefix;
        break;
      }
    }
  }
  return evaluateArithmetic(cleaned);
}

function gradeNumericTarget(
  rawText: string,
  target: NonNullable<QuestionRubric["numericAnswer"]>,
): boolean {
  const num = tryExtractNumericAnswer(rawText, target.unitAliases);
  if (num === null) return false;
  if (Math.abs(num - target.value) <= target.tolerance) return true;
  // Also tolerate writing 25% as 0.25 when % wasn't required strictly
  if (rawText.includes("%") && Math.abs(num / 100 - target.value) <= target.tolerance) {
    return true;
  }
  return false;
}

function gradeFillGapOrApplication(
  studentText: string,
  rubric: QuestionRubric,
  question: QuestionWithAnswer,
): QuestionEvaluation {
  const trimmed = studentText.trim();
  if (!trimmed) {
    return { score: 0, status: "unanswered", feedback: "No answer provided." };
  }

  const accepted = rubric.acceptedAnswers ?? question.acceptedAnswers ?? [];
  if (rubric.numericAnswer && gradeNumericTarget(trimmed, rubric.numericAnswer)) {
    return {
      score: 1,
      status: "correct",
      feedback: "Computed answer verified as correct.",
    };
  }

  const studentNorm = normalizeRawText(trimmed);
  for (const cand of accepted) {
    if (studentNorm === normalizeRawText(cand)) {
      return { score: 1, status: "correct", feedback: "Exact match!" };
    }
    if (studentNorm.replace(/\s+/g, "") === normalizeRawText(cand).replace(/\s+/g, "")) {
      return { score: 1, status: "correct", feedback: "Correct match!" };
    }
  }

  // Tolerate minor spelling errors or missing/extra filler words on accepted phrases
  const studentTokens = tokenizeWords(trimmed);
  const studentJoined = studentTokens.join("");
  for (const cand of accepted) {
    const sim = stringSimilarity(trimmed, cand);
    const candTokens = tokenizeWords(cand).filter((t) => !STOP_WORDS.has(t));
    if (cand.length >= 4 && sim >= 0.78) {
      return {
        score: 1,
        status: "correct",
        feedback: `Accepted (close spelling/form for "${cand}").`,
      };
    }
    if (
      candTokens.length > 0 &&
      studentTokens.length <= candTokens.length + 3 &&
      matchesAliasPhrase(studentTokens, studentJoined, cand)
    ) {
      return {
        score: 1,
        status: "correct",
        feedback: `Accepted (tolerated wording/spelling for "${cand}").`,
      };
    }
  }

  return {
    score: 0,
    status: "wrong",
    feedback: `Expected: ${accepted[0] ?? question.modelAnswer ?? "See model solution"}`,
  };
}

function gradeTheoryAnswer(
  studentText: string,
  rubric: QuestionRubric,
): QuestionEvaluation {
  const trimmed = studentText.trim();
  if (trimmed.length < 2) {
    return { score: 0, status: "unanswered", feedback: "No theory response entered." };
  }

  const studentTokens = tokenizeWords(trimmed);
  if (studentTokens.length === 0) {
    return { score: 0, status: "wrong", feedback: "Response did not contain recognizable terms." };
  }
  const studentJoined = studentTokens.join("");

  const matchedPoints: string[] = [];
  const missingPoints: string[] = [];

  const groups = rubric.conceptGroups ?? [];
  for (const g of groups) {
    if (matchesConceptGroup(studentTokens, studentJoined, g)) {
      matchedPoints.push(g.label);
    } else {
      missingPoints.push(g.label);
    }
  }

  const examplePool = rubric.examplePool ?? [];
  const minExamples = rubric.minExamples ?? 0;
  let matchedExamplesCount = 0;
  const matchedExampleLabels: string[] = [];
  const unmatchedExampleLabels: string[] = [];

  for (const ex of examplePool) {
    if (matchesConceptGroup(studentTokens, studentJoined, ex)) {
      matchedExamplesCount += 1;
      matchedExampleLabels.push(ex.label);
    } else {
      unmatchedExampleLabels.push(ex.label);
    }
  }

  let totalScore = 0;
  let divisor = 0;

  if (groups.length > 0) {
    const reqFull = rubric.minConceptsForFull ?? groups.length;
    const conceptRatio = Math.min(1, matchedPoints.length / Math.max(1, reqFull));
    totalScore += conceptRatio;
    divisor += 1;
  }

  if (minExamples > 0 && examplePool.length > 0) {
    const exRatio = Math.min(1, matchedExamplesCount / minExamples);
    totalScore += exRatio;
    divisor += 1;
    matchedPoints.push(
      ...matchedExampleLabels.slice(0, minExamples).map((l) => `Example: ${l}`),
    );
    if (matchedExamplesCount < minExamples) {
      missingPoints.push(
        `Needed ${minExamples - matchedExamplesCount} more valid example(s), e.g. ${unmatchedExampleLabels.slice(0, 3).join(", ")}`,
      );
    }
  }

  const finalScore = divisor > 0 ? Number((totalScore / divisor).toFixed(2)) : 0;
  const status: QuestionEvaluation["status"] =
    finalScore >= 0.9 ? "correct" : finalScore >= 0.35 ? "partial" : "wrong";

  const feedback =
    status === "correct"
      ? "Full credit — key concepts/examples covered (minor spelling & sentence phrasing tolerated)."
      : status === "partial"
        ? `Partial credit (${Math.round(finalScore * 100)}%) — captured key ideas, with room to add missing points.`
        : "Response missed the core required concepts or examples. Review the model answer below.";

  return {
    score: status === "correct" ? 1 : finalScore,
    status,
    feedback,
    matchedPoints,
    missingPoints,
  };
}

function gradeOrderingAnswer(
  rawAnswer: StudentAnswerValue | undefined,
  question: QuestionWithAnswer,
  rubric: QuestionRubric,
): QuestionEvaluation {
  const expected = rubric.correctOrder ?? question.correctOrder ?? [];
  const n = expected.length;
  if (!Array.isArray(rawAnswer) || rawAnswer.length !== n || n === 0) {
    return { score: 0, status: "unanswered", feedback: "Sequence was not arranged/confirmed." };
  }

  const isExact = expected.every((val, idx) => rawAnswer[idx] === val);
  if (isExact) {
    return {
      score: 1,
      status: "correct",
      feedback: "Exact sequence! All steps are in the correct order.",
    };
  }

  let exactPos = 0;
  for (let i = 0; i < n; i++) {
    if (rawAnswer[i] === expected[i]) exactPos++;
  }

  // Pairwise relative ordering concordance
  const expectedPosMap = new Map<number, number>();
  expected.forEach((itemIdx, pos) => expectedPosMap.set(itemIdx, pos));
  let totalPairs = 0;
  let concordantPairs = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      totalPairs++;
      const pi = expectedPosMap.get(rawAnswer[i]) ?? -1;
      const pj = expectedPosMap.get(rawAnswer[j]) ?? -1;
      if (pi >= 0 && pj >= 0 && pi < pj) concordantPairs++;
    }
  }

  const rawScore = 0.5 * (exactPos / n) + 0.5 * (totalPairs > 0 ? concordantPairs / totalPairs : 0);
  const rounded = Number(rawScore.toFixed(2));
  if (rounded < 0.25) {
    return {
      score: 0,
      status: "wrong",
      feedback: `${exactPos} of ${n} items in the right position. Review the proper sequence.`,
    };
  }

  return {
    score: rounded,
    status: "partial",
    feedback: `Partial sequence credit (${Math.round(rounded * 100)}%): ${exactPos} of ${n} positions matched cleanly.`,
  };
}

export function gradeQuestionAnswer(
  question: QuestionWithAnswer,
  rawAnswer: StudentAnswerValue | undefined,
): QuestionEvaluation {
  if (question.kind === "mcq" || !question.rubric) {
    if (typeof rawAnswer !== "number") {
      return { score: 0, status: "unanswered", feedback: "No option selected." };
    }
    if (rawAnswer === question.correctIndex) {
      return { score: 1, status: "correct", feedback: "Correct option selected." };
    }
    return { score: 0, status: "wrong", feedback: "Incorrect option selected." };
  }

  if (question.kind === "ordering") {
    return gradeOrderingAnswer(rawAnswer, question, question.rubric);
  }

  const text = typeof rawAnswer === "string" ? rawAnswer : "";
  if (question.kind === "theory") {
    return gradeTheoryAnswer(text, question.rubric);
  }

  return gradeFillGapOrApplication(text, question.rubric, question);
}
