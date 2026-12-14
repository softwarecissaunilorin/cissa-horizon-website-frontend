import {
  buildQuestion,
  type GeneratedPayload,
  randInt,
} from "@/lib/cbt/syllabus-generators";

export function generateScopedMathOrStats(
  courseCode: string,
  template: number,
  rng: () => number,
): GeneratedPayload {
  if (courseCode === "MTH 101") {
    switch (template % 6) {
      case 0: {
        const r1 = randInt(rng, 2, 48);
        const r2 = randInt(rng, 2, 48);
        const sum = r1 + r2;
        const prod = r1 * r2;
        return buildQuestion({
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
        const a = randInt(rng, 2, 10);
        const b = randInt(rng, -15, 18);
        const c = randInt(rng, -20, 25);
        const x = randInt(rng, 2, 14);
        const val = a * x * x + b * x + c;
        const bTerm = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
        const cTerm = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
        return buildQuestion({
          topic: "Polynomials & Equations",
          difficulty: "easy",
          stem: `Using the remainder theorem, evaluate f(${x}) for f(x) = ${a}x² ${bTerm} ${cTerm}.`,
          correct: `${val}`,
          distractors: [`${val + a}`, `${val - x}`, `${val + 2 * a}`],
          explanation: `f(${x}) = ${a}(${x}²) ${bTerm.replace("x", `(${x})`)} ${cTerm} = ${val}.`,
          rng,
        });
      }
      case 2: {
        const a1 = randInt(rng, 3, 45);
        const d = randInt(rng, 2, 18);
        const n = randInt(rng, 6, 35);
        const term = a1 + (n - 1) * d;
        return buildQuestion({
          topic: "Sequences & Series",
          difficulty: "easy",
          stem: `An arithmetic progression has first term ${a1} and common difference ${d}. Find its ${n}th term.`,
          correct: `${term}`,
          distractors: [`${term + d}`, `${term - d}`, `${a1 + n * d + 1}`],
          explanation: `T_n = a + (n - 1)d = ${a1} + (${n} - 1)(${d}) = ${term}.`,
          rng,
        });
      }
      case 3: {
        const onlyA = randInt(rng, 10, 48);
        const onlyB = randInt(rng, 10, 45);
        const both = randInt(rng, 3, 22);
        const nA = onlyA + both;
        const nB = onlyB + both;
        const union = nA + nB - both;
        return buildQuestion({
          topic: "Set Theory & Venn Diagrams",
          difficulty: "easy",
          stem: `Given two finite sets with n(A) = ${nA}, n(B) = ${nB}, and n(A ∩ B) = ${both}, calculate n(A ∪ B).`,
          correct: `${union}`,
          distractors: [`${nA + nB}`, `${union - both}`, `${onlyA + onlyB}`],
          explanation: `n(A ∪ B) = n(A) + n(B) - n(A ∩ B) = ${nA} + ${nB} - ${both} = ${union}.`,
          rng,
        });
      }
      case 4: {
        const x = randInt(rng, 3, 30);
        const y = randInt(rng, 4, 30);
        const modSq = x * x + y * y;
        return buildQuestion({
          topic: "Complex Numbers",
          difficulty: "medium",
          stem: `If complex number z = ${x} + ${y}i, what is |z|² = z · z̄?`,
          correct: `${modSq}`,
          distractors: [`${x * x - y * y}`, `${x + y}`, `${modSq + 2 * x * y}`],
          explanation: `|z|² = a² + b² = ${x}² + ${y}² = ${modSq}.`,
          rng,
        });
      }
      default: {
        const deg = randInt(rng, 1, 24) * 15;
        const num = deg / 15;
        const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
        const g = gcd(num, 12);
        const rad = `${num / g === 1 ? "" : num / g}π/${12 / g}`;
        return buildQuestion({
          topic: "Trigonometry & Identities",
          difficulty: "easy",
          stem: `Express the angle ${deg}° in exact radians.`,
          correct: rad,
          distractors: [`${deg / 5}π/12`, `${num}π/6`, `${Math.max(1, num - 1)}π/12`],
          explanation: `${deg}° × (π / 180°) = ${rad}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "MTH 102") {
    switch (template % 5) {
      case 0: {
        const c1 = randInt(rng, 2, 16);
        const p1 = randInt(rng, 2, 7);
        const c2 = randInt(rng, 2, 16);
        const k = randInt(rng, 1, 40);
        const dCoeff = c1 * p1;
        const newPow = p1 - 1;
        const t1 = newPow === 1 ? `${dCoeff}x` : `${dCoeff}x^${newPow}`;
        return buildQuestion({
          topic: "Differential Calculus",
          difficulty: "medium",
          stem: `Find dy/dx if y = ${c1}x^${p1} + ${c2}x + ${k}.`,
          correct: `${t1} + ${c2}`,
          distractors: [`${c1}x^${newPow} + ${c2}`, `${dCoeff}x^${p1} + ${c2}`, `${t1} + ${k}`],
          explanation: `By the power rule, d/dx(${c1}x^${p1} + ${c2}x + ${k}) = ${t1} + ${c2}.`,
          rng,
        });
      }
      case 1: {
        const c = randInt(rng, 2, 12);
        const p = randInt(rng, 1, 3);
        const b = randInt(rng, 2, 6);
        const num = c * b ** (p + 1);
        const den = p + 1;
        const exact = num % den === 0 ? `${num / den}` : `${num}/${den}`;
        return buildQuestion({
          topic: "Integral Calculus",
          difficulty: "hard",
          stem: `Evaluate the definite integral ∫₀^${b} ${c}x^${p} dx.`,
          correct: exact,
          distractors: [`${c * b ** p}`, `${num}`, `${c * (p + 1) * b}`],
          explanation: `∫ ${c}x^${p} dx = (${c}/${den})x^${den} from 0 to ${b} = ${exact}.`,
          rng,
        });
      }
      case 2: {
        const a = randInt(rng, 2, 18);
        const b = randInt(rng, 2, 15);
        const lim = b * b - a;
        return buildQuestion({
          topic: "Limits & Continuity",
          difficulty: "easy",
          stem: `Evaluate lim(x → ${b}) [(x² - ${a})].`,
          correct: `${lim}`,
          distractors: [`${2 * b}`, `${lim + a}`, `${b - a}`],
          explanation: `Since x² - ${a} is polynomial and continuous at ${b}, direct substitution gives ${b}² - ${a} = ${lim}.`,
          rng,
        });
      }
      case 3: {
        const a = randInt(rng, 2, 15);
        const b = randInt(rng, 2, 12);
        return buildQuestion({
          topic: "Exponential & Logarithmic Derivatives",
          difficulty: "medium",
          stem: `Differentiate y = e^(${a}x) + ${b}ln(x) with respect to x.`,
          correct: `${a}e^(${a}x) + ${b}/x`,
          distractors: [`e^(${a}x) + ${b}x`, `${a}e^(${a}x) + ${b}ln(x)`, `${a}e^(x) + 1/x`],
          explanation: `d/dx[e^(${a}x)] = ${a}e^(${a}x) and d/dx[${b}ln(x)] = ${b}/x.`,
          rng,
        });
      }
      default: {
        const k = randInt(rng, 2, 18);
        const a = randInt(rng, 1, 9);
        const crit = k;
        return buildQuestion({
          topic: "Stationary Points & Extrema",
          difficulty: "medium",
          stem: `Find the stationary point x-coordinate of the curve y = x² - ${2 * k}x + ${a}.`,
          correct: `x = ${crit}`,
          distractors: [`x = -${crit}`, `x = ${2 * crit}`, `x = ${a}`],
          explanation: `Setting dy/dx = 2x - ${2 * k} = 0 gives x = ${crit}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "MTH 103") {
    switch (template % 5) {
      case 0: {
        const a1 = randInt(rng, 1, 9);
        const a2 = randInt(rng, 1, 9);
        const a3 = randInt(rng, 1, 9);
        const b1 = randInt(rng, 1, 9);
        const b2 = randInt(rng, -5, 8);
        const b3 = randInt(rng, 1, 9);
        const dot = a1 * b1 + a2 * b2 + a3 * b3;
        return buildQuestion({
          topic: "Vector Algebra & Dot Product",
          difficulty: "easy",
          stem: `Compute the scalar dot product u · v for u = ${a1}i + ${a2}j + ${a3}k and v = ${b1}i + (${b2})j + ${b3}k.`,
          correct: `${dot}`,
          distractors: [`${dot + a1}`, `${a1 * b1 - a2 * b2 + a3 * b3}`, `${dot + 5}`],
          explanation: `u · v = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${dot}.`,
          rng,
        });
      }
      case 1: {
        const x1 = randInt(rng, 1, 14);
        const y1 = randInt(rng, 2, 20);
        const dx = randInt(rng, 2, 12);
        const slope = randInt(rng, -5, 8) || 3;
        const x2 = x1 + dx;
        const y2 = y1 + slope * dx;
        return buildQuestion({
          topic: "Coordinate Geometry",
          difficulty: "easy",
          stem: `Find the gradient of the straight line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
          correct: `${slope}`,
          distractors: [`${slope + 1}`, `${-slope}`, `${dx}`],
          explanation: `m = (${y2} - ${y1}) / (${x2} - ${x1}) = ${slope}.`,
          rng,
        });
      }
      case 2: {
        const h = randInt(rng, 1, 15);
        const k = randInt(rng, 1, 15);
        const r = randInt(rng, 2, 16);
        return buildQuestion({
          topic: "Conic Sections (Circle)",
          difficulty: "easy",
          stem: `A circle has equation (x - ${h})² + (y + ${k})² = ${r * r}. State its center and radius.`,
          correct: `Center (${h}, -${k}), r = ${r}`,
          distractors: [
            `Center (-${h}, ${k}), r = ${r}`,
            `Center (${h}, ${k}), r = ${r * r}`,
            `Center (${h}, -${k}), r = ${r * r}`,
          ],
          explanation: `Standard form (x - h)² + (y - k)² = r² gives center (${h}, -${k}) and radius √${r * r} = ${r}.`,
          rng,
        });
      }
      case 3: {
        const i = randInt(rng, 1, 12);
        const j = randInt(rng, 1, 12);
        const k = randInt(rng, 1, 12);
        const sq = i * i + j * j + k * k;
        return buildQuestion({
          topic: "Vector Modulus & Unit Vectors",
          difficulty: "easy",
          stem: `What is the squared magnitude |a|² of position vector a = ${i}i + ${j}j + ${k}k?`,
          correct: `${sq}`,
          distractors: [`${i + j + k}`, `${sq + 2}`, `${i * j * k}`],
          explanation: `|a|² = ${i}² + ${j}² + ${k}² = ${sq}.`,
          rng,
        });
      }
      default: {
        const a = randInt(rng, 2, 10);
        const b = randInt(rng, 2, 10);
        const t = randInt(rng, 1, 8);
        const vx = 2 * a * t;
        return buildQuestion({
          topic: "Kinematics & Position Vectors",
          difficulty: "medium",
          stem: `A particle moves with position r(t) = (${a}t²)i + (${b}t)j. What is its velocity vector v(t) at t = ${t} s?`,
          correct: `${vx}i + ${b}j`,
          distractors: [`${a * t * t}i + ${b}j`, `${2 * a}i + 0j`, `${vx}i + ${b * t}j`],
          explanation: `v(t) = dr/dt = ${2 * a}ti + ${b}j; at t = ${t}, v = ${vx}i + ${b}j.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "MTH 114") {
    switch (template % 5) {
      case 0: {
        const a = randInt(rng, 2, 12);
        const b = randInt(rng, 1, 15);
        const c = randInt(rng, 2, 9);
        const x = randInt(rng, 1, 10);
        const val = a * x * x + b * x - c + (c * x + 1);
        return buildQuestion({
          topic: "Algebra of Functions",
          difficulty: "easy",
          stem: `Given f(x) = ${a}x² + ${b}x - ${c} and g(x) = ${c}x + 1, evaluate (f + g)(${x}).`,
          correct: `${val}`,
          distractors: [`${val + a}`, `${val - b}`, `${val + 2}`],
          explanation: `(f + g)(${x}) = f(${x}) + g(${x}) = ${val}.`,
          rng,
        });
      }
      case 1: {
        const base = randInt(rng, 2, 9);
        const p1 = randInt(rng, 2, 6);
        const p2 = randInt(rng, 2, 5);
        return buildQuestion({
          topic: "Logarithmic Functions",
          difficulty: "medium",
          stem: `Simplify log_${base}(${base ** p1}) + log_${base}(${base ** p2}).`,
          correct: `${p1 + p2}`,
          distractors: [`${p1 * p2}`, `${base * (p1 + p2)}`, `${p1 + p2 + 1}`],
          explanation: `log_b(b^p) = p, so ${p1} + ${p2} = ${p1 + p2}.`,
          rng,
        });
      }
      case 2: {
        const a = randInt(rng, 2, 9);
        const b = randInt(rng, 2, 15);
        const rhs = randInt(rng, 3, 8) * a + b;
        const x = (rhs - b) / a;
        return buildQuestion({
          topic: "Inverse Functions",
          difficulty: "medium",
          stem: `If f(x) = ${a}x + ${b}, find f⁻¹(${rhs}).`,
          correct: `${x}`,
          distractors: [`${rhs - b}`, `${x + a}`, `${a * x}`],
          explanation: `Solving ${a}x + ${b} = ${rhs} gives x = ${x}.`,
          rng,
        });
      }
      case 3: {
        const a = randInt(rng, 2, 12);
        const b = randInt(rng, -8, 12);
        const c = randInt(rng, 1, 9);
        const res = a * a + b - c * a * b;
        return buildQuestion({
          topic: "Binary Operations",
          difficulty: "medium",
          stem: `A binary operation is defined by x Δ y = x² + y - ${c}xy. Evaluate ${a} Δ (${b}).`,
          correct: `${res}`,
          distractors: [`${res + 4}`, `${a * a + b}`, `${res - 2 * c}`],
          explanation: `${a}² + (${b}) - ${c}(${a})(${b}) = ${res}.`,
          rng,
        });
      }
      default: {
        const p = randInt(rng, 2, 12);
        const rhs = randInt(rng, 2, 10);
        return buildQuestion({
          topic: "Indicial Equations",
          difficulty: "medium",
          stem: `Solve for x if 2^(${p}x) = 2^(${p * rhs}).`,
          correct: `${rhs}`,
          distractors: [`${rhs * 2}`, `${p}`, `${rhs + 1}`],
          explanation: `Equating exponents of base 2 gives ${p}x = ${p * rhs} → x = ${rhs}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "MTH 201") {
    switch (template % 5) {
      case 0: {
        const a = randInt(rng, 2, 12);
        const b = randInt(rng, 2, 12);
        const x0 = randInt(rng, 1, 7);
        const y0 = randInt(rng, 1, 7);
        const fx = 2 * a * x0 + b * y0;
        return buildQuestion({
          topic: "Partial Derivatives",
          difficulty: "medium",
          stem: `If f(x, y) = ${a}x² + ${b}xy + y², evaluate the partial derivative ∂f/∂x at (${x0}, ${y0}).`,
          correct: `${fx}`,
          distractors: [`${2 * a * x0}`, `${b * x0 + 2 * y0}`, `${fx + y0}`],
          explanation: `∂f/∂x = ${2 * a}x + ${b}y; at (${x0}, ${y0}) → ${2 * a}(${x0}) + ${b}(${y0}) = ${fx}.`,
          rng,
        });
      }
      case 1: {
        const c = randInt(rng, 2, 14);
        const deg = randInt(rng, 2, 4);
        const den = deg === 2 ? 2 : deg === 3 ? 6 : 24;
        return buildQuestion({
          topic: "Taylor & Maclaurin Series",
          difficulty: "hard",
          stem: `In the Maclaurin expansion of f(x) = e^(${c}x), what is the coefficient of x^${deg}?`,
          correct: `${c ** deg}/${den}`,
          distractors: [`${c}/${deg}`, `${c ** deg}`, `${deg}/${c ** deg}`],
          explanation: `Coefficient of x^n in e^(kx) is k^n / n! = ${c}^${deg} / ${deg}! = ${c ** deg}/${den}.`,
          rng,
        });
      }
      case 2: {
        const x0 = randInt(rng, 2, 12);
        const y0 = randInt(rng, 2, 12);
        return buildQuestion({
          topic: "Critical Points & Extrema",
          difficulty: "medium",
          stem: `Locate the stationary (critical) point of f(x, y) = x² + y² - ${2 * x0}x - ${2 * y0}y + 10.`,
          correct: `(${x0}, ${y0})`,
          distractors: [`(-${x0}, -${y0})`, `(${2 * x0}, ${2 * y0})`, `(${y0}, ${x0})`],
          explanation: `f_x = 2x - ${2 * x0} = 0 and f_y = 2y - ${2 * y0} = 0 yield (${x0}, ${y0}).`,
          rng,
        });
      }
      case 3: {
        const k = randInt(rng, 2, 16);
        return buildQuestion({
          topic: "Limits & L'Hopital Rule",
          difficulty: "medium",
          stem: `Evaluate lim(x → 0) [sin(${k}x) / x].`,
          correct: `${k}`,
          distractors: ["0", "1", `${k * k}`],
          explanation: `By standard trigonometric limit / L'Hopital's rule, lim_{x→0} sin(${k}x)/x = ${k}.`,
          rng,
        });
      }
      default: {
        const a = randInt(rng, 1, 9) * 2;
        const b = randInt(rng, 1, 9) * 3;
        const ans = a / 2 + b / 3;
        return buildQuestion({
          topic: "Line & Multiple Integrals",
          difficulty: "hard",
          stem: `Evaluate the line integral ∫ F·dr for F = (${a}x, ${b}y²) along the segment from (0, 0) to (1, 1).`,
          correct: `${ans}`,
          distractors: [`${a + b}`, `${ans + 1}`, `${a / 2}`],
          explanation: `Parameterizing x=t, y=t (0≤t≤1): ∫₀¹ (${a}t + ${b}t²) dt = ${a}/2 + ${b}/3 = ${ans}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "MTH 202") {
    switch (template % 5) {
      case 0: {
        const ord = randInt(rng, 1, 10);
        const deg = randInt(rng, 2, 12);
        const coeff = randInt(rng, 2, 18);
        return buildQuestion({
          topic: "Order & Degree of ODEs",
          difficulty: "easy",
          stem: `State the order and degree of the differential equation (d^${ord}y / dx^${ord})^${deg} + ${coeff}(dy/dx) = sin(x).`,
          correct: `Order ${ord}, Degree ${deg}`,
          distractors: [
            `Order ${deg}, Degree ${ord}`,
            `Order ${ord}, Degree 1`,
            `Order ${ord + 1}, Degree ${deg}`,
          ],
          explanation: `Highest derivative order is ${ord} and its highest polynomial power is ${deg}.`,
          rng,
        });
      }
      case 1: {
        const r1 = randInt(rng, 1, 18);
        const r2 = randInt(rng, 2, 22);
        const b = -(r1 + r2);
        const c = r1 * r2;
        return buildQuestion({
          topic: "Homogeneous 2nd-Order ODEs",
          difficulty: "medium",
          stem: `Find the characteristic roots of the linear homogeneous ODE y'' ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}y' + ${c}y = 0.`,
          correct: `r = ${r1}, ${r2}`,
          distractors: [`r = -${r1}, -${r2}`, `r = ${r1}, -${r2}`, `r = ${c}, ${b}`],
          explanation: `Characteristic polynomial (r - ${r1})(r - ${r2}) = 0 yields roots ${r1} and ${r2}.`,
          rng,
        });
      }
      case 2: {
        const k = randInt(rng, 2, 85);
        const rhs = randInt(rng, 1, 9);
        return buildQuestion({
          topic: "Integrating Factors",
          difficulty: "medium",
          stem: `What is the integrating factor μ(x) for the linear first-order ODE dy/dx + ${k}y = e^(${rhs}x)?`,
          correct: `e^(${k}x)`,
          distractors: [`e^(-${k}x)`, `${k}x`, `ln(${k}x)`],
          explanation: `μ(x) = exp(∫ P(x) dx) = exp(∫ ${k} dx) = e^(${k}x).`,
          rng,
        });
      }
      case 3: {
        const a = randInt(rng, 2, 45) * 2;
        const x = randInt(rng, 2, 22);
        const yVal = (a / 2) * x * x;
        return buildQuestion({
          topic: "Separable ODEs & IVPs",
          difficulty: "medium",
          stem: `Solve dy/dx = ${a}x subject to y(0) = 0 and evaluate y(${x}).`,
          correct: `${yVal}`,
          distractors: [`${a * x}`, `${yVal * 2}`, `${x * x}`],
          explanation: `Integrating gives y = ${a / 2}x² + C with C = 0, so y(${x}) = ${yVal}.`,
          rng,
        });
      }
      default: {
        const m = randInt(rng, 2, 40) * 2;
        const ny = randInt(rng, 1, 15);
        return buildQuestion({
          topic: "Exact Differential Equations",
          difficulty: "hard",
          stem: `The differential form (${m}xy + x²) dx + (k·x² + ${ny}y) dy = 0 is exact when constant k equals:`,
          correct: `${m / 2}`,
          distractors: [`${m}`, `${m * 2}`, `1`],
          explanation: `Exactness requires ∂M/∂y = ∂N/∂x → ${m}x = 2kx → k = ${m / 2}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "STA 111") {
    switch (template % 6) {
      case 0: {
        const start = randInt(rng, 5, 55);
        const step = randInt(rng, 2, 11);
        const vals = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
        const mean = start + 2 * step;
        return buildQuestion({
          topic: "Measures of Central Tendency",
          difficulty: "easy",
          stem: `Calculate the arithmetic mean of the sample observations: {${vals.join(", ")}}.`,
          correct: `${mean}`,
          distractors: [`${mean - step}`, `${mean + 1}`, `${mean + step}`],
          explanation: `Sum = ${vals.reduce((s, v) => s + v, 0)} across 5 observations → mean = ${mean}.`,
          rng,
        });
      }
      case 1: {
        const base = randInt(rng, 10, 85);
        const nums = [base + 14, base + 2, base + 29, base + 8, base + 19, base + 5, base + 24];
        const sorted = [...nums].sort((a, b) => a - b);
        const median = sorted[3];
        return buildQuestion({
          topic: "Measures of Central Tendency",
          difficulty: "easy",
          stem: `Determine the median of the raw data set: {${nums.join(", ")}}.`,
          correct: `${median}`,
          distractors: [`${sorted[2]}`, `${sorted[4]}`, `${nums[3]}`],
          explanation: `Ordered data is {${sorted.join(", ")}}; middle 4th element is ${median}.`,
          rng,
        });
      }
      case 2: {
        const minV = randInt(rng, 5, 40);
        const rangeV = randInt(rng, 15, 85);
        const maxV = minV + rangeV;
        return buildQuestion({
          topic: "Measures of Dispersion",
          difficulty: "easy",
          stem: `If the smallest score in a distribution is ${minV} and the range is ${rangeV}, find the largest score.`,
          correct: `${maxV}`,
          distractors: [`${rangeV - minV}`, `${maxV + minV}`, `${rangeV}`],
          explanation: `Range = Max - Min → Max = ${minV} + ${rangeV} = ${maxV}.`,
          rng,
        });
      }
      case 3: {
        const sd = randInt(rng, 3, 25);
        const varV = sd * sd;
        return buildQuestion({
          topic: "Measures of Dispersion",
          difficulty: "easy",
          stem: `If a dataset has sample standard deviation s = ${sd}, what is its variance s²?`,
          correct: `${varV}`,
          distractors: [`${sd * 2}`, `${Math.round(Math.sqrt(sd) * 10) / 10}`, `${varV + sd}`],
          explanation: `Variance is the square of standard deviation: ${sd}² = ${varV}.`,
          rng,
        });
      }
      case 4: {
        const mean = randInt(rng, 15, 50);
        const sd = randInt(rng, 2, 12);
        const med = mean - randInt(rng, 1, 5);
        const skew = Number(((3 * (mean - med)) / sd).toFixed(2));
        return buildQuestion({
          topic: "Skewness, Kurtosis & Shape",
          difficulty: "medium",
          stem: `Given mean = ${mean}, median = ${med}, and standard deviation σ = ${sd}, compute Pearson's second skewness coefficient 3(mean - median)/σ.`,
          correct: `${skew}`,
          distractors: [
            `${Number(((mean - med) / sd).toFixed(2))}`,
            `${Number((-skew).toFixed(2))}`,
            `${Number((skew * 2).toFixed(2))}`,
          ],
          explanation: `Sk₂ = 3(${mean} - ${med}) / ${sd} = ${skew}.`,
          rng,
        });
      }
      default: {
        const b0 = randInt(rng, 2, 15);
        const b1 = randInt(rng, 2, 9);
        const x = randInt(rng, 3, 14);
        const yHat = b0 + b1 * x;
        return buildQuestion({
          topic: "Regression & Correlation",
          difficulty: "easy",
          stem: `For the fitted linear regression line ŷ = ${b0} + ${b1}x, predict ŷ when x = ${x}.`,
          correct: `${yHat}`,
          distractors: [`${b0 * x + b1}`, `${yHat + b0}`, `${b1 * x}`],
          explanation: `ŷ = ${b0} + ${b1}(${x}) = ${yHat}.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "STA 112") {
    switch (template % 5) {
      case 0: {
        const n = randInt(rng, 6, 26);
        const r = randInt(rng, 2, 3);
        const ans = r === 2 ? (n * (n - 1)) / 2 : (n * (n - 1) * (n - 2)) / 6;
        return buildQuestion({
          topic: "Combinatorics & Counting",
          difficulty: "medium",
          stem: `In how many ways can a sample of ${r} items be selected without replacement from ${n} distinct units?`,
          correct: `${ans}`,
          distractors: [`${ans + n}`, `${Math.max(1, ans - r)}`, `${n * r}`],
          explanation: `C(${n}, ${r}) = ${ans}.`,
          rng,
        });
      }
      case 1: {
        const red = randInt(rng, 3, 16);
        const blue = randInt(rng, 3, 16);
        const green = randInt(rng, 2, 12);
        const total = red + blue + green;
        return buildQuestion({
          topic: "Probability Spaces",
          difficulty: "easy",
          stem: `An urn holds ${red} red, ${blue} blue, and ${green} green balls. What is the probability of drawing a blue ball at random?`,
          correct: `${blue}/${total}`,
          distractors: [`${red}/${total}`, `${green}/${total}`, `${blue}/${total - 1}`],
          explanation: `Total outcomes = ${total}, favourable = ${blue} → P(blue) = ${blue}/${total}.`,
          rng,
        });
      }
      case 2: {
        const paPct = randInt(rng, 20, 60);
        const pBothPct = randInt(rng, 5, paPct - 5);
        const res = Number(((pBothPct / paPct) * 100).toFixed(1));
        return buildQuestion({
          topic: "Conditional Probability",
          difficulty: "medium",
          stem: `If P(A) = ${(paPct / 100).toFixed(2)} and P(A ∩ B) = ${(pBothPct / 100).toFixed(2)}, compute P(B | A) in percent.`,
          correct: `${res}%`,
          distractors: [`${pBothPct}%`, `${paPct}%`, `${Number((100 - res).toFixed(1))}%`],
          explanation: `P(B|A) = P(A ∩ B) / P(A) = ${pBothPct}/${paPct} = ${res}%.`,
          rng,
        });
      }
      case 3: {
        const mu = randInt(rng, 30, 80);
        const sd = randInt(rng, 3, 12);
        const z = [-2, -1, 1, 2, 3][randInt(rng, 0, 4)];
        const x = mu + z * sd;
        return buildQuestion({
          topic: "Normal Distribution",
          difficulty: "medium",
          stem: `Given X ~ Normal(μ = ${mu}, σ = ${sd}), calculate the standard Z-score corresponding to x = ${x}.`,
          correct: `${z}`,
          distractors: [`${-z}`, `${z + 1}`, `${sd}`],
          explanation: `Z = (x - μ) / σ = (${x} - ${mu}) / ${sd} = ${z}.`,
          rng,
        });
      }
      default: {
        const a = randInt(rng, 2, 15);
        const b = a + randInt(rng, 4, 16);
        return buildQuestion({
          topic: "Uniform Distribution",
          difficulty: "easy",
          stem: `A continuous random variable X ~ Uniform(${a}, ${b}). What is its constant PDF value f(x) inside (${a}, ${b})?`,
          correct: `1/${b - a}`,
          distractors: [`1/${a + b}`, `${b - a}`, `2/${b - a}`],
          explanation: `Uniform PDF height is 1 / (b - a) = 1 / (${b} - ${a}) = 1/${b - a}.`,
          rng,
        });
      }
    }
  }

  // TCS 207: Engineering Mathematics I (Determinants, Directional Vectors, Integrals, ODEs)
  switch (template % 4) {
    case 0: {
      const a = randInt(rng, 2, 16);
      const b = randInt(rng, 1, 15);
      const c = randInt(rng, 1, 15);
      const d = randInt(rng, 2, 16);
      const det = a * d - b * c;
      return buildQuestion({
        topic: "Matrices & Determinants",
        difficulty: "medium",
        stem: `Compute the determinant of the engineering system matrix [[${a}, ${b}], [${c}, ${d}]].`,
        correct: `${det}`,
        distractors: [`${a * d + b * c}`, `${b * c - a * d}`, `${a * c - b * d}`],
        explanation: `det = (${a})(${d}) - (${b})(${c}) = ${det}.`,
        rng,
      });
    }
    case 1: {
      const a = randInt(rng, 2, 12);
      const b = randInt(rng, 2, 12);
      const c = randInt(rng, 2, 12);
      const t = randInt(rng, 1, 8);
      const gx = 2 * a * t + b;
      return buildQuestion({
        topic: "Vector Calculus & Gradients",
        difficulty: "medium",
        stem: `For scalar potential φ(x, y) = ${a}x² + ${b}xy + ${c}y², find ∂φ/∂x at (${t}, 1).`,
        correct: `${gx}`,
        distractors: [`${2 * a * t}`, `${b * t + 2 * c}`, `${gx + c}`],
        explanation: `∂φ/∂x = ${2 * a}x + ${b}y → ${2 * a}(${t}) + ${b}(1) = ${gx}.`,
        rng,
      });
    }
    case 2: {
      const a = randInt(rng, 2, 10);
      const p = randInt(rng, 1, 3);
      const b = randInt(rng, 2, 5);
      const num = a * b ** (p + 1);
      const den = p + 1;
      const ans = num % den === 0 ? `${num / den}` : `${num}/${den}`;
      return buildQuestion({
        topic: "Engineering Integral Calculus",
        difficulty: "medium",
        stem: `Evaluate the engineering work integral ∫₀^${b} ${a}x^${p} dx.`,
        correct: ans,
        distractors: [`${a * b ** p}`, `${num}`, `${a + b}`],
        explanation: `[(${a}/${den})x^${den}] from 0 to ${b} = ${ans}.`,
        rng,
      });
    }
    default: {
      const p = randInt(rng, 2, 14);
      const q = randInt(rng, 1, 14);
      return buildQuestion({
        topic: "Engineering Differential Equations",
        difficulty: "medium",
        stem: `For the characteristic equation r² - ${p + q}r + ${p * q} = 0 of a damped response ODE, find its eigenvalues (roots).`,
        correct: `r₁ = ${p}, r₂ = ${q}`,
        distractors: [`r₁ = -${p}, r₂ = -${q}`, `r₁ = ${p}, r₂ = -${q}`, `r₁ = ${p * q}, r₂ = 1`],
        explanation: `Factoring gives (r - ${p})(r - ${q}) = 0 → ${p}, ${q}.`,
        rng,
      });
    }
  }
}

export function generateScopedPhysics(
  courseCode: string,
  template: number,
  rng: () => number,
): GeneratedPayload {
  if (courseCode === "PHY 101") {
    switch (template % 8) {
      case 0: {
        const m = randInt(rng, 2, 48);
        const a = randInt(rng, 2, 25);
        const f = m * a;
        return buildQuestion({
          topic: "Newtonian Mechanics",
          difficulty: "easy",
          stem: `A block of mass ${m} kg experiences a uniform acceleration of ${a} m/s². Calculate the net force acting on it.`,
          correct: `${f} N`,
          distractors: [`${f + m} N`, `${m + a} N`, `${f * 2} N`],
          explanation: `F = ma = ${m} × ${a} = ${f} N.`,
          rng,
        });
      }
      case 1: {
        const u = randInt(rng, 2, 30);
        const a = randInt(rng, 2, 14);
        const t = randInt(rng, 2, 16);
        const v = u + a * t;
        return buildQuestion({
          topic: "Kinematics",
          difficulty: "easy",
          stem: `A car moving initially at ${u} m/s accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
          correct: `${v} m/s`,
          distractors: [`${v + a} m/s`, `${v - u} m/s`, `${u * t} m/s`],
          explanation: `v = u + at = ${u} + (${a})(${t}) = ${v} m/s.`,
          rng,
        });
      }
      case 2: {
        const u = randInt(rng, 1, 22);
        const a = randInt(rng, 1, 9) * 2;
        const t = randInt(rng, 2, 14);
        const s = u * t + 0.5 * a * t * t;
        return buildQuestion({
          topic: "Linear Motion",
          difficulty: "medium",
          stem: `A body starts at ${u} m/s with uniform acceleration ${a} m/s² for ${t} s. How far does it travel?`,
          correct: `${s} m`,
          distractors: [`${u * t} m`, `${s + a * t} m`, `${s * 2} m`],
          explanation: `s = ut + ½at² = ${s} m.`,
          rng,
        });
      }
      case 3: {
        const m = randInt(rng, 2, 40);
        const v = randInt(rng, 2, 18) * 2;
        const ke = 0.5 * m * v * v;
        return buildQuestion({
          topic: "Work, Energy & Power",
          difficulty: "medium",
          stem: `Calculate the kinetic energy of a ${m} kg mass travelling at ${v} m/s.`,
          correct: `${ke} J`,
          distractors: [`${m * v} J`, `${ke * 2} J`, `${Math.round(ke / 2)} J`],
          explanation: `KE = ½mv² = ½(${m})(${v}²) = ${ke} J.`,
          rng,
        });
      }
      case 4: {
        const k = randInt(rng, 20, 250) * 2;
        const x = randInt(rng, 2, 16);
        const f = k * x;
        return buildQuestion({
          topic: "Elasticity & Hooke's Law",
          difficulty: "easy",
          stem: `A spring with stiffness constant ${k} N/m stretches by ${x} m within its elastic limit. What restoring force acts on it?`,
          correct: `${f} N`,
          distractors: [`${Math.round(k / x)} N`, `${0.5 * k * x * x} N`, `${f + k} N`],
          explanation: `F = kx = ${k} × ${x} = ${f} N.`,
          rng,
        });
      }
      case 5: {
        const m = randInt(rng, 2, 40);
        const c = 4200;
        const dt = randInt(rng, 5, 45);
        const q = m * c * dt;
        return buildQuestion({
          topic: "Thermal Physics & Calorimetry",
          difficulty: "medium",
          stem: `How much heat raises the temperature of ${m} kg of water (c = 4200 J/kg·K) by ${dt} K?`,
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
      case 6: {
        const p1 = randInt(rng, 2, 14) * 10;
        const v1 = randInt(rng, 2, 16) * 2;
        const v2 = v1 * 2;
        const p2 = (p1 * v1) / v2;
        return buildQuestion({
          topic: "Gas Laws",
          difficulty: "medium",
          stem: `At constant temperature, a gas occupies ${v1} L at ${p1} kPa. Find its pressure when expanded isothermally to ${v2} L.`,
          correct: `${p2} kPa`,
          distractors: [`${p1 * 2} kPa`, `${p1} kPa`, `${p2 + 10} kPa`],
          explanation: `P₂ = P₁V₁ / V₂ = (${p1} × ${v1}) / ${v2} = ${p2} kPa.`,
          rng,
        });
      }
      default: {
        const m = randInt(rng, 3, 25);
        const u1 = randInt(rng, 4, 24);
        const mom = m * u1;
        return buildQuestion({
          topic: "Momentum & Collisions",
          difficulty: "easy",
          stem: `Calculate the linear momentum of a ${m} kg sphere moving at ${u1} m/s.`,
          correct: `${mom} kg·m/s`,
          distractors: [`${0.5 * m * u1 * u1} kg·m/s`, `${m + u1} kg·m/s`, `${mom * 2} kg·m/s`],
          explanation: `Momentum p = mv = ${m} × ${u1} = ${mom} kg·m/s.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "PHY 102") {
    switch (template % 6) {
      case 0: {
        const iVal = randInt(rng, 2, 24);
        const rVal = randInt(rng, 3, 35);
        const vVal = iVal * rVal;
        return buildQuestion({
          topic: "DC Circuits & Kirchhoff's Laws",
          difficulty: "easy",
          stem: `A current of ${iVal} A flows through a ${rVal} Ω resistor. What is the potential difference across it?`,
          correct: `${vVal} V`,
          distractors: [`${iVal + rVal} V`, `${vVal + rVal} V`, `${Math.max(1, vVal - iVal)} V`],
          explanation: `By Ohm's Law, V = IR = ${iVal} × ${rVal} = ${vVal} V.`,
          rng,
        });
      }
      case 1: {
        const iVal = randInt(rng, 2, 16);
        const rVal = randInt(rng, 2, 28);
        const pVal = iVal * iVal * rVal;
        return buildQuestion({
          topic: "Electrical Power & Energy",
          difficulty: "medium",
          stem: `Calculate the thermal power dissipated in a ${rVal} Ω resistor carrying ${iVal} A.`,
          correct: `${pVal} W`,
          distractors: [`${iVal * rVal} W`, `${pVal * 2} W`, `${iVal * rVal * 2} W`],
          explanation: `P = I²R = (${iVal}²)(${rVal}) = ${pVal} W.`,
          rng,
        });
      }
      case 2: {
        const r1 = randInt(rng, 2, 22) * 3;
        const r2 = r1 * 2;
        const parallel = (r1 * r2) / (r1 + r2);
        return buildQuestion({
          topic: "DC Circuits & Kirchhoff's Laws",
          difficulty: "medium",
          stem: `Two resistors of ${r1} Ω and ${r2} Ω are connected in parallel. Find their equivalent resistance.`,
          correct: `${parallel} Ω`,
          distractors: [`${r1 + r2} Ω`, `${r1} Ω`, `${parallel * 2} Ω`],
          explanation: `R_eq = (${r1}×${r2})/(${r1 + r2}) = ${parallel} Ω.`,
          rng,
        });
      }
      case 3: {
        const cMicro = randInt(rng, 2, 40);
        const v = randInt(rng, 10, 120);
        const qMicro = cMicro * v;
        return buildQuestion({
          topic: "Capacitance & Dielectrics",
          difficulty: "easy",
          stem: `A ${cMicro} μF capacitor is charged across a ${v} V DC source. How much charge is stored?`,
          correct: `${qMicro.toLocaleString()} μC`,
          distractors: [`${Math.round(v / cMicro)} μC`, `${qMicro * 2} μC`, `${Math.round(qMicro / 2)} μC`],
          explanation: `Q = CV = ${cMicro} μF × ${v} V = ${qMicro.toLocaleString()} μC.`,
          rng,
        });
      }
      case 4: {
        const eField = randInt(rng, 5, 60) * 10;
        const dMm = randInt(rng, 2, 15);
        const v = Number((eField * (dMm / 1000)).toFixed(2));
        return buildQuestion({
          topic: "Electrostatics & Electric Fields",
          difficulty: "medium",
          stem: `A uniform electric field of ${eField} V/m spans two parallel plates ${dMm} mm apart. Find the potential difference between them.`,
          correct: `${v} V`,
          distractors: [`${eField * dMm} V`, `${(v * 10).toFixed(1)} V`, `${(eField / dMm).toFixed(1)} V`],
          explanation: `V = E · d = ${eField} × (${dMm}/1000) = ${v} V.`,
          rng,
        });
      }
      default: {
        const b = [0.2, 0.4, 0.5, 0.8, 1.2][randInt(rng, 0, 4)];
        const i = randInt(rng, 2, 20);
        const len = randInt(rng, 2, 10);
        const f = Number((b * i * len).toFixed(2));
        return buildQuestion({
          topic: "Magnetism & Electromagnetic Force",
          difficulty: "medium",
          stem: `A straight ${len} m conductor carrying ${i} A lies perpendicular to a ${b} T magnetic field. Calculate the magnetic force.`,
          correct: `${f} N`,
          distractors: [`${(f * 2).toFixed(2)} N`, `${(b * i).toFixed(2)} N`, `${(f / 2).toFixed(2)} N`],
          explanation: `F = BIL sin(90°) = ${b} × ${i} × ${len} = ${f} N.`,
          rng,
        });
      }
    }
  }

  if (courseCode === "PHY 107") {
    switch (template % 4) {
      case 0: {
        const len = randInt(rng, 15, 100);
        const err = [0.5, 1.0, 2.0][randInt(rng, 0, 2)];
        const pct = Number(((err / len) * 100).toFixed(2));
        return buildQuestion({
          topic: "Experimental Physics & Error Analysis",
          difficulty: "easy",
          stem: `A bar length in PHY 107 is measured as (${len} ± ${err}) cm. What is the fractional percentage uncertainty?`,
          correct: `${pct}%`,
          distractors: [`${(pct * 2).toFixed(2)}%`, `${err}%`, `${(pct / 2).toFixed(2)}%`],
          explanation: `(${err} / ${len}) × 100 = ${pct}%.`,
          rng,
        });
      }
      case 1: {
        const ext = randInt(rng, 2, 25);
        const f = randInt(rng, 2, 20) * ext;
        const k = f / (ext / 100);
        return buildQuestion({
          topic: "Hooke's Law Practical",
          difficulty: "medium",
          stem: `During a PHY 107 Hooke's law lab, a ${f} N load extends a spiral spring by ${ext} cm. Compute the force constant k (N/m).`,
          correct: `${k} N/m`,
          distractors: [`${f / ext} N/m`, `${k * 2} N/m`, `${k / 10} N/m`],
          explanation: `k = F / x = ${f} / (${ext}/100) = ${k} N/m.`,
          rng,
        });
      }
      case 2: {
        const mainMm = randInt(rng, 10, 45);
        const thimbleDiv = randInt(rng, 5, 45);
        const reading = (mainMm + thimbleDiv * 0.01).toFixed(2);
        return buildQuestion({
          topic: "Precision Measuring Instruments",
          difficulty: "medium",
          stem: `A micrometer screw gauge shows ${mainMm}.0 mm on the sleeve and circular division ${thimbleDiv} aligned (LC = 0.01 mm). What is the reading?`,
          correct: `${reading} mm`,
          distractors: [`${(mainMm + thimbleDiv * 0.1).toFixed(2)} mm`, `${mainMm}.${thimbleDiv} cm`, `${(mainMm - thimbleDiv * 0.01).toFixed(2)} mm`],
          explanation: `Total = Main scale + Circular × 0.01 = ${reading} mm.`,
          rng,
        });
      }
      default: {
        const l1 = randInt(rng, 20, 80);
        const l2 = l1 * 4;
        const t1 = randInt(rng, 1, 5);
        const t2 = t1 * 2;
        return buildQuestion({
          topic: "Simple Pendulum Practical",
          difficulty: "easy",
          stem: `If a simple pendulum has period T = ${t1} s at length ${l1} cm, what is its new period when length increases to ${l2} cm?`,
          correct: `${t2} s`,
          distractors: [`${t1 * 4} s`, `${t1} s`, `${t1 * 3} s`],
          explanation: `T ∝ √l; quadrupling length doubles period from ${t1} s to ${t2} s.`,
          rng,
        });
      }
    }
  }

  // PHY 108: Practical Physics II (Optics, Potentiometer, Sonometer)
  switch (template % 4) {
    case 0: {
      const f = randInt(rng, 10, 35);
      const u = f * 2;
      const v = u;
      return buildQuestion({
        topic: "Thin Lenses & Optics",
        difficulty: "medium",
        stem: `In a PHY 108 optical bench experiment, an object at u = ${u} cm forms a real image at v = ${v} cm. Find the converging lens focal length.`,
        correct: `${f} cm`,
        distractors: [`${u} cm`, `${u * 2} cm`, `${f / 2} cm`],
        explanation: `1/f = 1/${u} + 1/${v} = 2/${u} → f = ${f} cm.`,
        rng,
      });
    }
    case 1: {
      const fCm = [10, 20, 25, 40, 50][randInt(rng, 0, 4)];
      const p = Number((100 / fCm).toFixed(2));
      return buildQuestion({
        topic: "Lens Power & Optics",
        difficulty: "easy",
        stem: `Calculate the optical power (in Dioptres, D) of a thin converging lens of focal length +${fCm} cm.`,
        correct: `+${p} D`,
        distractors: [`+${fCm} D`, `+${(1 / fCm).toFixed(2)} D`, `+${p * 2} D`],
        explanation: `P = 1 / f(m) = 100 / ${fCm} = +${p} D.`,
        rng,
      });
    }
    case 2: {
      const l1 = randInt(rng, 15, 45);
      const r2 = randInt(rng, 2, 16);
      const r1 = r2 * 2;
      const l2 = l1 / 2;
      return buildQuestion({
        topic: "Potentiometer & Internal Resistance",
        difficulty: "medium",
        stem: `On a uniform potentiometer wire, balance length is ${l1} cm for R₁ = ${r1} Ω. What balance length corresponds to R₂ = ${r2} Ω?`,
        correct: `${l2} cm`,
        distractors: [`${l1 * 2} cm`, `${l1} cm`, `${r2} cm`],
        explanation: `Since balance length L ∝ R, halving resistance halves balance length to ${l2} cm.`,
        rng,
      });
    }
    default: {
      const u = randInt(rng, 12, 60);
      const m = randInt(rng, 2, 5);
      const v = u * m;
      return buildQuestion({
        topic: "Optical Magnification",
        difficulty: "easy",
        stem: `If an object stands ${u} cm from a convex lens and forms a sharp real image ${v} cm away, compute the linear magnification.`,
        correct: `${m}`,
        distractors: [`${Number((1 / m).toFixed(2))}`, `${v - u}`, `${m * 2}`],
        explanation: `Magnification m = v / u = ${v} / ${u} = ${m}.`,
        rng,
      });
    }
  }
}

export function generateScopedLis(
  courseCode: string,
  template: number,
  rng: () => number,
): GeneratedPayload {
  if (courseCode === "LIS 201") {
    const concepts: [string, string, string, [string, string, string], string][] = [
      ["Knowledge Hierarchy", "In Knowledge Management (DIKW pyramid), what transforms raw data into meaningful information?", "Contextualization, aggregation, and processing", ["Deleting metadata fields", "Physical photocopying only", "Random binary hashing"], "Processing raw facts within context produces meaningful information."],
      ["Knowledge Conversion (SECI)", "Which SECI transition converts documented explicit reports into shared organizational explicit manuals via synthesis?", "Combination", ["Socialization", "Externalization", "Internalization"], "Combination merges and organizes explicit knowledge sources."],
      ["Knowledge Conversion (SECI)", "Learning by doing and practicing documented procedures until they become intuitive personal skill represents which SECI mode?", "Internalization", ["Externalization", "Combination", "Socialization"], "Internalization converts explicit documentation back into personal tacit expertise."],
      ["Knowledge Repositories", "How does an organizational Yellow Pages / Directory of Experts primarily assist KM?", "Locating human specialists holding critical tacit knowledge", ["Sorting DDC library call numbers", "Calculating server electricity bills", "Compressing PNG scans"], "Experts directories connect staff to people holding unwritten tacit know-how."],
      ["Knowledge Sharing & CoPs", "A voluntary cross-functional group of practitioners who regularly share lessons learned around a domain is called a:", "Community of Practice (CoP)", ["Shelf-list committee", "Optical buffer", "MARC tag group"], "Communities of Practice sustain collaborative organizational learning."],
      ["KM Enablers & Barriers", "What organizational culture factor most commonly blocks employees from contributing to a corporate knowledge base?", "Fear of losing personal competitive value ('knowledge hoarding') and lack of trust", ["Too many fiber cables", "MARC tag 245 length", "High screen resolution"], "Trust and incentives overcome knowledge hoarding in organizations."],
    ];
    const base = concepts[template % concepts.length];
    const variantNum = randInt(rng, 100, 9999);
    const leads = [
      `In LIS 201 Knowledge Management (Case #${variantNum}):`,
      `According to enterprise KM frameworks reviewed in LIS 201 (Scenario #${variantNum}):`,
      `Within organizational KM systems (Review #${variantNum}):`,
    ];
    return buildQuestion({
      topic: base[0],
      difficulty: "medium",
      stem: `${leads[randInt(rng, 0, leads.length - 1)]} ${base[1].charAt(0).toLowerCase() + base[1].slice(1)}`,
      correct: base[2],
      distractors: base[3],
      explanation: base[4],
      rng,
    });
  }

  // LIS 213: Bibliographical Information Sources, Classification & Retrieval
  switch (template % 5) {
    case 0: {
      const tp = randInt(rng, 5, 45) * 2;
      const fp = tp * [1, 3][randInt(rng, 0, 1)];
      const ans = Math.round((tp / (tp + fp)) * 100);
      return buildQuestion({
        topic: "Information Retrieval",
        difficulty: "medium",
        stem: `A catalogue search returns ${tp + fp} bibliographic records, of which ${tp} are relevant. What is Precision?`,
        correct: `${ans}%`,
        distractors: [`${ans + 15}%`, `${100 - ans}%`, `${tp}%`],
        explanation: `Precision = ${tp} / ${tp + fp} = ${ans}%.`,
        rng,
      });
    }
    case 1: {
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
      return buildQuestion({
        topic: "Dewey Decimal Classification",
        difficulty: "easy",
        stem: `Under Dewey Decimal Classification (DDC), which main class owns call number ${callNo}?`,
        correct: pick[1],
        distractors: [others[0][1], others[3][1], others[6][1]],
        explanation: `DDC ${Math.floor(pick[0] / 100)}00s assigns ${callNo} to ${pick[1]}.`,
        rng,
      });
    }
    case 2: {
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
        topic: "MARC 21 Cataloguing",
        difficulty: "medium",
        stem: `In MARC 21 bibliographic record #${randInt(rng, 100, 9999)}, which element is encoded in field tag ${pick[0]}?`,
        correct: pick[1],
        distractors: [others[0][1], others[1][1], others[2][1]],
        explanation: `MARC 21 tag ${pick[0]} denotes ${pick[1]}.`,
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
        topic: "Shelving & Filing",
        difficulty: "easy",
        stem: `Which DDC call number should appear FIRST on the library shelf from left to right?`,
        correct: c1,
        distractors: [c2, c3, c4],
        explanation: `Decimal class numbers file numerically ascending: ${c1} < ${c2} < ${c3} < ${c4}.`,
        rng,
      });
    }
    default: {
      const items = randInt(rng, 20, 180) * 100;
      const rate = randInt(rng, 2, 7);
      const loans = items * rate;
      return buildQuestion({
        topic: "Library Metrics",
        difficulty: "easy",
        stem: `An academic collection contains ${items.toLocaleString()} books and logged ${loans.toLocaleString()} annual loans. Find the collection turnover rate.`,
        correct: `${rate}`,
        distractors: [`${rate + 1}`, `${Math.max(1, rate - 1)}`, `${rate * 2}`],
        explanation: `Turnover rate = ${loans.toLocaleString()} / ${items.toLocaleString()} = ${rate}.`,
        rng,
      });
    }
  }
}

export function generateScopedComputing(
  courseCode: string,
  courseTitle: string,
  template: number,
  rng: () => number,
): GeneratedPayload {
  switch (courseCode) {
    case "COS 101": {
      const mode = template % 4;
      if (mode === 0) {
        const val = randInt(rng, 20, 4090);
        return buildQuestion({
          topic: "Number Systems",
          difficulty: "easy",
          stem: `Convert the decimal integer ${val} to unsigned binary representation.`,
          correct: val.toString(2),
          distractors: [(val + 1).toString(2), (val - 2).toString(2), (val + 4).toString(2)],
          explanation: `${val}₁₀ in base 2 equals ${val.toString(2)}₂.`,
          rng,
        });
      }
      if (mode === 1) {
        const val = randInt(rng, 32, 4095);
        return buildQuestion({
          topic: "Number Systems",
          difficulty: "medium",
          stem: `What is the hexadecimal equivalent of decimal ${val}?`,
          correct: `0x${val.toString(16).toUpperCase()}`,
          distractors: [`0x${(val + 1).toString(16).toUpperCase()}`, `0x${(val - 2).toString(16).toUpperCase()}`, `0x${(val + 16).toString(16).toUpperCase()}`],
          explanation: `${val}₁₀ = 0x${val.toString(16).toUpperCase()}.`,
          rng,
        });
      }
      if (mode === 2) {
        const mb = randInt(rng, 2, 64);
        const kb = mb * 1024;
        return buildQuestion({
          topic: "Data Representation & Storage",
          difficulty: "easy",
          stem: `Using binary IEC/computer memory units (1 MiB = 1,024 KiB), how many KiB are in ${mb} MiB?`,
          correct: `${kb.toLocaleString()} KiB`,
          distractors: [`${(mb * 1000).toLocaleString()} KiB`, `${(kb / 2).toLocaleString()} KiB`, `${(kb * 2).toLocaleString()} KiB`],
          explanation: `${mb} × 1,024 = ${kb.toLocaleString()} KiB.`,
          rng,
        });
      }
      const bits = randInt(rng, 4, 14);
      const maxU = 2 ** bits - 1;
      return buildQuestion({
        topic: "Data Representation & Storage",
        difficulty: "easy",
        stem: `What is the maximum unsigned decimal integer representable in ${bits} bits?`,
        correct: `${maxU}`,
        distractors: [`${maxU + 1}`, `${maxU - 1}`, `${2 ** (bits - 1) - 1}`],
        explanation: `Max value = 2^${bits} - 1 = ${maxU}.`,
        rng,
      });
    }

    case "COS 102": {
      const mode = template % 4;
      if (mode === 0) {
        const n = randInt(rng, 10, 500) * 100;
        const cmp = Math.ceil(Math.log2(n));
        return buildQuestion({
          topic: "Searching Algorithms & Complexity",
          difficulty: "medium",
          stem: `At most how many comparisons does binary search perform on a sorted list of ${n.toLocaleString()} items?`,
          correct: `${cmp}`,
          distractors: [`${Math.floor(n / 2)}`, `${cmp * 3}`, `${n}`],
          explanation: `Binary search takes at most ⌈log₂(${n.toLocaleString()})⌉ = ${cmp} comparisons.`,
          rng,
        });
      }
      if (mode === 1) {
        const a = randInt(rng, 2, 18);
        const n = randInt(rng, 3, 12);
        const total = (a * n * (n + 1)) / 2;
        return buildQuestion({
          topic: "Pseudocode & Loop Tracing",
          difficulty: "medium",
          stem: `Trace this pseudocode: \`sum ← 0; for i = 1 to ${n} do sum ← sum + ${a}*i\`. What is the final value of \`sum\`?`,
          correct: `${total}`,
          distractors: [`${total + a}`, `${a * n}`, `${total - a}`],
          explanation: `${a} × (1 + 2 + ... + ${n}) = ${a} × ${(n * (n + 1)) / 2} = ${total}.`,
          rng,
        });
      }
      if (mode === 2) {
        const factN = randInt(rng, 3, 8);
        let f = 1;
        for (let k = 2; k <= factN; k++) f *= k;
        return buildQuestion({
          topic: "Recursion & Trace Analysis",
          difficulty: "medium",
          stem: `For recursive function \`fact(n): if n <= 1 return 1; else return n * fact(n-1)\`, what does \`fact(${factN})\` return?`,
          correct: `${f}`,
          distractors: [`${f * factN}`, `${Math.floor(f / 2)}`, `${factN * 2}`],
          explanation: `fact(${factN}) = ${factN}! = ${f}.`,
          rng,
        });
      }
      const n = randInt(rng, 50, 800);
      return buildQuestion({
        topic: "Searching Algorithms & Complexity",
        difficulty: "easy",
        stem: `In worst-case linear search over an unsorted array of ${n} elements, how many comparisons are needed?`,
        correct: `${n}`,
        distractors: [`${Math.ceil(Math.log2(n))}`, `${Math.floor(n / 2)}`, "1"],
        explanation: `Linear search inspects every element in the worst case (${n} comparisons).`,
        rng,
      });
    }

    case "CSC 102": {
      const mode = template % 4;
      if (mode === 0) {
        const b1 = randInt(rng, 2, 12) * 3;
        const b2 = randInt(rng, 2, 12) * 3;
        const b3 = randInt(rng, 2, 12) * 3;
        const avgWait = Number(((b1 + (b1 + b2)) / 3).toFixed(2));
        return buildQuestion({
          topic: "CPU Scheduling",
          difficulty: "medium",
          stem: `Three processes P1, P2, P3 arrive at t = 0 ms with CPU bursts [${b1}, ${b2}, ${b3}] ms. Under FCFS, what is the average waiting time?`,
          correct: `${avgWait} ms`,
          distractors: [`${b1} ms`, `${Number(((b1 + b2 + b3) / 3).toFixed(2))} ms`, `${b1 + b2} ms`],
          explanation: `Wait times: 0, ${b1}, ${b1 + b2}; average = (${b1} + ${b1 + b2})/3 = ${avgWait} ms.`,
          rng,
        });
      }
      if (mode === 1) {
        const pageBytes = [512, 1024, 2048, 4096][randInt(rng, 0, 3)];
        const pageNum = randInt(rng, 1, 15);
        const offset = randInt(rng, 10, pageBytes - 10);
        const logicalAddr = pageNum * pageBytes + offset;
        return buildQuestion({
          topic: "Memory Management & Paging",
          difficulty: "hard",
          stem: `In a paging system with page size ${pageBytes} bytes, what are (page number, offset) for logical address ${logicalAddr}?`,
          correct: `(${pageNum}, ${offset})`,
          distractors: [`(${pageNum + 1}, ${offset})`, `(${offset}, ${pageNum})`, `(${pageNum}, ${offset + 8})`],
          explanation: `${logicalAddr} ÷ ${pageBytes} = page ${pageNum} with remainder offset ${offset}.`,
          rng,
        });
      }
      if (mode === 2) {
        const procSize = randInt(rng, 2, 20) * 16;
        const nPages = randInt(rng, 3, 25);
        const pageKb = procSize;
        const memMb = pageKb * nPages;
        return buildQuestion({
          topic: "Virtual Memory",
          difficulty: "medium",
          stem: `If each memory frame is ${pageKb} KB and a process occupies ${nPages} frames without fragmentation, how much RAM does it use?`,
          correct: `${memMb.toLocaleString()} KB`,
          distractors: [`${(memMb / 2).toLocaleString()} KB`, `${(pageKb + nPages).toLocaleString()} KB`, `${(memMb * 2).toLocaleString()} KB`],
          explanation: `${nPages} × ${pageKb} KB = ${memMb.toLocaleString()} KB.`,
          rng,
        });
      }
      const nRes = randInt(rng, 3, 12);
      const maxNeed = randInt(rng, 2, 5);
      const maxDeadlockFree = nRes * (maxNeed - 1) + 1;
      return buildQuestion({
        topic: "Deadlocks & Concurrency",
        difficulty: "hard",
        stem: `Suppose ${nRes} processes each need at most ${maxNeed} identical non-shareable tape drives. What is the MINIMUM number of drives guaranteeing deadlock freedom?`,
        correct: `${maxDeadlockFree}`,
        distractors: [`${maxDeadlockFree - 1}`, `${nRes * maxNeed}`, `${nRes + maxNeed}`],
        explanation: `Worst deadlock-free cushion leaves each with ${maxNeed - 1}, plus 1 extra: ${nRes}(${maxNeed - 1}) + 1 = ${maxDeadlockFree}.`,
        rng,
      });
    }

    case "COS 201": {
      const mode = template % 4;
      if (mode === 0) {
        const a = randInt(rng, 3, 25);
        const b = randInt(rng, 2, 9);
        const c = randInt(rng, 2, 8);
        const res = a + b * c;
        return buildQuestion({
          topic: "C++ Operators & Expressions",
          difficulty: "easy",
          stem: `By C++ operator precedence, what is the value of \`int x = ${a} + ${b} * ${c};\`?`,
          correct: `${res}`,
          distractors: [`${(a + b) * c}`, `${res + b}`, `${res - c}`],
          explanation: `Multiplication precedes addition: ${b} × ${c} = ${b * c}, then + ${a} = ${res}.`,
          rng,
        });
      }
      if (mode === 1) {
        const a = randInt(rng, 10, 48);
        const b = randInt(rng, 3, 9);
        const c = randInt(rng, 2, 7);
        const res = Math.floor(a / b) * c;
        return buildQuestion({
          topic: "C++ Operators & Expressions",
          difficulty: "medium",
          stem: `What is \`res\` after executing \`int a = ${a}, b = ${b}; int res = a / b * ${c};\` in C++?`,
          correct: `${res}`,
          distractors: [`${Math.round((a / b) * c) + 1}`, `${a - b * c}`, `${res + b}`],
          explanation: `Integer division truncates ${a} / ${b} to ${Math.floor(a / b)}, then × ${c} = ${res}.`,
          rng,
        });
      }
      if (mode === 2) {
        const x = randInt(rng, 4, 30);
        const add = randInt(rng, 2, 15);
        return buildQuestion({
          topic: "C++ Prefix & Postfix Operators",
          difficulty: "medium",
          stem: `After \`int x = ${x}; int y = x++ + ${add};\`, what are the values of (y, x) respectively?`,
          correct: `y = ${x + add}, x = ${x + 1}`,
          distractors: [`y = ${x + 1 + add}, x = ${x + 1}`, `y = ${x + add}, x = ${x}`, `y = ${x + 1}, x = ${x + add}`],
          explanation: `Post-increment supplies ${x} for addition (y = ${x + add}) before incrementing x to ${x + 1}.`,
          rng,
        });
      }
      const n = randInt(rng, 6, 40);
      return buildQuestion({
        topic: "C++ Syntax, Types & Arrays",
        difficulty: "easy",
        stem: `Given C++ declaration \`int scores[${n}];\`, what is the valid index range from first to last element?`,
        correct: `0 to ${n - 1}`,
        distractors: [`1 to ${n}`, `0 to ${n}`, `1 to ${n - 1}`],
        explanation: `C++ arrays use 0-based indexing: 0 through size - 1 (${n - 1}).`,
        rng,
      });
    }

    case "COS 202": {
      const mode = template % 4;
      if (mode === 0) {
        const a = randInt(rng, 2, 12);
        const n = randInt(rng, 2, 6);
        const calls = 2 ** (n + 1) - 1;
        return buildQuestion({
          topic: "Recursion & Algorithms in Java",
          difficulty: "hard",
          stem: `If recursive Java method \`int f(int n)\` returns \`1\` for \`n == 0\` and calls \`f(n-1) + f(n-1) + ${a}\` otherwise, how many total calls occur for \`f(${n})\`?`,
          correct: `${calls}`,
          distractors: [`${2 ** n}`, `${n * 2}`, `${calls + 1}`],
          explanation: `Complete binary recursion tree of height ${n} makes 2^(${n}+1) - 1 = ${calls} calls.`,
          rng,
        });
      }
      if (mode === 1) {
        const items = randInt(rng, 10, 400) * 100;
        const cmp = Math.ceil(Math.log2(items));
        return buildQuestion({
          topic: "Algorithms & Java Collections API",
          difficulty: "medium",
          stem: `Calling \`Collections.binarySearch\` on a sorted Java \`ArrayList\` of ${items.toLocaleString()} elements performs at most how many comparisons?`,
          correct: `${cmp}`,
          distractors: [`${Math.floor(items / 2)}`, `${items}`, `${cmp * 2}`],
          explanation: `Binary search compares at most ⌈log₂(${items.toLocaleString()})⌉ = ${cmp} elements.`,
          rng,
        });
      }
      if (mode === 2) {
        const a = randInt(rng, 2, 15);
        const b = randInt(rng, 3, 18);
        return buildQuestion({
          topic: "Exception Handling & OOP",
          difficulty: "medium",
          stem: `In Java, if \`try { int x = ${a}/${b}; } catch (Exception e) { x = -1; } finally { y = ${a + b}; }\`, what value is assigned to \`y\`?`,
          correct: `${a + b}`,
          distractors: [`-1`, `${a}`, "Skipped if no exception"],
          explanation: `The \`finally\` block always executes whether or not an exception occurred (${a + b}).`,
          rng,
        });
      }
      const depth = randInt(rng, 2, 8);
      const maxLeaves = 2 ** depth;
      return buildQuestion({
        topic: "Trees & Linear Data Structures",
        difficulty: "medium",
        stem: `What is the maximum number of nodes at level ${depth} (root at level 0) in a Java binary tree?`,
        correct: `${maxLeaves}`,
        distractors: [`${2 ** (depth + 1)}`, `${depth * 2}`, `${maxLeaves - 1}`],
        explanation: `Level k in a binary tree holds at most 2^k = 2^${depth} = ${maxLeaves} nodes.`,
        rng,
      });
    }

    case "CSC 202": {
      const mode = template % 4;
      if (mode === 0) {
        const hitPct = [80, 85, 90, 95][randInt(rng, 0, 3)];
        const tc = randInt(rng, 2, 10);
        const tm = randInt(rng, 40, 140);
        const h = hitPct / 100;
        const eat = Number((h * tc + (1 - h) * (tc + tm)).toFixed(2));
        return buildQuestion({
          topic: "Cache Hierarchy & Memory",
          difficulty: "hard",
          stem: `A PC CPU has an L1 cache hit ratio of ${hitPct}% with ${tc} ns hit latency and ${tm} ns main RAM penalty (${tc + tm} ns on miss). Compute Effective Access Time.`,
          correct: `${eat} ns`,
          distractors: [`${tc + tm} ns`, `${(eat * 2).toFixed(1)} ns`, `${tc} ns`],
          explanation: `EAT = ${h}×${tc} + ${(1 - h).toFixed(2)}×(${tc + tm}) = ${eat} ns.`,
          rng,
        });
      }
      if (mode === 1) {
        const watts = [450, 550, 650, 750, 850][randInt(rng, 0, 4)];
        const load = randInt(rng, 200, watts - 50);
        const headroom = watts - load;
        return buildQuestion({
          topic: "Power Supply & Electrical Safety",
          difficulty: "easy",
          stem: `A workstation draws ${load} W under full load from a ${watts} W PSU. How much continuous wattage headroom remains?`,
          correct: `${headroom} W`,
          distractors: [`${watts + load} W`, `${headroom + 100} W`, `${Math.round(load / 2)} W`],
          explanation: `Remaining PSU margin = ${watts} - ${load} = ${headroom} W.`,
          rng,
        });
      }
      if (mode === 2) {
        const base = randInt(rng, 2, 16);
        const speedMb = base * 800;
        const busBits = 64;
        const bwGbs = Number(((speedMb * busBits) / 8 / 1000).toFixed(1));
        return buildQuestion({
          topic: "Memory Hierarchy & Storage",
          difficulty: "medium",
          stem: `Estimate the peak single-channel transfer bandwidth of a ${busBits}-bit RAM module operating at ${speedMb} MT/s (Bytes/s = MT/s × width / 8).`,
          correct: `${bwGbs} GB/s`,
          distractors: [`${(bwGbs * 2).toFixed(1)} GB/s`, `${(bwGbs / 2).toFixed(1)} GB/s`, `${speedMb} GB/s`],
          explanation: `${speedMb} × 8 bytes ≈ ${bwGbs} GB/s.`,
          rng,
        });
      }
      const w = [1280, 1920, 2560, 3840][randInt(rng, 0, 3)];
      const h = [720, 1080, 1440, 2160][randInt(rng, 0, 3)];
      const mb = Number(((w * h * 4) / (1024 * 1024)).toFixed(2));
      return buildQuestion({
        topic: "Graphics & Display Hardware",
        difficulty: "medium",
        stem: `How much uncompressed VRAM does a single ${w}×${h} 32-bit (4-byte/pixel) RGBA framebuffer occupy in MiB?`,
        correct: `${mb} MiB`,
        distractors: [`${(mb * 2).toFixed(2)} MiB`, `${(mb / 4).toFixed(2)} MiB`, `${(mb + 4).toFixed(2)} MiB`],
        explanation: `${w} × ${h} × 4 bytes ÷ 1,048,576 = ${mb} MiB.`,
        rng,
      });
    }

    case "CSC 203": {
      const mode = template % 4;
      if (mode === 0) {
        const a = randInt(rng, 0, 1);
        const b = randInt(rng, 0, 1);
        const c = randInt(rng, 0, 1);
        const fnMode = randInt(rng, 0, 3);
        const expr =
          fnMode === 0
            ? `(P=${a}, Q=${b}, R=${c}): (P ∧ Q) ∨ (¬R)`
            : fnMode === 1
              ? `(P=${a}, Q=${b}, R=${c}): ¬(P ∨ Q) ∧ R`
              : fnMode === 2
                ? `(P=${a}, Q=${b}, R=${c}): (P ⊕ Q) → R`
                : `(P=${a}, Q=${b}, R=${c}): (P ↔ Q) ∧ (¬R)`;
        const val =
          fnMode === 0
            ? (a & b) | (c ^ 1)
            : fnMode === 1
              ? ((a | b) ^ 1) & c
              : fnMode === 2
                ? ((a ^ b) === 1 && c === 0 ? 0 : 1)
                : ((a === b ? 1 : 0) & (c ^ 1));
        return buildQuestion({
          topic: "Propositional Logic & Connectives",
          difficulty: "easy",
          stem: `Evaluate the propositional formula for ${expr} (where 1 = True, 0 = False).`,
          correct: `${val}`,
          distractors: [`${val ^ 1}`, "Undefined", "2"],
          explanation: `Evaluating Boolean connectives step by step yields ${val}.`,
          rng,
        });
      }
      if (mode === 1) {
        const vars = randInt(rng, 2, 10);
        const rows = 2 ** vars;
        return buildQuestion({
          topic: "Truth Tables & Circuit Evaluation",
          difficulty: "easy",
          stem: `How many distinct truth-table rows are required for a propositional formula containing ${vars} independent Boolean variables?`,
          correct: `${rows.toLocaleString()}`,
          distractors: [`${vars * 2}`, `${(rows / 2).toLocaleString()}`, `${(rows * 2).toLocaleString()}`],
          explanation: `A truth table with n variables contains 2^n = 2^${vars} = ${rows.toLocaleString()} rows.`,
          rng,
        });
      }
      if (mode === 2) {
        const a = randInt(rng, 0, 1);
        const b = randInt(rng, 0, 1);
        const gateMode = randInt(rng, 0, 3);
        const name = ["NAND", "NOR", "XOR", "XNOR"][gateMode];
        const out =
          gateMode === 0
            ? (a & b) ^ 1
            : gateMode === 1
              ? (a | b) ^ 1
              : gateMode === 2
                ? a ^ b
                : (a ^ b) ^ 1;
        return buildQuestion({
          topic: "Basic & Derived Logic Gates",
          difficulty: "easy",
          stem: `A 2-input ${name} digital logic gate receives A = ${a} and B = ${b}. What binary output does it produce?`,
          correct: `${out}`,
          distractors: [`${out ^ 1}`, "High-Z", "2"],
          explanation: `${name}(${a}, ${b}) outputs ${out}.`,
          rng,
        });
      }
      const w = randInt(rng, 0, 1);
      const x = randInt(rng, 0, 1);
      const y = randInt(rng, 0, 1);
      const z = randInt(rng, 0, 1);
      const idNum = randInt(rng, 10, 999);
      const exprChoice = idNum % 2;
      const ans = exprChoice === 0 ? (w & x) | ((y ^ 1) & z) : (w ^ x) & (y | (z ^ 1));
      const exprText =
        exprChoice === 0
          ? `w·x + y'·z`
          : `(w ⊕ x) · (y + z')`;
      return buildQuestion({
        topic: "Laws of Boolean Algebra",
        difficulty: "medium",
        stem: `Gate Circuit #${idNum}: Evaluate Boolean expression G = ${exprText} when w = ${w}, x = ${x}, y = ${y}, z = ${z}.`,
        correct: `${ans}`,
        distractors: [`${ans ^ 1}`, "Floating", "3"],
        explanation: `Evaluating ${exprText} with w=${w}, x=${x}, y=${y}, z=${z} yields ${ans}.`,
        rng,
      });
    }

    case "CSC 206": {
      const mode = template % 4;
      if (mode === 0) {
        const orders = randInt(rng, 10, 150) * 10;
        const unit = randInt(rng, 5, 45) * 500;
        const feePct = [2, 3, 4, 5][randInt(rng, 0, 3)];
        const rev = orders * unit;
        const fee = (rev * feePct) / 100;
        return buildQuestion({
          topic: "E-Commerce Models",
          difficulty: "easy",
          stem: `An online B2C marketplace processes ${orders} orders at ₦${unit.toLocaleString()} each with a ${feePct}% gateway fee. Calculate the total gateway charge.`,
          correct: `₦${fee.toLocaleString()}`,
          distractors: [`₦${rev.toLocaleString()}`, `₦${(fee * 2).toLocaleString()}`, `₦${(fee / 2).toLocaleString()}`],
          explanation: `Revenue = ₦${rev.toLocaleString()}; ${feePct}% fee = ₦${fee.toLocaleString()}.`,
          rng,
        });
      }
      if (mode === 1) {
        const ports: [string, string][] = [
          ["HTTP (unencrypted web traffic)", "80"],
          ["HTTPS (TLS-secured web)", "443"],
          ["FTP control channel", "21"],
          ["SMTP mail relay", "25"],
          ["DNS domain name resolution", "53"],
          ["SSH secure shell", "22"],
        ];
        const pick = ports[randInt(rng, 0, ports.length - 1)];
        const others = ports.filter((p) => p[1] !== pick[1]);
        return buildQuestion({
          topic: "Internet Protocols & Services",
          difficulty: "easy",
          stem: `In internet technology (ref #${randInt(rng, 100, 9999)}), what default TCP/UDP port is reserved for ${pick[0]}?`,
          correct: `Port ${pick[1]}`,
          distractors: [`Port ${others[0][1]}`, `Port ${others[1][1]}`, `Port ${others[2][1]}`],
          explanation: `${pick[0]} uses well-known port ${pick[1]}.`,
          rng,
        });
      }
      if (mode === 2) {
        const depth = randInt(rng, 3, 18);
        return buildQuestion({
          topic: "XML & Structured Markup",
          difficulty: "medium",
          stem: `In a well-formed XML document with a root element enclosing ${depth} nested child tags, how many matching closing tags are strictly required?`,
          correct: `${depth + 1}`,
          distractors: [`${depth}`, `${depth + 2}`, "Closing tags are optional"],
          explanation: `Every XML element (root + ${depth} children) requires an explicit closing tag → ${depth + 1}.`,
          rng,
        });
      }
      const n = randInt(rng, 4, 24);
      const links = (n * (n - 1)) / 2;
      return buildQuestion({
        topic: "E-Commerce & Network Effects",
        difficulty: "medium",
        stem: `According to Metcalfe's Law for ${n} interacting e-commerce nodes, how many unique bidirectional pairs n(n-1)/2 exist?`,
        correct: `${links}`,
        distractors: [`${n * n}`, `${n - 1}`, `${links + n}`],
        explanation: `n(n-1)/2 = ${n}(${n - 1})/2 = ${links}.`,
        rng,
      });
    }

    case "CSC 208": {
      const mode = template % 4;
      if (mode === 0) {
        const start = randInt(rng, 1, 9);
        const step = randInt(rng, 2, 6);
        const limit = start + step * 4 + 1;
        const seq: number[] = [];
        for (let i = start; i < limit; i += step) seq.push(i);
        return buildQuestion({
          topic: "Loop Tracing & Iteration",
          difficulty: "easy",
          stem: `What output is printed by the C++ loop: \`for (int i = ${start}; i < ${limit}; i += ${step}) cout << i << " ";\`?`,
          correct: seq.join(" "),
          distractors: [
            [...seq, limit].join(" "),
            seq.slice(1).join(" "),
            seq.map((v) => v + 1).join(" "),
          ],
          explanation: `i starts at ${start} and increments by ${step} while < ${limit}: ${seq.join(" ")}.`,
          rng,
        });
      }
      if (mode === 1) {
        const x0 = randInt(rng, 1, 8);
        const y0 = randInt(rng, 2, 12);
        const val = x0 + y0 * 2;
        return buildQuestion({
          topic: "Pass-by-Reference & Functions",
          difficulty: "medium",
          stem: `In C++: \`void tweak(int a, int& b) { a += 5; b *= 2; }\` called with \`int x = ${x0}, y = ${y0}; tweak(x, y);\`. What is \`x + y\` afterward?`,
          correct: `${val}`,
          distractors: [`${x0 + 5 + y0 * 2}`, `${x0 + y0}`, `${x0 + 5 + y0}`],
          explanation: `a is pass-by-value (x stays ${x0}), while b is pass-by-reference (y becomes ${y0 * 2}) → ${val}.`,
          rng,
        });
      }
      if (mode === 2) {
        const v = randInt(rng, 3, 25);
        const valStr = `-${v}.${randInt(rng, 2, 8)}`;
        const parsed = parseFloat(valStr);
        const fl = Math.floor(parsed);
        const cl = Math.ceil(parsed);
        return buildQuestion({
          topic: "C++ Functions & cmath Library",
          difficulty: "medium",
          stem: `In C++ \`<cmath>\`, evaluate \`floor(${valStr})\` and \`ceil(${valStr})\` respectively.`,
          correct: `${fl} and ${cl}`,
          distractors: [`${cl} and ${fl}`, `${-v} and ${-v}`, `${fl - 1} and ${cl + 1}`],
          explanation: `floor rounds down (more negative: ${fl}) and ceil rounds up toward zero (${cl}).`,
          rng,
        });
      }
      const x = randInt(rng, 2, 10);
      const val = x + 3;
      return buildQuestion({
        topic: "Switch & Selection Control",
        difficulty: "medium",
        stem: `Given \`int x = ${x}; switch(x) { case ${x}: x += 3; case ${x + 1}: x *= 2; break; default: x = 0; }\` — WITH NO BREAK after case ${x}, what is final \`x\`?`,
        correct: `${val * 2}`,
        distractors: [`${val}`, "0", `${x}`],
        explanation: `Execution falls through from case ${x} (x=${val}) into case ${x + 1} (x=${val * 2}) before hitting break.`,
        rng,
      });
    }

    case "IFT 101": {
      const mode = template % 3;
      if (mode === 0) {
        const benefit = randInt(rng, 40, 250) * 1000;
        const cost = randInt(rng, 5, 35) * 1000;
        return buildQuestion({
          topic: "Information Systems Economics",
          difficulty: "easy",
          stem: `A decision report improves revenue by ₦${benefit.toLocaleString()} and costs ₦${cost.toLocaleString()} to produce. Compute the net Value of Information.`,
          correct: `₦${(benefit - cost).toLocaleString()}`,
          distractors: [`₦${(benefit + cost).toLocaleString()}`, `₦${benefit.toLocaleString()}`, `₦${cost.toLocaleString()}`],
          explanation: `Net Value = Information Benefit - Production Cost = ₦${(benefit - cost).toLocaleString()}.`,
          rng,
        });
      }
      if (mode === 1) {
        const layers: [string, string][] = [
          ["Transaction Processing System (TPS)", "Routine daily operational sales and payroll transactions"],
          ["Management Information System (MIS)", "Structured weekly/monthly summary reports for middle managers"],
          ["Decision Support System (DSS)", "Interactive what-if modeling for semi-structured managerial decisions"],
          ["Executive Support System (ESS)", "Strategic high-level KPI dashboards for senior executives"],
        ];
        const pick = layers[randInt(rng, 0, layers.length - 1)];
        const others = layers.filter((l) => l[0] !== pick[0]);
        return buildQuestion({
          topic: "Types of Information Systems",
          difficulty: "easy",
          stem: `In organizational ICT (Case #${randInt(rng, 100, 9999)}), which information system chiefly supports "${pick[1]}"?`,
          correct: pick[0],
          distractors: [others[0][0], others[1][0], others[2][0]],
          explanation: `${pick[0]} specifically handles ${pick[1].toLowerCase()}.`,
          rng,
        });
      }
      const n = randInt(rng, 10, 99);
      return buildQuestion({
        topic: "ICT & Society Impacts",
        difficulty: "easy",
        stem: `Survey #${n}: Why does raw sensor data become "information" only after sorting, filtering, and context formatting?`,
        correct: "Processing gives raw facts meaning and relevance for decision-making",
        distractors: [
          "Raw data is already fully interpreted knowledge",
          "Formatting turns software into motherboard hardware",
          "Filtering removes all numerical units completely",
        ],
        explanation: "Data consists of raw facts; processing structures data into meaningful information.",
        rng,
      });
    }

    case "IFT 102": {
      const mode = template % 4;
      if (mode === 0) {
        const start = randInt(rng, 1, 6);
        const step = randInt(rng, 2, 5);
        const end = start + step * randInt(rng, 3, 7);
        const count = Math.floor((end - start) / step) + 1;
        return buildQuestion({
          topic: "VB Control Structures",
          difficulty: "medium",
          stem: `In Visual Basic, how many iterations does \`For k As Integer = ${start} To ${end} Step ${step}\` execute?`,
          correct: `${count}`,
          distractors: [`${count - 1}`, `${count + 1}`, `${end - start}`],
          explanation: `Iterations run for k = ${start} up to ${end} inclusive in steps of ${step} → ${count} times.`,
          rng,
        });
      }
      if (mode === 1) {
        const a = randInt(rng, 5, 45);
        const b = randInt(rng, 3, 25);
        return buildQuestion({
          topic: "VB Variables & Data Types",
          difficulty: "easy",
          stem: `What does \`TextBox1.Text = "${a}" & "${b}"\` display inside the Visual Basic form control?`,
          correct: `"${a}${b}"`,
          distractors: [`"${a + b}"`, `"${a} & ${b}"`, `"Error"`],
          explanation: `In VB, the \`&\` operator concatenates strings rather than adding numbers: "${a}${b}".`,
          rng,
        });
      }
      if (mode === 2) {
        const x = randInt(rng, 2, 20);
        const threshold = x + randInt(rng, 2, 8);
        return buildQuestion({
          topic: "VB Control Structures",
          difficulty: "easy",
          stem: `In Visual Basic, \`Dim s As Integer = ${x}: Do While s > ${threshold}: s += 2: Loop\`. What is \`s\` after the loop finishes?`,
          correct: `${x}`,
          distractors: [`${threshold + 2}`, `${x + 2}`, "Infinite loop"],
          explanation: `Do While checks entry condition (${x} > ${threshold}) first; since False, loop body runs 0 times.`,
          rng,
        });
      }
      const controls: [string, string][] = [
        ["TextBox", "Accepting editable single-line or multi-line user text input"],
        ["RadioButton", "Mutually exclusive single-choice selection inside a group"],
        ["CheckBox", "Allowing multiple independent Yes/No toggle selections"],
        ["ComboBox", "Compact dropdown list combining text display and selectable choices"],
      ];
      const pick = controls[randInt(rng, 0, controls.length - 1)];
      const others = controls.filter((c) => c[0] !== pick[0]);
      return buildQuestion({
        topic: "VB Forms & Windows Controls",
        difficulty: "easy",
        stem: `In Visual Basic Windows Forms (UI Lab #${randInt(rng, 100, 9999)}), which control is designed for: "${pick[1]}"?`,
        correct: pick[0],
        distractors: [others[0][0], others[1][0], others[2][0]],
        explanation: `${pick[0]} provides ${pick[1].toLowerCase()}.`,
        rng,
      });
    }

    case "IFT 104": {
      const mode = template % 3;
      if (mode === 0) {
        const perms: [string, string][] = [
          ["rwxr-xr-x", "755"],
          ["rw-r--r--", "644"],
          ["rwx------", "700"],
          ["rwxr-x---", "750"],
          ["rw-rw-r--", "664"],
          ["rwxrw-r--", "764"],
        ];
        const pick = perms[randInt(rng, 0, perms.length - 1)];
        const others = perms.filter((p) => p[1] !== pick[1]);
        return buildQuestion({
          topic: "Linux Permissions & Security",
          difficulty: "medium",
          stem: `For Linux file \`script_${randInt(rng, 10, 99)}.sh\`, what numeric \`chmod\` octal value matches symbolic permissions \`${pick[0]}\`?`,
          correct: pick[1],
          distractors: [others[0][1], others[1][1], others[2][1]],
          explanation: `With r=4, w=2, x=1 summed per user/group/other triad, \`${pick[0]}\` equals ${pick[1]}.`,
          rng,
        });
      }
      if (mode === 1) {
        const fullGb = randInt(rng, 20, 200);
        const dailyDiff = randInt(rng, 2, 15);
        const days = randInt(rng, 3, 6);
        const total = fullGb + dailyDiff * days;
        return buildQuestion({
          topic: "System Backup & Recovery",
          difficulty: "easy",
          stem: `A sysadmin performs a ${fullGb} GB Sunday full backup followed by ${days} daily ${dailyDiff} GB incremental backups. Total backup storage consumed?`,
          correct: `${total} GB`,
          distractors: [`${fullGb + dailyDiff} GB`, `${total * 2} GB`, `${fullGb * days} GB`],
          explanation: `${fullGb} + (${days} × ${dailyDiff}) = ${total} GB.`,
          rng,
        });
      }
      const cmds: [string, string][] = [
        ["systemctl status nginx", "Inspect active state and recent journal logs of a systemd service"],
        ["ps aux | grep node", "List running processes matching a target command name"],
        ["df -h", "Report mounted filesystem disk usage in human-readable units"],
        ["chown dev:ops file.log", "Change owning user and group of a file on Linux"],
      ];
      const pick = cmds[randInt(rng, 0, cmds.length - 1)];
      const others = cmds.filter((c) => c[0] !== pick[0]);
      return buildQuestion({
        topic: "System Services & CLI Tools",
        difficulty: "medium",
        stem: `Server admin task #${randInt(rng, 100, 9999)}: What does \`${pick[0]}\` accomplish?`,
        correct: pick[1],
        distractors: [others[0][1], others[1][1], others[2][1]],
        explanation: `\`${pick[0]}\` is used to ${pick[1].toLowerCase()}.`,
        rng,
      });
    }

    case "IFT 203": {
      const mode = template % 4;
      if (mode === 0) {
        const width = randInt(rng, 100, 500);
        const pad = randInt(rng, 5, 30);
        const border = randInt(rng, 1, 8);
        const totalWidth = width + 2 * pad + 2 * border;
        return buildQuestion({
          topic: "CSS Box Model",
          difficulty: "medium",
          stem: `Under standard CSS \`content-box\` sizing, an element has \`width: ${width}px; padding: ${pad}px; border: ${border}px solid;\`. What is its total rendered width?`,
          correct: `${totalWidth}px`,
          distractors: [`${width + pad + border}px`, `${width + 2 * pad}px`, `${width}px`],
          explanation: `Total width = width (${width}) + 2×padding (${2 * pad}) + 2×border (${2 * border}) = ${totalWidth}px.`,
          rng,
        });
      }
      if (mode === 1) {
        const tags: [string, string][] = [
          ["<nav>", "Groups major site navigation links"],
          ["<article>", "Self-contained syndicatable content unit"],
          ["<aside>", "Sidebar or tangentially related content"],
          ["<header>", "Introductory heading/branding container"],
        ];
        const pick = tags[randInt(rng, 0, tags.length - 1)];
        const others = tags.filter((t) => t[0] !== pick[0]);
        return buildQuestion({
          topic: "Semantic HTML5",
          difficulty: "easy",
          stem: `Web layout #${randInt(rng, 100, 9999)}: Which semantic HTML5 landmark element represents "${pick[1]}"?`,
          correct: pick[0],
          distractors: [others[0][0], others[1][0], others[2][0]],
          explanation: `${pick[0]} semantically defines ${pick[1].toLowerCase()}.`,
          rng,
        });
      }
      if (mode === 2) {
        const a = randInt(rng, 2, 18);
        const b = randInt(rng, 2, 9);
        return buildQuestion({
          topic: "JavaScript & DOM",
          difficulty: "medium",
          stem: `In JavaScript, what does evaluating \`typeof (${a} + "${b}")\` and \`${a} + "${b}"\` produce?`,
          correct: `"string" and "${a}${b}"`,
          distractors: [`"number" and ${a + b}`, `"NaN"`, `"undefined"`],
          explanation: `+ with a string operand coerces the number to string, giving "${a}${b}".`,
          rng,
        });
      }
      const ids = randInt(rng, 1, 2);
      const classes = randInt(rng, 1, 4);
      const tags = randInt(rng, 1, 4);
      return buildQuestion({
        topic: "CSS Selectors & Specificity",
        difficulty: "hard",
        stem: `Compute the (ID, Class/Attr, Type) CSS specificity tuple for a selector combining ${ids} ID, ${classes} classes, and ${tags} element tags:`,
        correct: `(${ids}, ${classes}, ${tags})`,
        distractors: [`(${tags}, ${classes}, ${ids})`, `(${ids + classes}, ${tags}, 0)`, `(0, ${ids}, ${classes})`],
        explanation: `CSS specificity counts (ID selectors, Class/Pseudo-class selectors, Tag/Type selectors) = (${ids}, ${classes}, ${tags}).`,
        rng,
      });
    }

    case "IFT 205": {
      const mode = template % 3;
      if (mode === 0) {
        const chars = randInt(rng, 10, 400) * 100;
        const utf16Bytes = chars * 2;
        return buildQuestion({
          topic: "IT Data Encoding & Files",
          difficulty: "easy",
          stem: `How many bytes are needed to encode ${chars.toLocaleString()} plain BMP Unicode characters using fixed 2-byte (16-bit) encoding?`,
          correct: `${utf16Bytes.toLocaleString()} bytes`,
          distractors: [`${chars.toLocaleString()} bytes`, `${(chars * 4).toLocaleString()} bytes`, `${(chars * 8).toLocaleString()} bytes`],
          explanation: `${chars.toLocaleString()} characters × 2 bytes/char = ${utf16Bytes.toLocaleString()} bytes.`,
          rng,
        });
      }
      if (mode === 1) {
        const cloud: [string, string][] = [
          ["SaaS (Software as a Service)", "Ready-to-use browser software such as Google Docs or Microsoft 365"],
          ["PaaS (Platform as a Service)", "Managed runtime and database tools for developers deploying apps without OS admin"],
          ["IaaS (Infrastructure as a Service)", "Virtualized compute VMs, storage volumes, and raw cloud networking"],
        ];
        const pick = cloud[randInt(rng, 0, cloud.length - 1)];
        const others = cloud.filter((c) => c[0] !== pick[0]);
        return buildQuestion({
          topic: "Cloud & Modern IT Services",
          difficulty: "easy",
          stem: `In IT infrastructure planning (Scenario #${randInt(rng, 100, 9999)}), "${pick[1]}" describes which cloud model?`,
          correct: pick[0],
          distractors: [others[0][0], others[1][0], "Bare-metal Tape Cold Storage"],
          explanation: `${pick[0]} provides ${pick[1].toLowerCase()}.`,
          rng,
        });
      }
      const len = randInt(rng, 4, 8);
      const combos = 10 ** len;
      return buildQuestion({
        topic: "IT Security Hygiene",
        difficulty: "easy",
        stem: `How many possible numeric PINs exist of exact length ${len} using decimal digits 0–9?`,
        correct: `${combos.toLocaleString()}`,
        distractors: [`${(len * 10).toLocaleString()}`, `${(combos / 10).toLocaleString()}`, `${(2 ** len).toLocaleString()}`],
        explanation: `With 10 choices per position across ${len} digits: 10^${len} = ${combos.toLocaleString()}.`,
        rng,
      });
    }

    case "IFT 211": {
      const mode = template % 5;
      if (mode === 0) {
        const vars = randInt(rng, 2, 7);
        const cells = 2 ** vars;
        return buildQuestion({
          topic: "Karnaugh Maps (K-Maps)",
          difficulty: "easy",
          stem: `How many total minterm squares appear in a ${vars}-variable Karnaugh map?`,
          correct: `${cells}`,
          distractors: [`${vars * 2}`, `${cells / 2}`, `${cells * 2}`],
          explanation: `An n-variable K-map has 2^n = 2^${vars} = ${cells} cells.`,
          rng,
        });
      }
      if (mode === 1) {
        const sel = randInt(rng, 2, 7);
        const inputs = 2 ** sel;
        return buildQuestion({
          topic: "Combinational Logic (Mux & Decoder)",
          difficulty: "medium",
          stem: `A digital multiplexer uses ${sel} select control lines. How many data inputs (${inputs}:1 MUX) can it switch?`,
          correct: `${inputs}`,
          distractors: [`${sel * 2}`, `${inputs / 2}`, `${inputs * 2}`],
          explanation: `k select lines decode 2^k = 2^${sel} = ${inputs} data inputs.`,
          rng,
        });
      }
      if (mode === 2) {
        const bits = randInt(rng, 4, 14);
        const minSigned = -(2 ** (bits - 1));
        return buildQuestion({
          topic: "Number Systems & Complements",
          difficulty: "medium",
          stem: `What is the smallest (most negative) integer expressible in ${bits}-bit two's complement representation?`,
          correct: `${minSigned}`,
          distractors: [`${minSigned + 1}`, `${-(2 ** bits - 1)}`, `${minSigned * 2}`],
          explanation: `Range is [-2^(n-1), 2^(n-1) - 1], so minimum is -2^${bits - 1} = ${minSigned}.`,
          rng,
        });
      }
      if (mode === 3) {
        const val = randInt(rng, 18, 254);
        const bin = val.toString(2).padStart(8, "0");
        const onesComp = bin
          .split("")
          .map((ch) => (ch === "0" ? "1" : "0"))
          .join("");
        return buildQuestion({
          topic: "Number Systems & Complements",
          difficulty: "medium",
          stem: `Compute the 8-bit 1's complement of unsigned binary register value ${bin}₂.`,
          correct: `${onesComp}₂`,
          distractors: [`${val.toString(2)}₂`, `${((255 - val + 1) & 255).toString(2).padStart(8, "0")}₂`, `${(val ^ 1).toString(2).padStart(8, "0")}₂`],
          explanation: `1's complement inverts every bit of ${bin}₂ to give ${onesComp}₂.`,
          rng,
        });
      }
      const modN = randInt(rng, 5, 128);
      const ff = Math.ceil(Math.log2(modN));
      return buildQuestion({
        topic: "Sequential Logic & Flip-Flops",
        difficulty: "hard",
        stem: `What is the MINIMUM number of JK/D flip-flops needed for a binary synchronous counter with ${modN} states (Mod-${modN})?`,
        correct: `${ff}`,
        distractors: [`${modN}`, `${ff + 2}`, `${Math.max(1, ff - 1)}`],
        explanation: `Requires 2^k >= ${modN} → ⌈log₂(${modN})⌉ = ${ff} flip-flops.`,
        rng,
      });
    }

    case "IFT 212": {
      const mode = template % 4;
      if (mode === 0) {
        const bits = randInt(rng, 10, 22);
        const locations = 2 ** bits;
        const kb = locations / 1024;
        const label = kb >= 1024 ? `${kb / 1024} M` : `${kb} K`;
        return buildQuestion({
          topic: "Memory Architecture & Buses",
          difficulty: "medium",
          stem: `How many distinct byte-addressable locations can a ${bits}-bit address bus access?`,
          correct: `${locations.toLocaleString()} (${label})`,
          distractors: [`${(locations / 2).toLocaleString()}`, `${(locations * 2).toLocaleString()}`, `${(bits * 1024).toLocaleString()}`],
          explanation: `2^${bits} = ${locations.toLocaleString()} locations.`,
          rng,
        });
      }
      if (mode === 1) {
        const baseAddr = randInt(rng, 100, 900) * 16;
        const elemSize = [2, 4, 8][randInt(rng, 0, 2)];
        const idx = randInt(rng, 3, 45);
        const addr = baseAddr + idx * elemSize;
        return buildQuestion({
          topic: "ISA & Memory Addressing",
          difficulty: "medium",
          stem: `A 0-indexed array of ${elemSize}-byte words starts at base address ${baseAddr}. Compute the byte address of arr[${idx}].`,
          correct: `${addr}`,
          distractors: [`${baseAddr + idx}`, `${addr + elemSize}`, `${addr - elemSize}`],
          explanation: `${baseAddr} + (${idx} × ${elemSize}) = ${addr}.`,
          rng,
        });
      }
      if (mode === 2) {
        const a = randInt(rng, 12, 240);
        const b = randInt(rng, 12, 240);
        const modeOp = randInt(rng, 0, 2);
        const sym = ["&", "|", "^"][modeOp];
        const opName = ["AND", "OR", "XOR"][modeOp];
        const res = modeOp === 0 ? a & b : modeOp === 1 ? a | b : a ^ b;
        return buildQuestion({
          topic: "ALU & Bitwise Instructions",
          difficulty: "medium",
          stem: `Evaluate the ${opName} ALU operation on 8-bit operands: ${a} ${sym} ${b}.`,
          correct: `${res}`,
          distractors: [`${res + 1}`, `${a ^ b ^ 3}`, `${Math.max(0, res - 2)}`],
          explanation: `Bitwise ${opName} gives ${res}.`,
          rng,
        });
      }
      const val = randInt(rng, 32, 4095);
      return buildQuestion({
        topic: "Machine Data Representation",
        difficulty: "easy",
        stem: `Convert the hexadecimal memory offset 0x${val.toString(16).toUpperCase()} to decimal.`,
        correct: `${val}`,
        distractors: [`${val + 16}`, `${val - 4}`, `${val + 8}`],
        explanation: `0x${val.toString(16).toUpperCase()} = ${val}₁₀.`,
        rng,
      });
    }

    case "SEN 201": {
      const mode = template % 4;
      if (mode === 0) {
        const edges = randInt(rng, 8, 30);
        const nodes = randInt(rng, 5, edges);
        const vg = edges - nodes + 2;
        return buildQuestion({
          topic: "Software Testing & Metrics",
          difficulty: "hard",
          stem: `A control-flow graph has E = ${edges} edges and N = ${nodes} nodes (single component). Compute McCabe Cyclomatic Complexity V(G) = E - N + 2.`,
          correct: `${vg}`,
          distractors: [`${edges - nodes}`, `${vg + 2}`, `${nodes}`],
          explanation: `V(G) = ${edges} - ${nodes} + 2 = ${vg} linearly independent paths.`,
          rng,
        });
      }
      if (mode === 1) {
        const sprints = randInt(rng, 3, 16);
        const ptsPerSprint = randInt(rng, 12, 45);
        const total = sprints * ptsPerSprint;
        return buildQuestion({
          topic: "Agile & Effort Estimation",
          difficulty: "easy",
          stem: `An Agile Scrum team averages ${ptsPerSprint} story points per 2-week sprint. How many story points are expected across ${sprints} sprints?`,
          correct: `${total} points`,
          distractors: [`${sprints + ptsPerSprint} points`, `${total * 2} points`, `${ptsPerSprint} points`],
          explanation: `${sprints} × ${ptsPerSprint} = ${total} story points.`,
          rng,
        });
      }
      if (mode === 2) {
        const modules = randInt(rng, 6, 40);
        const defectsFound = randInt(rng, 2, modules);
        const postRelease = randInt(rng, 1, 5);
        const dre = Number(((defectsFound / (defectsFound + postRelease)) * 100).toFixed(1));
        return buildQuestion({
          topic: "Software Quality & Testing",
          difficulty: "medium",
          stem: `A test suite caught ${defectsFound} defects before release and ${postRelease} defects slipped to production. Compute Defect Removal Efficiency (DRE%).`,
          correct: `${dre}%`,
          distractors: [`${Number(((postRelease / defectsFound) * 100).toFixed(1))}%`, `${defectsFound}%`, `${Number((100 - dre).toFixed(1))}%`],
          explanation: `DRE = ${defectsFound} / (${defectsFound} + ${postRelease}) × 100 = ${dre}%.`,
          rng,
        });
      }
      const models: [string, string][] = [
        ["Waterfall Model", "Sequential phase-by-phase progression suited when requirements are fixed and stable"],
        ["Agile / Scrum", "Short iterative sprints delivering working increments with continuous stakeholder feedback"],
        ["Spiral Model", "Risk-driven iterative cycles pairing prototyping with formal engineering evaluation"],
        ["Prototyping Model", "Building an early interactive mock-up to clarify ambiguous user requirements"],
      ];
      const pick = models[randInt(rng, 0, models.length - 1)];
      const others = models.filter((m) => m[0] !== pick[0]);
      return buildQuestion({
        topic: "SDLC Models",
        difficulty: "easy",
        stem: `Project specification #${randInt(rng, 100, 9999)}: Which SDLC approach best matches "${pick[1]}"?`,
        correct: pick[0],
        distractors: [others[0][0], others[1][0], others[2][0]],
        explanation: `${pick[0]} emphasizes ${pick[1].toLowerCase()}.`,
        rng,
      });
    }

    case "TCS 101": {
      const mode = template % 3;
      if (mode === 0) {
        const channels = randInt(rng, 4, 24);
        const bwKhz = randInt(rng, 4, 32);
        const totalKhz = channels * bwKhz;
        return buildQuestion({
          topic: "Multiplexing (FDM & TDM)",
          difficulty: "easy",
          stem: `Using Frequency Division Multiplexing (FDM) with zero guard bands, how much total bandwidth is required for ${channels} voice channels of ${bwKhz} kHz each?`,
          correct: `${totalKhz} kHz`,
          distractors: [`${channels + bwKhz} kHz`, `${totalKhz * 2} kHz`, `${bwKhz} kHz`],
          explanation: `${channels} × ${bwKhz} kHz = ${totalKhz} kHz.`,
          rng,
        });
      }
      if (mode === 1) {
        const bps = [2, 4, 5, 10, 20, 25, 50][randInt(rng, 0, 6)] * 1000;
        const bitMs = Number((1000 / bps).toFixed(4));
        return buildQuestion({
          topic: "Analog & Digital Signals",
          difficulty: "medium",
          stem: `A telecommunication channel transmits bits at R = ${bps.toLocaleString()} bps. What is the duration of 1 bit (in ms)?`,
          correct: `${bitMs} ms`,
          distractors: [`${(bitMs * 10).toFixed(2)} ms`, `${bps} ms`, `${(bitMs / 2).toFixed(4)} ms`],
          explanation: `Bit period T_b = 1 / R = 1000 / ${bps} = ${bitMs} ms.`,
          rng,
        });
      }
      const media: [string, string][] = [
        ["Optical Fiber", "Carries light pulses in glass/plastic core with highest bandwidth and EMI immunity"],
        ["Coaxial Cable", "Shielded central copper conductor reducing external noise compared to UTP"],
        ["Unshielded Twisted Pair (UTP)", "Low-cost twisted copper pairs cancelling crosstalk across short LAN spans"],
        ["Terrestrial Microwave", "Line-of-sight high-frequency radio relay using parabolic dish antennas"],
      ];
      const pick = media[randInt(rng, 0, media.length - 1)];
      const others = media.filter((m) => m[0] !== pick[0]);
      return buildQuestion({
        topic: "Transmission Media",
        difficulty: "easy",
        stem: `Telecom medium check #${randInt(rng, 100, 9999)}: Identify the medium that "${pick[1]}".`,
        correct: pick[0],
        distractors: [others[0][0], others[1][0], others[2][0]],
        explanation: `${pick[0]} matches this physical transmission characteristic.`,
        rng,
      });
    }

    case "TCS 102": {
      const mode = template % 3;
      if (mode === 0) {
        const bytes = randInt(rng, 2, 20) * 125;
        const mbps = [2, 4, 5, 8, 10][randInt(rng, 0, 4)];
        const hops = randInt(rng, 2, 5);
        const hopMs = (bytes * 8) / (mbps * 1000);
        const totalMs = Number((hopMs * hops).toFixed(2));
        return buildQuestion({
          topic: "Packet Switching & Store-and-Forward",
          difficulty: "hard",
          stem: `Ignoring propagation/queuing delay, a ${bytes}-byte packet traverses ${hops} identical ${mbps} Mbps links in store-and-forward mode. Total serialization time (ms)?`,
          correct: `${totalMs} ms`,
          distractors: [`${hopMs.toFixed(2)} ms`, `${(totalMs * 2).toFixed(2)} ms`, `${bytes} ms`],
          explanation: `One-hop L/R = (${bytes}×8)/(${mbps}×10³) = ${hopMs.toFixed(2)} ms × ${hops} hops = ${totalMs} ms.`,
          rng,
        });
      }
      if (mode === 1) {
        const users = randInt(rng, 4, 16);
        const pActive = 0.25;
        const expActive = Number((users * pActive).toFixed(2));
        return buildQuestion({
          topic: "Circuit vs Packet Switching",
          difficulty: "medium",
          stem: `Why can packet switching share one link among ${users} bursty users (each active ${pActive * 100}% of the time, E[active] = ${expActive}) better than circuit switching?`,
          correct: "Statistical multiplexing lets active senders dynamically share bandwidth instead of leaving idle dedicated circuits",
          distractors: [
            "Packet switching allocates one permanent idle physical wire per user",
            "Packet headers are discarded before switching decisions",
            "Circuit switching eliminates all setup phases completely",
          ],
          explanation: `Statistical multiplexing shares idle capacity whenever only ~${expActive} of ${users} users transmit at once.`,
          rng,
        });
      }
      const imp: [string, string][] = [
        ["Attenuation", "Progressive loss of signal power/amplitude with distance along the medium"],
        ["Thermal Noise", "Unavoidable random electron agitation proportional to absolute temperature and bandwidth"],
        ["Delay Distortion", "Different frequency components arriving at slightly different times across guided media"],
        ["Crosstalk", "Undesired inductive or capacitive coupling from an adjacent cable pair"],
      ];
      const pick = imp[randInt(rng, 0, imp.length - 1)];
      const others = imp.filter((x) => x[0] !== pick[0]);
      return buildQuestion({
        topic: "Transmission Impairments",
        difficulty: "medium",
        stem: `Signal audit #${randInt(rng, 100, 9999)}: Identify the impairment defined as "${pick[1]}".`,
        correct: pick[0],
        distractors: [others[0][0], others[1][0], others[2][0]],
        explanation: `${pick[0]} refers to ${pick[1].toLowerCase()}.`,
        rng,
      });
    }

    case "TCS 201": {
      const mode = template % 4;
      if (mode === 0) {
        const fmax = randInt(rng, 2, 120) * 400;
        const bits = randInt(rng, 4, 10);
        const bps = fmax * 2 * bits;
        return buildQuestion({
          topic: "Quantization & PCM",
          difficulty: "medium",
          stem: `An analog signal band-limited to ${fmax.toLocaleString()} Hz is Nyquist-sampled and quantized using ${bits} bits/sample. Compute PCM bit rate.`,
          correct: `${bps.toLocaleString()} bps`,
          distractors: [`${(fmax * bits).toLocaleString()} bps`, `${(bps / 2).toLocaleString()} bps`, `${(fmax * 2).toLocaleString()} bps`],
          explanation: `f_s = ${fmax * 2} Hz; Bit rate = f_s × ${bits} = ${bps.toLocaleString()} bps.`,
          rng,
        });
      }
      if (mode === 1) {
        const levels = [8, 16, 32, 64, 128, 256, 512, 1024][randInt(rng, 0, 7)];
        const bits = Math.round(Math.log2(levels));
        const snrDb = Number((6.02 * bits + 1.76).toFixed(2));
        return buildQuestion({
          topic: "Quantization & PCM",
          difficulty: "hard",
          stem: `Uniform PCM employs L = ${levels} discrete quantization levels (n = ${bits} bits). Estimate peak SQNR ≈ 6.02n + 1.76 dB.`,
          correct: `${snrDb} dB`,
          distractors: [`${Number((bits * 6.02).toFixed(2))} dB`, `${Number((snrDb / 2).toFixed(2))} dB`, `${Number((snrDb + 6.02).toFixed(2))} dB`],
          explanation: `6.02(${bits}) + 1.76 = ${snrDb} dB.`,
          rng,
        });
      }
      if (mode === 2) {
        const k = randInt(rng, 2, 60);
        const bw = k * 5;
        const cap = bw * 3; // SNR = 7 -> log2(8) = 3
        return buildQuestion({
          topic: "Channel Capacity (Shannon)",
          difficulty: "medium",
          stem: `With channel bandwidth ${bw} kHz and linear SNR = 7, what is the theoretical Shannon limit C = B·log₂(1 + SNR)?`,
          correct: `${cap} kbps`,
          distractors: [`${bw * 7} kbps`, `${bw * 2} kbps`, `${cap * 2} kbps`],
          explanation: `log₂(1 + 7) = 3, so C = ${bw} × 3 = ${cap} kbps.`,
          rng,
        });
      }
      const mtu = randInt(rng, 4, 15) * 100;
      const maxData = Math.floor((mtu - 20) / 8) * 8;
      return buildQuestion({
        topic: "IP Fragmentation",
        difficulty: "medium",
        stem: `With a 20-byte IPv4 header and link MTU = ${mtu} bytes, what is the maximum 8-byte-aligned payload per fragment?`,
        correct: `${maxData} bytes`,
        distractors: [`${mtu - 20} bytes`, `${mtu} bytes`, `${maxData + 8} bytes`],
        explanation: `IPv4 Fragment Offset uses 8-byte units: floor((${mtu} - 20)/8) × 8 = ${maxData} bytes.`,
        rng,
      });
    }

    case "TCS 203": {
      const mode = template % 4;
      if (mode === 0) {
        const vmax = randInt(rng, 10, 80);
        const vmin = randInt(rng, 1, vmax - 2);
        const modIdx = Number(((vmax - vmin) / (vmax + vmin)).toFixed(2));
        return buildQuestion({
          topic: "Modulation Systems",
          difficulty: "medium",
          stem: `An AM carrier envelope swings between V_max = ${vmax} V and V_min = ${vmin} V. Calculate the AM modulation index m.`,
          correct: `${modIdx}`,
          distractors: [`${Number(((vmax + vmin) / (vmax - vmin)).toFixed(2))}`, `${vmax - vmin}`, `${Number((vmin / vmax).toFixed(2))}`],
          explanation: `m = (V_max - V_min) / (V_max + V_min) = (${vmax - vmin}) / (${vmax + vmin}) = ${modIdx}.`,
          rng,
        });
      }
      if (mode === 1) {
        const freqMhz = randInt(rng, 2, 150) * 2;
        const lam = Number((300 / freqMhz).toFixed(3));
        return buildQuestion({
          topic: "Radio & EM Wave Propagation",
          difficulty: "medium",
          stem: `Compute the free-space wavelength λ of a ${freqMhz} MHz RF carrier (take c = 3.0 × 10⁸ m/s).`,
          correct: `${lam} m`,
          distractors: [`${Number((lam * 2).toFixed(3))} m`, `${freqMhz} m`, `${Number((lam / 10).toFixed(4))} m`],
          explanation: `λ = c/f = 300 / ${freqMhz} = ${lam} m.`,
          rng,
        });
      }
      if (mode === 2) {
        const deltaF = randInt(rng, 5, 75);
        const fm = randInt(rng, 2, 15);
        const bw = 2 * (deltaF + fm);
        return buildQuestion({
          topic: "Modulation Systems",
          difficulty: "hard",
          stem: `Using Carson's Rule (BW ≈ 2(Δf + f_m)), find FM transmission bandwidth when peak deviation Δf = ${deltaF} kHz and f_m = ${fm} kHz.`,
          correct: `${bw} kHz`,
          distractors: [`${deltaF + fm} kHz`, `${bw * 2} kHz`, `${2 * fm} kHz`],
          explanation: `BW = 2(${deltaF} + ${fm}) = ${bw} kHz.`,
          rng,
        });
      }
      const pTx = randInt(rng, 10, 45);
      const loss = randInt(rng, 3, 18);
      const rxGain = randInt(rng, 2, 14);
      const net = pTx - loss + rxGain;
      return buildQuestion({
        topic: "Transmission Link Budgets",
        difficulty: "medium",
        stem: `A wireless link transmits +${pTx} dBm, incurs ${loss} dB path/feeder loss, and enters a +${rxGain} dB gain amplifier. Net output power (dBm)?`,
        correct: `${net} dBm`,
        distractors: [`${pTx + loss + rxGain} dBm`, `${pTx - loss} dBm`, `${net + 6} dBm`],
        explanation: `${pTx} - ${loss} + ${rxGain} = ${net} dBm.`,
        rng,
      });
    }

    default: {
      // TCS 205: Data Communications & Enterprise Routing
      const mode = template % 4;
      if (mode === 0) {
        const prefix = randInt(rng, 18, 29);
        const oct3 = randInt(rng, 1, 240);
        const hosts = 2 ** (32 - prefix) - 2;
        return buildQuestion({
          topic: "IP Subnetting & Routing",
          difficulty: "hard",
          stem: `In ${courseCode}, how many usable host addresses exist in enterprise block 10.20.${oct3}.0/${prefix}?`,
          correct: `${hosts.toLocaleString()}`,
          distractors: [`${(hosts + 2).toLocaleString()}`, `${((hosts + 2) * 2 - 2).toLocaleString()}`, `${Math.max(2, hosts - 2).toLocaleString()}`],
          explanation: `Host bits h = 32 - ${prefix} = ${32 - prefix}; usable hosts = 2^h - 2 = ${hosts.toLocaleString()}.`,
          rng,
        });
      }
      if (mode === 1) {
        const mb = randInt(rng, 4, 150) * 5;
        const mbps = [8, 10, 20, 40, 50, 100][randInt(rng, 0, 5)];
        const secs = Number(((mb * 8) / mbps).toFixed(2));
        return buildQuestion({
          topic: "Data Throughput & Bandwidth",
          difficulty: "medium",
          stem: `Compute transmission serialization time for a ${mb} MB enterprise backup across a ${mbps} Mbps link.`,
          correct: `${secs} s`,
          distractors: [`${Number((mb / mbps).toFixed(2))} s`, `${Number((secs * 2).toFixed(2))} s`, `${Number((secs / 2).toFixed(2))} s`],
          explanation: `(${mb} × 8) Mb / ${mbps} Mbps = ${secs} s.`,
          rng,
        });
      }
      if (mode === 2) {
        const prefix = randInt(rng, 25, 30);
        const lastOct = 256 - 2 ** (32 - prefix);
        return buildQuestion({
          topic: "IP Subnet Design",
          difficulty: "medium",
          stem: `Express the dotted-decimal IPv4 subnet mask equivalent to CIDR prefix /${prefix} (${courseTitle}).`,
          correct: `255.255.255.${lastOct}`,
          distractors: [`255.255.255.${Math.max(0, lastOct - 64)}`, `255.255.${lastOct}.0`, `255.255.255.${255 - lastOct}`],
          explanation: `With ${32 - prefix} host bits, block size is ${2 ** (32 - prefix)}, giving 256 - ${2 ** (32 - prefix)} = ${lastOct}.`,
          rng,
        });
      }
      const prefix = randInt(rng, 17, 23);
      const oct2 = randInt(rng, 16, 120);
      return buildQuestion({
        topic: "Enterprise Routing & OSI",
        difficulty: "easy",
        stem: `On core router interface 172.${oct2}.0.0/${prefix}, how many subnet/network prefix bits are matched during longest-prefix forwarding?`,
        correct: `${prefix} bits`,
        distractors: [`${32 - prefix} bits`, "32 bits", "16 bits"],
        explanation: `/${prefix} matches the first ${prefix} network bits.`,
        rng,
      });
    }
  }
}

export function generateScopedMcm(
  courseCode: string,
  template: number,
  rng: () => number,
): GeneratedPayload {
  const contexts = [
    "a newsroom editorial desk",
    "a campus radio production crew",
    "an advertising agency pitch team",
    "a public relations crisis committee",
    "a community media NGO",
    "a documentary film production team",
    "a 200-level Mass Communication study group",
    "a faculty editorial board",
    "an investigative journalism unit",
    "a campus magazine committee",
    "a student media subcommittee",
    "a corporate communications team",
  ];
  const ctx = contexts[randInt(rng, 0, contexts.length - 1)];
  const mode = template % 8;

  // Mode 0: Types of Conflict (Dr. Ismail Olawale Lecture Notes)
  if (mode === 0) {
    const conflicts: [string, string, string, [string, string, string]][] = [
      [
        "Task Conflict",
        "members disagree on the headline angle, campaign objectives, or best strategic content for a project",
        "Task conflict concerns content, goals, or work procedures and can stimulate deeper thinking if managed well.",
        ["Relationship Conflict", "Structural Conflict", "Value Conflict"],
      ],
      [
        "Relationship Conflict",
        "interpersonal tensions erupt from hurt emotions, personality clashes, or miscommunication between colleagues",
        "Relationship conflict stems from emotions and personality clashes and usually reduces trust, cooperation, and morale.",
        ["Task Conflict", "Process Conflict", "Structural Conflict"],
      ],
      [
        "Process Conflict",
        "members argue over who should lead a segment, how tasks are divided, and which timeline to follow",
        "Process conflict centers on how work should be executed—roles, responsibilities, and timelines.",
        ["Value Conflict", "Task Conflict", "Relationship Conflict"],
      ],
      [
        "Value Conflict",
        "deeply held ethical convictions, cultural norms, or moral beliefs clash over whether to publish a sensitive story",
        "Value conflict arises from clashes in deeply held beliefs, ethics, or cultural values and is often intense to resolve.",
        ["Process Conflict", "Structural Conflict", "Task Conflict"],
      ],
      [
        "Structural Conflict",
        "friction is triggered by scarce studio equipment, unclear job descriptions, or rigid organizational hierarchy",
        "Structural conflict is caused by organizational factors such as limited resources, unclear roles, or hierarchy.",
        ["Relationship Conflict", "Value Conflict", "Task Conflict"],
      ],
      [
        "Task Conflict",
        "team members debate two competing editorial strategies to improve audience engagement",
        "Disagreements over goals, content, or strategic solutions reflect task conflict, which can enhance decision quality.",
        ["Relationship Conflict", "Value Conflict", "Process Conflict"],
      ],
      [
        "Process Conflict",
        "producers disagree on how editing duties and reporting shifts should be allocated across the week",
        "Disagreements about dividing work and assigning responsibilities are classic process conflict.",
        ["Task Conflict", "Relationship Conflict", "Structural Conflict"],
      ],
      [
        "Structural Conflict",
        "overlapping authority lines and inadequate budget allocations create recurring friction among sub-units",
        "Organizational resource constraints and ambiguous hierarchy produce structural conflict.",
        ["Value Conflict", "Relationship Conflict", "Process Conflict"],
      ],
    ];
    const [correct, scenario, exp, bad] = conflicts[randInt(rng, 0, conflicts.length - 1)];
    const stems = [
      `In ${ctx}, ${scenario}. Which type of conflict is occurring?`,
      `During a meeting of ${ctx}, ${scenario}. Classify this conflict:`,
      `Observing ${ctx}, you notice ${scenario}. This illustrates:`,
    ];
    return buildQuestion({
      topic: "Conflict in Group Communication",
      difficulty: "medium",
      stem: stems[randInt(rng, 0, stems.length - 1)],
      correct,
      distractors: bad,
      explanation: `${exp} (${courseCode})`,
      rng,
    });
  }

  // Mode 1: Thomas–Kilmann Conflict Management Styles
  if (mode === 1) {
    const styles: [string, string, string, [string, string, string]][] = [
      [
        "Avoiding",
        "the issue is trivial or emotions are too heated and need time to cool down, though ignoring it risks escalation",
        "Avoiding means withdrawing from conflict—useful for trivial issues or cooling off, but risks unresolved escalation.",
        ["Competing (Forcing)", "Collaborating (Problem-Solving)", "Compromising"],
      ],
      [
        "Accommodating (Yielding)",
        "preserving group harmony and interpersonal relationships matters far more than winning the minor point, despite risking resentment",
        "Accommodating yields to maintain relationships, though overuse can create resentment or power imbalance.",
        ["Competing (Forcing)", "Avoiding", "Collaborating (Problem-Solving)"],
      ],
      [
        "Competing (Forcing)",
        "an urgent broadcast deadline emergency or defense of core journalistic ethics demands decisive authority, even if cooperation suffers",
        "Competing relies on authority or persuasion to prevail—fitting emergencies or defending principles, though it can damage relationships.",
        ["Accommodating (Yielding)", "Avoiding", "Compromising"],
      ],
      [
        "Compromising",
        "both sides agree to give up part of their demands for a quick temporary fix, even though neither gets full satisfaction",
        "Compromising splits differences for quick temporary solutions, risking middle-ground outcomes that fully satisfy nobody.",
        ["Collaborating (Problem-Solving)", "Competing (Forcing)", "Avoiding"],
      ],
      [
        "Collaborating (Problem-Solving)",
        "members invest extra time working together to craft a creative win-win solution for a complex, long-term challenge",
        "Collaborating seeks win-win integration; it is best for complex long-term issues requiring commitment, though time-consuming.",
        ["Avoiding", "Accommodating (Yielding)", "Competing (Forcing)"],
      ],
    ];
    const [style, cue, exp, bad] = styles[randInt(rng, 0, styles.length - 1)];
    const stems = [
      `In ${ctx}, which Thomas–Kilmann conflict style applies when ${cue}?`,
      `When managing disagreement in ${ctx}, which style fits a situation where ${cue}?`,
      `Identify the Thomas–Kilmann conflict management style characterized in ${ctx} when ${cue}:`,
    ];
    return buildQuestion({
      topic: "Conflict Management (Thomas–Kilmann Model)",
      difficulty: "medium",
      stem: stems[randInt(rng, 0, stems.length - 1)],
      correct: style,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  // Mode 2: Member Types & How to Handle Them (Ismail Fatai Olawale, Dec 2025)
  if (mode === 2) {
    const askHandling = randInt(rng, 0, 1) === 1;
    const members: [string, string, string, [string, string, string], [string, string, string]][] = [
      [
        "The Leader (Coordinator)",
        "guides discussion, sets goals and direction, and influences decision-making across forming to performing",
        "Support leadership while encouraging inclusiveness, give respectful feedback, and share responsibility to prevent dominance",
        ["The Dominator", "The Self-Centered Member", "The Silent Member"],
        ["Allow them to silence dissenters unilaterally", "Withhold all feedback during meetings", "Eliminate shared responsibility completely"],
      ],
      [
        "The Dominator",
        "talks excessively, interrupts teammates, and imposes personal opinions onto the group",
        "Politely redirect conversation, set turn-taking ground rules, and invite quieter members to contribute",
        ["The Critic or Evaluator", "The Socializer (Harmonizer)", "The Idea Generator"],
        ["Let them speak uninterrupted to finish faster", "Delegate every task to them alone", "Cancel group discussions permanently"],
      ],
      [
        "The Silent or Withdrawn Member",
        "rarely speaks, avoids eye contact, and appears shy or anxious rather than lacking ideas",
        "Invite input with direct gentle questions, build a non-judgmental climate, and use pair or small-group discussions",
        ["The Aggressive Member", "The Dominator", "The Self-Centered Member"],
        ["Publicly reprimand them for staying quiet", "Ignore their presence throughout the project", "Force them to debate aggressively in front of everyone"],
      ],
      [
        "The Aggressive or Argumentative Member",
        "frequently disagrees using hostile, confrontational language and challenges peers personally",
        "Acknowledge emotions without endorsing hostility, refocus discussion on issues instead of personalities, and apply conflict strategies",
        ["The Socializer (Harmonizer)", "The Silent Member", "The Idea Generator"],
        ["Respond with personal insults to assert control", "Endorse their hostile tone as passion", "Avoid addressing the issue forever"],
      ],
      [
        "The Idea Generator (Creative Member)",
        "produces numerous innovative possibilities that boost problem-solving and creativity",
        "Encourage creativity, help refine and evaluate proposals, and balance creative ideas with practicality",
        ["The Critic or Evaluator", "The Dominator", "The Self-Centered Member"],
        ["Dismiss novel suggestions before discussion", "Restrict them to rigid routine paperwork only", "Prevent brainstorming during Step 3"],
      ],
      [
        "The Critic or Evaluator",
        "questions assumptions, highlights weaknesses, relies on logic and evidence, and guards against groupthink",
        "Appreciate critical thinking, curb excessive negativity, and pair criticism with solution-building",
        ["The Socializer (Harmonizer)", "The Silent Member", "The Dominator"],
        ["Ban all questioning to preserve artificial unity", "Label them disloyal for pointing out flaws", "Skip evaluating consequences in decision-making"],
      ],
      [
        "The Socializer (Harmonizer)",
        "promotes harmony, mediates disagreements, and encourages inclusive participation as a maintenance role",
        "Use them as mediators, keep attention focused on core tasks, and appreciate their emotional intelligence",
        ["The Aggressive Member", "The Self-Centered Member", "The Dominator"],
        ["Discourage relationship maintenance as off-topic", "Exclude them from conflict mediation", "Replace task goals entirely with socializing"],
      ],
      [
        "The Self-Centered Member",
        "focuses on personal gain, seeks attention, and disregards shared group objectives",
        "Reinforce shared objectives, limit disruptive behavior, and assign clearly structured roles",
        ["The Idea Generator", "The Leader (Coordinator)", "The Socializer (Harmonizer)"],
        ["Reward attention-seeking with extra personal spotlight", "Remove role accountability altogether", "Abandon shared goals to suit one individual"],
      ],
    ];
    const [mName, traits, handle, wrongNames, wrongHandles] = members[randInt(rng, 0, members.length - 1)];
    if (askHandling) {
      return buildQuestion({
        topic: "Group Roles & Member Types",
        difficulty: "medium",
        stem: `In ${ctx}, how should the group constructively handle "${mName}"?`,
        correct: handle,
        distractors: wrongHandles,
        explanation: `Per UIL-MCM 201 lecture notes on ${mName}: ${handle.toLowerCase()}.`,
        rng,
      });
    }
    return buildQuestion({
      topic: "Group Roles & Member Types",
      difficulty: "easy",
      stem: `Within ${ctx}, a participant who ${traits} exemplifies which member type?`,
      correct: mName,
      distractors: wrongNames,
      explanation: `${mName} is characterized by someone who ${traits}.`,
      rng,
    });
  }

  // Mode 3: Group Formation & Development Models (Tuckman, Wheelan, Fisher, Tubbs, McGrath, Gersick)
  if (mode === 3) {
    const stages: [string, string, string, [string, string, string], string][] = [
      ["Tuckman's Stages", "Forming", "members introduce themselves, explore group purpose, and experience uncertainty over unclear roles and leadership", ["Storming", "Norming", "Performing"], "Forming is Tuckman's initial orientation stage marked by uncertainty, first impressions, and unclear roles."],
      ["Tuckman's Stages", "Storming", "members assert opinions, compete for roles, and challenge authority or leadership structure", ["Forming", "Norming", "Adjourning"], "Storming involves power struggles, negotiation, and managing conflict tolerances."],
      ["Tuckman's Stages", "Norming", "members agree on rules, establish norms, accept roles, and deepen trust and cooperation", ["Forming", "Storming", "Adjourning"], "Norming builds group cohesion, effective communication patterns, and role acceptance."],
      ["Tuckman's Stages", "Performing", "roles are clearly defined, conflict is managed constructively, and the group achieves high productivity", ["Forming", "Storming", "Norming"], "Performing is when a Tuckman group becomes fully functional, cohesive, and highly productive."],
      ["Tuckman's Stages", "Adjourning", "tasks conclude, members reflect on accomplishments, and the group formally and emotionally disbands", ["Norming", "Performing", "Storming"], "Adjourning marks task completion and separation (sometimes omitted in ongoing groups)."],
      ["Wheelan's IMGD", "Stage 1: Dependency and Inclusion", "members seek acceptance and safety, communicate cautiously, and rely heavily on central leadership", ["Stage 2: Counter-dependency and Fight", "Stage 3: Trust and Structure", "Stage 4: Productivity and Work"], "Wheelan's Stage 1 parallels cautious inclusion and dependence on leader direction."],
      ["Wheelan's IMGD", "Stage 2: Counter-dependency and Fight", "members challenge authority and roles explicitly, generating tension and power struggles", ["Stage 1: Dependency and Inclusion", "Stage 4: Productivity and Work", "Stage 5: Termination"], "Wheelan's Stage 2 surfaces explicit conflict as members negotiate authority and autonomy."],
      ["Wheelan's IMGD", "Stage 3: Trust and Structure", "norms solidify, cooperation rises, and roles become clearly structured", ["Stage 1: Dependency and Inclusion", "Stage 2: Counter-dependency and Fight", "Stage 5: Termination"], "Stage 3 establishes psychological safety, trust, and clear role structure."],
      ["Wheelan's IMGD", "Stage 4: Productivity and Work", "high cohesion and efficient communication prevail, achieving true high performance on task goals", ["Stage 1: Dependency and Inclusion", "Stage 2: Counter-dependency and Fight", "Stage 3: Trust and Structure"], "Wheelan emphasizes that only Stage 4 achieves true high performance."],
      ["Fisher's Model", "Emergence", "heated debate subsides and consensus begins taking shape around a preferred solution", ["Orientation", "Conflict", "Reinforcement"], "Fisher's 4 phases are Orientation, Conflict, Emergence, and Reinforcement."],
      ["Fisher's Model", "Reinforcement", "members rally behind the selected decision and commit to acting on it", ["Orientation", "Conflict", "Emergence"], "Reinforcement is the final phase of Fisher's Decision Emergence model."],
      ["McGrath's TIP Theory", "Problem-solving activities", "members focus on resolving technical hurdles and generating solutions within a non-linear workflow", ["Inception activities", "Conflict resolution activities", "Execution activities"], "McGrath's 4 modes are Inception, Problem-solving, Conflict resolution, and Execution."],
    ];
    const [modelTopic, ans, desc, bad, exp] = stages[randInt(rng, 0, stages.length - 1)];
    return buildQuestion({
      topic: "Group Formation & Development Models",
      difficulty: "medium",
      stem: `In ${ctx} (${modelTopic}), which stage/phase occurs when ${desc}?`,
      correct: ans,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  // Mode 4: Types of Groups & Communication Channels/Networks
  if (mode === 4) {
    const isGroupType = randInt(rng, 0, 1) === 0;
    if (isGroupType) {
      const groupTypes: [string, string, [string, string, string], string][] = [
        ["Primary Groups", "small, long-term circles with close personal ties and strong emotional bonds (e.g., family or close friends)", ["Secondary Groups", "Task Groups", "Formal Groups"], "Primary groups (Tubbs & Moss, 2008) satisfy social and emotional needs over the long term."],
        ["Secondary Groups", "larger, more impersonal task-oriented collectives such as workplace committees or project teams", ["Primary Groups", "Self-help Groups", "Informal Groups"], "Secondary groups (Beebe & Masterson, 2015) are larger, less intimate, and goal-focused."],
        ["Formal Groups", "organizationally created units with clearly defined membership, hierarchy, and official objectives", ["Informal Groups", "Primary Groups", "Self-help Groups"], "Formal groups (Gamble & Gamble, 2013) have explicit organizational roles and goals."],
        ["Informal Groups", "natural social circles formed spontaneously around shared interests or friendships inside or outside organizations", ["Formal Groups", "Task Groups", "Learning Groups"], "Informal groups emerge naturally through personal interaction rather than official decree."],
        ["Task Groups", "ad-hoc teams created to solve a specific problem or complete a single assignment before disbanding", ["Primary Groups", "Self-help Groups", "Informal Groups"], "Task groups focus on a specific objective and typically disband once completed."],
        ["Learning Groups", "study groups or workshops formed specifically to acquire knowledge or build shared skills", ["Task Groups", "Primary Groups", "Self-help Groups"], "Learning groups center on knowledge acquisition and skill development."],
        ["Self-help or Support Groups", "peer collectives sharing common challenges or experiences to offer mutual encouragement and support", ["Formal Groups", "Task Groups", "Secondary Groups"], "Self-help/support groups provide mutual emotional and practical support around shared challenges."],
      ];
      const [gType, desc, bad, exp] = groupTypes[randInt(rng, 0, groupTypes.length - 1)];
      const stems = [
        `In communication studies, ${desc} are classified as:`,
        `While studying groups alongside ${ctx}, which category covers ${desc}?`,
        `Identify the group classification defined as ${desc}:`,
      ];
      return buildQuestion({
        topic: "Types of Groups",
        difficulty: "easy",
        stem: stems[randInt(rng, 0, stems.length - 1)],
        correct: gType,
        distractors: bad,
        explanation: exp,
        rng,
      });
    }

    const channels: [string, string, [string, string, string], string][] = [
      ["Face-to-Face Communication", "allows immediate verbal feedback and rich nonverbal cues that strengthen cohesion", ["Virtual Communication", "Formal Communication Channels", "Centralized Networks"], "Face-to-face interaction provides immediate feedback and full nonverbal cues."],
      ["Virtual Communication", "relies on online meetings, emails, and messaging platforms to collaborate across distances", ["Face-to-Face Communication", "Informal Grapevine", "Primary Bonding"], "Virtual communication connects distributed members via digital media."],
      ["Formal Communication Channels", "follows organizational hierarchy, official agendas, and institutional protocols", ["Informal Communication Channels", "Fantasy Themes", "Self-help Networks"], "Formal channels follow established structural protocols and reporting lines."],
      ["Informal Communication Channels", "involves casual spontaneous exchanges that foster social bonding and boost team morale", ["Formal Communication Channels", "Expert Decision Rules", "Centralized Gatekeeping"], "Informal channels build morale and interpersonal trust outside rigid protocols."],
      ["Decentralized Communication Network", "encourages open discussion where all members exchange messages relatively equally", ["Centralized Communication Network", "Muted Group Channel", "Unidirectional Broadcast"], "Decentralized networks distribute information openly across members, often improving satisfaction."],
    ];
    const [ch, desc, bad, exp] = channels[randInt(rng, 0, channels.length - 1)];
    return buildQuestion({
      topic: "How Groups Communicate",
      difficulty: "easy",
      stem: `In ${ctx}, which communication mode or pattern ${desc}?`,
      correct: ch,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  // Mode 5: Theories & Scholars
  if (mode === 5) {
    const theories: [string, string, [string, string, string], string][] = [
      ["Systems Theory", "treats a group as an open system of interdependent inputs, processes, and outputs where changing one part affects the whole", ["Functional Theory", "Muted Group Theory", "Symbolic Convergence Theory"], "Systems Theory emphasizes interdependence among inputs, communication processes, and outputs."],
      ["Functional Theory", "evaluates group communication by how well it performs problem analysis, goal setting, alternative evaluation, and optimal selection", ["Systems Theory", "Structuration Theory", "Symbolic Convergence Theory"], "Functional Theory links communication quality directly to decision-making functions."],
      ["Symbolic Convergence Theory (Ernest Bormann)", "explains how shared narratives and 'fantasy themes' build a common consciousness and sense of 'we'", ["Structuration Theory (Anthony Giddens)", "Systems Theory", "Punctuated Equilibrium (Connie Gersick)"], "Bormann's SCT shows how shared stories create cohesion and group identity."],
      ["Structuration Theory (Anthony Giddens)", "argues that group communication both creates and is constrained by social norms and rules", ["Symbolic Convergence Theory (Ernest Bormann)", "Functional Theory", "TIP Theory (Joseph McGrath)"], "Giddens' Structuration Theory explains the mutual shaping of rules/resources and communication."],
      ["Poole's Multiple Sequence Model", "rejects strictly linear phase models in favor of task, relational, and topical tracks interrupted by breakpoints", ["Fisher's Model", "Tubbs' Theory", "Tuckman's Stage Model"], "Poole accommodates complexity and nondeterminism through parallel tracks and breakpoints."],
      ["Muted Group Theory", "explains how dominant language, status, or cultural norms can silence or marginalize certain voices in a group", ["Symbolic Convergence Theory", "Functional Leadership Model", "Systems Theory"], "Muted Group Theory highlights power asymmetries that silence marginalized group members."],
      ["Groupthink (Janis, 1982)", "occurs when excessive pressure for consensus and unanimity suppresses critical evaluation and dissenting viewpoints", ["Symbolic Convergence", "Decentralization", "Functional Leadership"], "Janis warned against groupthink; critical evaluators help groups avoid flawed decisions."],
    ];
    const [th, desc, bad, exp] = theories[randInt(rng, 0, theories.length - 1)];
    return buildQuestion({
      topic: "Theoretical Paradigms & Models",
      difficulty: "medium",
      stem: `When analyzing ${ctx}, which theoretical concept ${desc}?`,
      correct: th,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  // Mode 6: Decision Rules & 6-Step Problem-Solving Model
  if (mode === 6) {
    if (randInt(rng, 0, 1) === 0) {
      const rules: [string, string, [string, string, string], string][] = [
        ["Consensus Decision-Making", "all members must agree to or support the final decision, yielding high commitment despite taking longer", ["Majority Rule", "Expert Decision Rule", "Autocratic Decree"], "Consensus maximizes commitment and unity but can be time-consuming or risk groupthink."],
        ["Majority Rule", "more than half of voting members approve a motion, making it fast and democratic for large or time-sensitive groups", ["Consensus Decision-Making", "Expert Decision Rule", "Accommodating Style"], "Majority rule (>50%) is fast and clear, though minority dissenters may feel ignored."],
        ["Expert Decision Rule", "the member with the highest specialized knowledge makes the choice, ideal for technical accuracy when speed matters", ["Majority Rule", "Consensus Decision-Making", "Avoiding Style"], "Expert rule respects competence on technical matters, though others may feel excluded."],
      ];
      const [rule, desc, bad, exp] = rules[randInt(rng, 0, rules.length - 1)];
      return buildQuestion({
        topic: "Decision Making & Decision Rules",
        difficulty: "easy",
        stem: `In ${ctx}, which decision rule operates when ${desc}?`,
        correct: rule,
        distractors: bad,
        explanation: exp,
        rng,
      });
    }

    const steps: [string, string, [string, string, string], string][] = [
      ["Step 1: Identify and Define the Problem", "members clarify symptoms versus root causes and align on what the real issue is", ["Step 3: Generate Possible Solutions", "Step 5: Implement the Solution", "Step 6: Follow-Up and Evaluate Results"], "Problem solving begins by distinguishing symptoms from root causes and aligning group understanding."],
      ["Step 2: Analyze the Problem", "members gather relevant information, opinions, data, and contributing factors", ["Step 1: Identify and Define the Problem", "Step 4: Evaluate and Select the Best Solution", "Step 5: Implement the Solution"], "Step 2 gathers evidence and analyzes contributing factors before brainstorming solutions."],
      ["Step 3: Generate Possible Solutions", "the group brainstorms freely without premature judgment, welcoming creative and diverse viewpoints", ["Step 2: Analyze the Problem", "Step 4: Evaluate and Select the Best Solution", "Step 6: Follow-Up and Evaluate Results"], "Step 3 separates idea generation from evaluation to avoid stifling creativity."],
      ["Step 4: Evaluate and Select the Best Solution", "members weigh feasibility, risks, and consequences and apply consensus, majority, or expert decision rules", ["Step 1: Identify and Define the Problem", "Step 3: Generate Possible Solutions", "Step 5: Implement the Solution"], "Step 4 evaluates candidate options against feasibility and risks using a chosen decision rule."],
      ["Step 5: Implement the Solution", "members assign clear responsibilities, timelines, and resources while communicating clearly across the team", ["Step 2: Analyze the Problem", "Step 3: Generate Possible Solutions", "Step 6: Follow-Up and Evaluate Results"], "Step 5 operationalizes the chosen decision with owners, deadlines, and resources."],
      ["Step 6: Follow-Up and Evaluate Results", "the group monitors ongoing progress and makes necessary modifications if outcomes fall short", ["Step 1: Identify and Define the Problem", "Step 3: Generate Possible Solutions", "Step 4: Evaluate and Select the Best Solution"], "Step 6 closes the feedback loop by tracking implementation outcomes."],
    ];
    const [step, desc, bad, exp] = steps[randInt(rng, 0, steps.length - 1)];
    return buildQuestion({
      topic: "Group Problem Solving",
      difficulty: "medium",
      stem: `During group problem solving in ${ctx}, which step occurs when ${desc}?`,
      correct: step,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  // Mode 7: Skills, Noise/Barriers, Virtual & Cultural Dynamics
  const misc: [string, string, string, [string, string, string], string][] = [
    ["Elements & Structure of Group Communication", "Semantic noise", "specialized jargon or ambiguous wording causes members to interpret the same message differently", ["Physical noise", "Centralized hubbing", "Synchronous feedback"], "Semantic noise arises from language ambiguity, jargon, or differing word interpretations."],
    ["Elements & Structure of Group Communication", "Psychological noise", "prejudice, anxiety, or defensive emotional states distort how a listener interprets group remarks", ["Physical noise", "Channel bandwidth", "Decentralized structure"], "Psychological barriers involve internal mental distractions, anxiety, or biases."],
    ["Elements & Structure of Group Communication", "Physical noise", "loud studio construction or poor microphone audio disrupts message reception during a meeting", ["Semantic noise", "Cultural noise", "Psychological noise"], "Physical noise consists of external environmental or technical interference."],
    ["Communication Skills for Groups", "Open and probing questioning", "asking thoughtful follow-up questions deepens discussion and draws out fuller reasoning from teammates", ["Competing force", "Closed monologue", "Avoiding withdrawal"], "Questioning skills (open, probing, follow-up) deepen group inquiry and participation."],
    ["Communication Skills for Groups", "Monitoring and evaluation", "conducting periodic check-ins, controlling the agenda, keeping time, and reflecting on group performance", ["Storming", "Muted silencing", "Semantic distortion"], "Monitoring and evaluation ensure agendas stay on track and dysfunctions are diagnosed early."],
    ["Virtual & Mediated Group Communication", "Asynchronous mediated communication", "distributed members coordinate via email threads and shared discussion boards across different time zones", ["Face-to-face proxemics", "Synchronous video conferencing", "Primary emotional bonding"], "Asynchronous tools (email, boards) allow participation at different times without live presence."],
    ["Cultural & Diversity Issues", "High vs low power distance", "cultural norms govern whether junior members feel comfortable questioning senior leaders directly", ["Trophic transfer", "Physical noise", "Tuckman adjourning"], "Power distance shapes hierarchy expectations and willingness to challenge authority in intercultural groups."],
    ["Leadership, Power & Influence", "Emergent leadership", "an individual gradually earns influence and coordinates group direction through competence without formal appointment", ["Appointed leadership", "Structural conflict", "Muted group silencing"], "Leadership in groups can be formally appointed or organically emergent from interaction."],
  ];
  const [topic, correct, scenario, bad, exp] = misc[randInt(rng, 0, misc.length - 1)];
  return buildQuestion({
    topic,
    difficulty: "medium",
    stem: `In ${ctx}, identify the concept illustrated when ${scenario}:`,
    correct,
    distractors: bad,
    explanation: exp,
    rng,
  });
}
