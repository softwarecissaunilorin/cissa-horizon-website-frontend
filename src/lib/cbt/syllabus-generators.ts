import type { Difficulty } from "@/lib/cbt/types";

export interface GeneratedPayload {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function buildQuestion(params: {
  topic: string;
  difficulty: Difficulty;
  stem: string;
  correct: string;
  distractors: [string, string, string];
  explanation: string;
  rng: () => number;
}): GeneratedPayload {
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

  return {
    topic: params.topic,
    difficulty: params.difficulty,
    stem: params.stem.trim(),
    options: shuffled,
    correctIndex: indices.indexOf(0) as 0 | 1 | 2 | 3,
    explanation: params.explanation,
  };
}

/** Syllabus-accurate conceptual banks extracted from Unilorin lecture notes & study guides. */
export const SYLLABUS_CONCEPTS: Record<
  string,
  { topic: string; q: string; ok: string; bad: [string, string, string]; exp: string }[]
> = {
  "CSC 102": [
    {
      topic: "Operating Systems",
      q: "Why is an operating system referred to as the infrastructure software component of a computer?",
      ok: "It manages hardware and software resources and maintains balance between them",
      bad: ["It compiles high-level code into Java bytecode", "It physically powers the motherboard", "It replaces secondary storage"],
      exp: "Per CSC 102/112 Lecture Note 1, the OS manages all hardware and software resources.",
    },
    {
      topic: "OS Objectives",
      q: "Which of the following is a primary objective of an Operating System?",
      ok: "Hide hardware details by creating abstraction and allocate resources to processes",
      bad: ["Design printed circuit boards", "Eliminate RAM from CPU scheduling", "Prevent user interfaces from running"],
      exp: "OS objectives include hardware abstraction, resource allocation, and providing a user interface.",
    },
    {
      topic: "OS Types",
      q: "Which operating system type guarantees deterministic response within strict timing deadlines?",
      ok: "Real-Time Operating System (RTOS)",
      bad: ["Batch Processing OS", "Single-user standalone OS", "Offline Spooler"],
      exp: "An RTOS responds to external events within guaranteed time constraints.",
    },
    {
      topic: "Process Management",
      q: "Which OS scheduler selects which ready process in main memory gets the CPU next?",
      ok: "Short-term (CPU) scheduler",
      bad: ["Long-term job spooler", "Disk formatter", "BIOS bootloader"],
      exp: "The short-term scheduler dispatches ready processes to the CPU.",
    },
    {
      topic: "Memory Management",
      q: "In paging, fixed-size blocks of logical memory are called ____ while physical memory blocks are called ____.",
      ok: "Pages; Frames",
      bad: ["Segments; Sectors", "Clusters; Blocks", "Tracks; Registers"],
      exp: "Logical memory is divided into pages and physical RAM into equal-sized frames.",
    },
  ],
  "CSC 202": [
    {
      topic: "Computer Hardware",
      q: "Which internal component is regarded as the backbone of a computer system, interconnecting CPU, RAM, and peripherals?",
      ok: "Motherboard",
      bad: ["RAM", "GPU", "Power Supply Unit"],
      exp: "UIL-CSC 202 Study Guide identifies the motherboard as the system's backbone.",
    },
    {
      topic: "Power Supply",
      q: "What is the primary function of a Power Supply Unit (PSU) in a desktop computer?",
      ok: "Convert alternating current (AC) from mains into regulated direct current (DC)",
      bad: ["Store BIOS firmware permanently", "Process arithmetic instructions", "Cool the CPU heatsink passively"],
      exp: "PSUs convert AC mains voltage into regulated DC rails (+3.3V, +5V, +12V).",
    },
    {
      topic: "ROM & Firmware",
      q: "How do EEPROM and Flash memory differ in how they erase stored data?",
      ok: "EEPROM erases byte-by-byte, whereas Flash erases block-by-block",
      bad: ["EEPROM requires UV light for 10 minutes", "Flash is volatile while EEPROM is magnetic", "EEPROM can only be written once"],
      exp: "Per UIL-CSC 202 Manual, EEPROM supports byte-level erasure while Flash erases in blocks.",
    },
    {
      topic: "Cache Hierarchy",
      q: "Which CPU cache level is smallest, fastest, and typically located directly inside each processor core?",
      ok: "L1 Cache",
      bad: ["L3 Cache", "Swap Partition", "Optical Buffer"],
      exp: "L1 cache sits closest to execution units inside each core, followed by L2 and shared L3.",
    },
    {
      topic: "Volatile vs Non-Volatile",
      q: "Which memory loses all its contents immediately when electrical power is switched off?",
      ok: "RAM (Random Access Memory)",
      bad: ["ROM", "SSD", "HDD"],
      exp: "RAM is volatile primary memory; ROM, SSD, and HDD retain data without power.",
    },
  ],
  "COS 202": [
    {
      topic: "Object-Oriented Programming",
      q: "In Java OOP, which mechanism allows a subclass reference to invoke an overridden method via a superclass variable?",
      ok: "Runtime polymorphism (dynamic method dispatch)",
      bad: ["Static final binding", "Operator overloading", "Preprocessor macro expansion"],
      exp: "Dynamic dispatch resolves overridden methods at runtime based on the actual object type.",
    },
    {
      topic: "Abstraction",
      q: "How does a Java interface differ from an abstract class?",
      ok: "A class can implement multiple interfaces, whereas it can extend only one abstract class",
      bad: ["Interfaces can have private instance state fields", "Abstract classes cannot declare methods", "Interfaces cannot be implemented by concrete classes"],
      exp: "Java supports single class inheritance but multiple interface implementation.",
    },
    {
      topic: "Linear Data Structures",
      q: "In Java Collections, how does an ArrayList differ from a LinkedList during random index access get(i)?",
      ok: "ArrayList supports O(1) constant-time direct array indexing, whereas LinkedList requires O(n) sequential traversal",
      bad: ["LinkedList stores elements in contiguous CPU cache lines with O(1) lookup", "ArrayList cannot resize dynamically", "LinkedList forbids duplicate elements"],
      exp: "ArrayList wraps a resizable contiguous array enabling O(1) index lookup.",
    },
    {
      topic: "Exception Handling",
      q: "In a Java try-catch-finally construct, when does the finally block execute?",
      ok: "Always after try/catch completes, whether an exception was thrown or not",
      bad: ["Only when no exception occurs", "Only when a checked exception is caught", "Before the try block starts"],
      exp: "The finally block runs reliably for resource cleanup regardless of exceptions.",
    },
    {
      topic: "Algorithms & Java API",
      q: "Which Java Collections interface guarantees unique elements with no duplicates?",
      ok: "Set",
      bad: ["List", "Queue", "Stack"],
      exp: "A Set models a mathematical set and rejects duplicate elements.",
    },
  ],
  "CSC 206": [
    {
      topic: "XML & Markup",
      q: "What is the key difference between XML and HTML?",
      ok: "XML describes and transports structured data with custom tags, whereas HTML displays data with predefined tags",
      bad: ["XML compiles directly into x86 machine code", "HTML requires XSLT to render text", "XML is strictly for audio streaming"],
      exp: "Per CSC 206 Module 3, XML focuses on data structure/transport while HTML focuses on presentation.",
    },
    {
      topic: "E-Commerce Models",
      q: "A wholesale supplier selling raw components through an online portal directly to another company exemplifies which e-commerce model?",
      ok: "B2B (Business-to-Business)",
      bad: ["C2C (Consumer-to-Consumer)", "B2C (Business-to-Consumer)", "G2C (Government-to-Citizen)"],
      exp: "Transactions between two businesses over the internet are B2B e-commerce.",
    },
    {
      topic: "DHTML & Scripting",
      q: "Which combination of technologies forms Dynamic HTML (DHTML) for interactive web pages?",
      ok: "HTML, CSS, client-side scripting (JavaScript), and the DOM",
      bad: ["SQL, Assembly, and FTP", "XML, BIOS, and SMTP", "C++, Fortran, and Telnet"],
      exp: "DHTML combines HTML, CSS, JavaScript, and DOM manipulation.",
    },
  ],
  "IFT 101": [
    {
      topic: "Data, Information & Knowledge",
      q: "How do data, information, and knowledge relate in an Information System?",
      ok: "Raw facts (data) are processed into meaningful context (information), which informs judgment/action (knowledge)",
      bad: ["Knowledge is raw unformatted sensor noise", "Data and knowledge are identical", "Information precedes data collection"],
      exp: "Per UIL-IFT 101, data → information → knowledge reflects increasing structure and meaning.",
    },
    {
      topic: "Information Systems",
      q: "Which five components typically constitute a computer-based Information System?",
      ok: "Hardware, software, data, procedures, and people",
      bad: ["RAM, monitor, mouse, printer, and modem", "HTML, CSS, SQL, XML, and DNS", "Routers, cables, hubs, switches, and batteries"],
      exp: "Information systems integrate hardware, software, data, procedures, and people.",
    },
  ],
  "IFT 102": [
    {
      topic: "Visual Basic IDE",
      q: "In Visual Basic (VB), what is the role of a Form?",
      ok: "It serves as the graphical window container on which UI controls are placed",
      bad: ["It compiles SQL queries into binary", "It replaces the operating system kernel", "It acts solely as a network firewall"],
      exp: "Per IFT 102 Week 4, Forms are the visual windows hosting buttons, labels, and textboxes.",
    },
    {
      topic: "VB Variables & Data Types",
      q: "Which keyword is used in Visual Basic to declare a local variable?",
      ok: "Dim",
      bad: ["Let*", "Malloc", "Struct"],
      exp: "Visual Basic declares variables using `Dim variableName As DataType`.",
    },
    {
      topic: "VB Control Structures",
      q: "Which Visual Basic loop checks its condition BEFORE executing the loop body and repeats while True?",
      ok: "Do While ... Loop",
      bad: ["Select Case ... End Select", "With ... End With", "Dim ... As"],
      exp: "`Do While ... Loop` tests the condition at entry before running the block.",
    },
  ],
  "IFT 203": [
    {
      topic: "CSS Selectors",
      q: "In CSS, how does an ID selector (#header) differ from a Class selector (.card)?",
      ok: "An ID targets a single unique element, whereas a class can be reused across multiple elements",
      bad: ["Classes only work inside inline style attributes", "IDs cannot style background colors", "Classes override browser defaults only in HTML4"],
      exp: "Per 005CSSimp notes, id (#) is unique per page while class (.) groups multiple elements.",
    },
    {
      topic: "JavaScript & DOM",
      q: "In web development, what is JavaScript primarily executed for on the client side?",
      ok: "Adding interactivity, validating forms, and manipulating the DOM in the browser",
      bad: ["Formatting hard disk partitions", "Replacing DNS root servers", "Manufacturing fiber-optic cables"],
      exp: "Per JS Notes, JavaScript runs in browsers to validate forms, detect events, and update the DOM.",
    },
    {
      topic: "Event Propagation & DOM Flow",
      q: "In W3C DOM event propagation, how does event capturing differ from event bubbling?",
      ok: "Capturing descends from the outer document root down to the target element; bubbling ascends from the target back up",
      bad: ["Bubbling cancels all listeners automatically", "Capturing occurs only for keyboard errors", "Both execute strictly on separate OS threads"],
      exp: "Standard DOM propagation runs Capture phase (root → target), Target phase, then Bubble phase (target → root).",
    },
  ],
  "IFT 205": [
    {
      topic: "IT Fundamentals",
      q: "Which component of Information Technology converts human-readable input into machine-processable binary signals?",
      ok: "Input devices and encoders",
      bad: ["Output plotters", "Cooling fans", "Uninterruptible Power Supplies"],
      exp: "Input peripherals translate user actions/data into binary signals for CPU processing.",
    },
  ],
  "IFT 211": [
    {
      topic: "Digital Logic Design",
      q: "What is the primary purpose of a Karnaugh Map (K-map) in digital logic design?",
      ok: "Visually simplify Boolean expressions to minimize logic gates",
      bad: ["Measure CPU clock jitter", "Convert IPv4 packets into frames", "Allocate virtual memory pages"],
      exp: "K-maps group adjacent minterms to derive minimal sum-of-products or product-of-sums forms.",
    },
    {
      topic: "Combinational vs Sequential",
      q: "What distinguishes a sequential logic circuit (e.g., flip-flop) from a combinational circuit?",
      ok: "Its output depends on both current inputs and stored previous states (memory)",
      bad: ["It uses no logic gates", "It has only one input wire", "It cannot operate with a clock signal"],
      exp: "Sequential circuits incorporate memory elements so past state affects present output.",
    },
  ],
  "LIS 201": [
    {
      topic: "Knowledge Management",
      q: "In Knowledge Management (KM), how does tacit knowledge differ from explicit knowledge?",
      ok: "Tacit knowledge is personal, experience-based, and hard to codify; explicit knowledge is documented and easily shared",
      bad: ["Explicit knowledge cannot be written down", "Tacit knowledge exists only in relational databases", "Both terms refer exclusively to library shelves"],
      exp: "Per LIS 201, explicit knowledge is codified in manuals/databases while tacit knowledge resides in human expertise.",
    },
    {
      topic: "KM Models",
      q: "In Nonaka and Takeuchi's SECI model of knowledge creation, what are the four conversion modes?",
      ok: "Socialization, Externalization, Combination, and Internalization",
      bad: ["Storage, Encryption, Indexing, and Caching", "Acquisition, Deletion, Archiving, and Printing", "Cataloguing, Binding, Shelving, and Lending"],
      exp: "SECI stands for Socialization, Externalization, Combination, and Internalization.",
    },
  ],
  "LIS 213": [
    {
      topic: "Bibliographical Sources",
      q: "What is the primary purpose of a bibliography in library and information services?",
      ok: "Provide a systematic, organized list of information sources (books, articles, reports) for identification and retrieval",
      bad: ["Encrypt user circulation passwords", "Replace physical bookbindings", "Calculate ISP bandwidth charges"],
      exp: "Per LIS 213 notes, a bibliography systematically lists and describes documents for discovery.",
    },
    {
      topic: "Types of Bibliography",
      q: "Which type of bibliography lists all publications produced within a specific country or about that country?",
      ok: "National bibliography",
      bad: ["Analytical bibliography", "Trade catalogue", "Serial union list"],
      exp: "National bibliographies record publishing output within a nation.",
    },
  ],
  "SEN 201": [
    {
      topic: "SDLC",
      q: "What is the primary goal of the Software Development Life Cycle (SDLC)?",
      ok: "Provide a structured process to plan, build, test, and maintain high-quality software within time and budget",
      bad: ["Eliminate requirements gathering", "Prevent version control usage", "Avoid testing until after retirement"],
      exp: "Per SEN 201 Lecture 2, SDLC structures planning, design, implementation, testing, and maintenance.",
    },
    {
      topic: "Verification vs Validation",
      q: "In software engineering, how does verification differ from validation?",
      ok: "Verification checks if we are building the product right (specs); validation checks if we built the right product (user needs)",
      bad: ["Validation happens only before coding starts", "Verification ignores requirements completely", "Both mean running compiler syntax checks"],
      exp: "Verification checks conformance to specifications; validation confirms user requirements are satisfied.",
    },
  ],
  "TCS 102": [
    {
      topic: "Switching Technologies",
      q: "How does packet switching differ from circuit switching?",
      ok: "Packet switching divides messages into packets that share network links dynamically without a dedicated physical path",
      bad: ["Packet switching reserves an idle dedicated wire for the entire call", "Circuit switching drops all headers", "Packet switching cannot carry internet data"],
      exp: "Per TCS 102 notes, packet switching shares links dynamically via addressed packets, unlike circuit switching.",
    },
  ],
  "TCS 201": [
    {
      topic: "Analog-to-Digital Conversion",
      q: "According to the Nyquist sampling theorem, to reconstruct a band-limited analog signal of max frequency f_max without aliasing, the sampling rate f_s must satisfy:",
      ok: "f_s ≥ 2 · f_max",
      bad: ["f_s ≤ f_max / 2", "f_s = f_max", "f_s = log₂(f_max)"],
      exp: "Nyquist requires sampling at least twice the highest signal frequency.",
    },
    {
      topic: "IP Fragmentation",
      q: "When does the Network Layer perform IPv4 packet fragmentation?",
      ok: "When an outgoing datagram size exceeds the link's Maximum Transmission Unit (MTU)",
      bad: ["When TCP congestion window grows", "When DNS caching expires", "When ARP resolves a MAC address"],
      exp: "Per TCS 201 notes, fragmentation splits datagrams larger than the link's MTU.",
    },
    {
      topic: "Network Services",
      q: "Which three phases characterize a connection-oriented network service?",
      ok: "Connection establishment, data transfer, and connection release",
      bad: ["Broadcast, collision, and backoff", "Hashing, salting, and signing", "Fragmentation, dropping, and rebooting"],
      exp: "Per TCS 201 notes, connection-oriented service establishes, transfers, and releases the connection.",
    },
  ],
  "TCS 203": [
    {
      topic: "Modulation Systems",
      q: "In Continuous-Wave (CW) modulation, what are the three primary modulation techniques?",
      ok: "Amplitude Modulation (AM), Frequency Modulation (FM), and Phase Modulation (PM)",
      bad: ["HTTP, FTP, and SMTP", "TDM, FDM, and ARP", "PCM, ASCII, and UTF-8"],
      exp: "Per TCS 203 Course Content (Prof. Semire), CW modulation comprises AM, FM, and PM.",
    },
  ],
  "TCS 205": [
    {
      topic: "Enterprise Networking",
      q: "Which network device operates primarily at Layer 3 (Network Layer) to forward IP packets across different subnets?",
      ok: "Router",
      bad: ["Repeater", "Passive Hub", "Layer-1 Transceiver"],
      exp: "Routers inspect destination IP addresses and consult routing tables to forward packets across subnets.",
    },
  ],
  "MCM 201": [
    {
      topic: "Elements & Structure of Group Communication",
      q: "Why does decentralized group communication often differ in satisfaction and speed from centralized communication?",
      ok: "Decentralization lets all members share equal participation and open discussion, whereas centralization routes flow through one hub",
      bad: ["Decentralization prohibits verbal feedback", "Centralization eliminates leadership and hierarchy", "Decentralized groups never experience noise or barriers"],
      exp: "Per UIL-MCM 201, centralized networks funnel messages through one leader/hub while decentralized networks foster open, equal participation.",
    },
    {
      topic: "Theoretical Paradigms & Models",
      q: "Which three communication tracks operate concurrently in Poole's Multiple Sequence Model?",
      ok: "Task track, relational track, and topical track",
      bad: ["Primary track, secondary track, and virtual track", "Forming track, storming track, and norming track", "Assertive track, cooperative track, and passive track"],
      exp: "Poole's Multiple Sequence Model tracks task, relational, and topical threads interrupted by breakpoints.",
    },
    {
      topic: "Group Formation & Development Models",
      q: "Which group development theorist emphasizes that groups shift non-linearly across Inception, Problem-solving, Conflict resolution, and Execution modes?",
      ok: "Joseph McGrath (TIP Theory)",
      bad: ["Bruce Tuckman", "Connie Gersick", "Ernest Bormann"],
      exp: "McGrath's Time, Interaction, and Performance (TIP) Theory focuses on what groups do across four non-linear activity modes.",
    },
    {
      topic: "Group Formation & Development Models",
      q: "How does Susan Wheelan's IMGD primarily expand upon Bruce Tuckman's stage model?",
      ok: "It refines the stages empirically and links member behaviors directly to measurable group productivity",
      bad: ["It replaces stages with a single sudden midpoint crisis", "It eliminates any conflict stage from group development", "It restricts group formation to virtual email teams"],
      exp: "Wheelan's Integrated Model of Group Development (IMGD) provides empirical behavioral evidence tying Stage 4 to high productivity.",
    },
    {
      topic: "Communication Skills for Groups",
      q: "Why does UIL-MCM 201 emphasize nonverbal behavior (eye contact, posture, proxemics, and even silence) in group settings?",
      ok: "Even silence and nonverbal cues actively communicate meaning, engagement, or discomfort within the group",
      bad: ["Nonverbal cues only matter in public speaking, not small groups", "Silence always proves a member has no ideas", "Proxemics replaces the need for listening and feedback"],
      exp: "UIL-MCM 201 notes that eye contact, gestures, posture, proxemics, and even silence communicate in group settings.",
    },
    {
      topic: "Decision Making & Decision Rules",
      q: "What is a key disadvantage of using the Expert Decision Rule in a group?",
      ok: "Overreliance on one expert who may lack communication/leadership skills, leaving other members feeling excluded",
      bad: ["It takes longer than unanimous consensus in large groups", "It ignores technical competence completely", "It forces every decision to be settled by majority ballot"],
      exp: "While expert rule yields high-quality technical decisions quickly, it risks exclusion and overreliance on one person.",
    },
    {
      topic: "Virtual & Mediated Group Communication",
      q: "Which set represents best practices for effective virtual/mediated group communication?",
      ok: "Setting a clear agenda, agreeing on response-time norms, using shared collaborative tools, and holding periodic check-ins",
      bad: ["Avoiding agendas and relying solely on unplanned email replies", "Eliminating check-ins to reduce coordination", "Using only synchronous calls across all time zones without notes"],
      exp: "UIL-MCM 201 recommends clear agendas, response-time norms, shared documents, and periodic check-ins for virtual teams.",
    },
    {
      topic: "Group Roles & Member Types",
      q: "Which group role category in Benne & Sheats (1948) includes behaviors like seeking personal gain or attention while disregarding group goals?",
      ok: "Self-oriented (individualistic) roles",
      bad: ["Task-oriented roles", "Maintenance (relationship-oriented) roles", "Functional leadership roles"],
      exp: "Self-oriented roles (such as blocker, dominator, or self-centered member) disrupt group goals if unchecked.",
    },
  ],
};

/** Course-specific parametric generators for STA 112, PHY 107/108, TCS 201/203, and specialized CS topics. */
export function generateSpecializedCourseQuestion(
  courseCode: string,
  template: number,
  rng: () => number,
): GeneratedPayload | null {
  // STA 112: Probability Distributions (Binomial, Poisson, Uniform, Normal, Permutations)
  if (courseCode === "STA 112") {
    const mode = template % 5;
    if (mode === 0) {
      const n = randInt(rng, 4, 24);
      const pPct = [20, 25, 40, 50, 60, 75, 80][randInt(rng, 0, 6)];
      const p = pPct / 100;
      const mean = Number((n * p).toFixed(2));
      return buildQuestion({
        topic: "Binomial Distribution",
        difficulty: "easy",
        stem: `A random variable X follows a Binomial distribution B(n=${n}, p=${p}). What is the expected value E[X]?`,
        correct: `${mean}`,
        distractors: [`${Number((n * (1 - p)).toFixed(2))}`, `${Number((n * p * (1 - p)).toFixed(2))}`, `${n}`],
        explanation: `For X ~ B(n, p), E[X] = n·p = ${n} × ${p} = ${mean}.`,
        rng,
      });
    }
    if (mode === 1) {
      const n = randInt(rng, 8, 40);
      const p = [0.2, 0.25, 0.5][randInt(rng, 0, 2)];
      const q = 1 - p;
      const variance = Number((n * p * q).toFixed(2));
      return buildQuestion({
        topic: "Binomial Variance",
        difficulty: "medium",
        stem: `If X ~ Binomial(n=${n}, p=${p}), calculate the variance Var(X).`,
        correct: `${variance}`,
        distractors: [`${Number((n * p).toFixed(2))}`, `${Number((variance * 2).toFixed(2))}`, `${n}`],
        explanation: `Var(X) = np(1 - p) = ${n} × ${p} × ${q} = ${variance}.`,
        rng,
      });
    }
    if (mode === 2) {
      const lam = randInt(rng, 2, 35);
      return buildQuestion({
        topic: "Poisson Distribution",
        difficulty: "easy",
        stem: `For a Poisson random variable X with parameter λ = ${lam}, what are its mean and variance?`,
        correct: `Mean = ${lam}, Variance = ${lam}`,
        distractors: [
          `Mean = ${lam}, Variance = ${lam * lam}`,
          `Mean = ${lam / 2}, Variance = ${lam}`,
          `Mean = ${lam}, Variance = √${lam}`,
        ],
        explanation: `In a Poisson(λ) distribution, both the mean and variance equal λ (${lam}).`,
        rng,
      });
    }
    if (mode === 3) {
      const a = randInt(rng, 2, 20);
      const width = randInt(rng, 4, 24) * 2;
      const b = a + width;
      const mean = (a + b) / 2;
      return buildQuestion({
        topic: "Uniform Distribution",
        difficulty: "medium",
        stem: `A continuous random variable X is uniformly distributed on [${a}, ${b}]. Find its expected value E[X].`,
        correct: `${mean}`,
        distractors: [`${width}`, `${a + b}`, `${mean + 2}`],
        explanation: `For U(a, b), E[X] = (a + b) / 2 = (${a} + ${b}) / 2 = ${mean}.`,
        rng,
      });
    }
    const p = [0.1, 0.2, 0.25, 0.4, 0.5][randInt(rng, 0, 4)];
    const expVal = Number((1 / p).toFixed(2));
    return buildQuestion({
      topic: "Geometric Distribution",
      difficulty: "medium",
      stem: `In independent Bernoulli trials with success probability p = ${p}, what is the expected number of trials until the first success?`,
      correct: `${expVal}`,
      distractors: [`${p}`, `${Number((expVal * 2).toFixed(2))}`, `${Number((1 - p).toFixed(2))}`],
      explanation: `For a Geometric(p) random variable counting trials to first success, E[X] = 1/p = ${expVal}.`,
      rng,
    });
  }

  // PHY 107: Practical Physics I (Pendulum Linearity, Hooke's Law Constant, Viscosity, Uncertainty)
  if (courseCode === "PHY 107") {
    const mode = template % 4;
    if (mode === 0) {
      const extCm = randInt(rng, 2, 25);
      const k = randInt(rng, 20, 200) * 5;
      const force = (k * extCm) / 100;
      return buildQuestion({
        topic: "Hooke's Law Practical",
        difficulty: "medium",
        stem: `In a PHY 107 practical, a force of ${force} N produces a spring extension of ${extCm} cm. Calculate the spring constant k (in N/m).`,
        correct: `${k} N/m`,
        distractors: [`${k / 10} N/m`, `${k * 2} N/m`, `${Math.round(force / extCm)} N/m`],
        explanation: `x = ${extCm}/100 = ${extCm / 100} m; k = F/x = ${force} / ${extCm / 100} = ${k} N/m.`,
        rng,
      });
    }
    if (mode === 1) {
      const slope = randInt(rng, 2, 16);
      const g = Number(((4 * Math.PI * Math.PI) / slope).toFixed(2));
      return buildQuestion({
        topic: "Simple Pendulum Linearization",
        difficulty: "hard",
        stem: `In a simple pendulum experiment, T² is plotted against length l, giving a straight-line slope of ${slope} s²/m. Estimate g (take π² ≈ 9.87).`,
        correct: `${Number(((4 * 9.87) / slope).toFixed(2))} m/s²`,
        distractors: [
          `${Number((9.87 / slope).toFixed(2))} m/s²`,
          `${Number(((2 * 9.87) / slope).toFixed(2))} m/s²`,
          `${g * 2} m/s²`,
        ],
        explanation: `Since T² = (4π²/g)l, slope = 4π²/g → g = 4π² / ${slope}.`,
        rng,
      });
    }
    if (mode === 2) {
      const w = randInt(rng, 2, 18);
      const n = randInt(rng, 4, 20);
      const r = randInt(rng, 5, 30);
      const err = Number(((4 * w) / (n * r)).toFixed(3));
      return buildQuestion({
        topic: "Graphical Slope Error",
        difficulty: "hard",
        stem: `Using the practical error formula Δm = 4w / (nR) with vertical scatter width w = ${w}, point count n = ${n}, and horizontal span R = ${r}, compute Δm.`,
        correct: `${err}`,
        distractors: [
          `${Number(((w) / (n * r)).toFixed(3))}`,
          `${Number(((4 * w * n) / r).toFixed(3))}`,
          `${Number(((4 * r) / (n * w)).toFixed(3))}`,
        ],
        explanation: `Δm = 4(${w}) / (${n} × ${r}) = ${err}.`,
        rng,
      });
    }
    const len = randInt(rng, 20, 120);
    const err = [0.5, 1.0, 1.5, 2.0][randInt(rng, 0, 3)];
    const pct = Number(((err / len) * 100).toFixed(2));
    return buildQuestion({
      topic: "Measurement & Error Analysis",
      difficulty: "easy",
      stem: `A metre rule measures a rod length as (${len} ± ${err}) cm. What is the percentage uncertainty?`,
      correct: `${pct}%`,
      distractors: [`${Number((pct * 2).toFixed(2))}%`, `${err}%`, `${Number((len / err).toFixed(1))}%`],
      explanation: `Percentage uncertainty = (${err} / ${len}) × 100 = ${pct}%.`,
      rng,
    });
  }

  // PHY 108: Practical Physics II (Thin Lenses, Potentiometer & Sonometer)
  if (courseCode === "PHY 108") {
    const mode = template % 4;
    if (mode === 0) {
      const f = randInt(rng, 10, 30);
      const u = f * 2;
      const v = u;
      return buildQuestion({
        topic: "Thin Lenses & Optics",
        difficulty: "medium",
        stem: `Using the thin-lens equation 1/f = 1/u + 1/v, if object distance u = ${u} cm and image distance v = ${v} cm, find focal length f.`,
        correct: `${f} cm`,
        distractors: [`${u} cm`, `${u * 2} cm`, `${f / 2} cm`],
        explanation: `1/f = 1/${u} + 1/${v} = 2/${u} = 1/${f} → f = ${f} cm.`,
        rng,
      });
    }
    if (mode === 1) {
      const l1 = randInt(rng, 20, 45);
      const r2 = randInt(rng, 2, 12);
      const l2 = l1 * 2;
      const r1 = Number(((r2 * l1) / l2).toFixed(2));
      return buildQuestion({
        topic: "Potentiometer & Internal Resistance",
        difficulty: "medium",
        stem: `In a PHY 108 balanced potentiometer bridge circuit, R₁ balances at L₁ = ${l1} cm while R₂ = ${r2} Ω balances at L₂ = ${l2} cm. Find R₁.`,
        correct: `${r1} Ω`,
        distractors: [`${r2 * 2} Ω`, `${r1 + 1} Ω`, `${r2} Ω`],
        explanation: `R₁ / L₁ = R₂ / L₂ → R₁ = ${r2} × (${l1} / ${l2}) = ${r1} Ω.`,
        rng,
      });
    }
    if (mode === 2) {
      const vMed = [1.5, 1.8, 2.0, 2.4][randInt(rng, 0, 3)];
      const nVal = Number((3.0 / vMed).toFixed(2));
      return buildQuestion({
        topic: "Refraction & Critical Angle",
        difficulty: "easy",
        stem: `If light travels at ${vMed} × 10⁸ m/s in a transparent medium (c = 3.0 × 10⁸ m/s), what is its refractive index?`,
        correct: `${nVal}`,
        distractors: [`${Number((vMed / 3.0).toFixed(2))}`, `${Number((nVal + 0.5).toFixed(2))}`, `${vMed}`],
        explanation: `n = c / v = 3.0 / ${vMed} = ${nVal}.`,
        rng,
      });
    }
    const f1 = randInt(rng, 120, 400);
    const l1 = randInt(rng, 30, 80);
    const f2 = f1 * 2;
    const l2 = l1 / 2;
    return buildQuestion({
      topic: "Sonometer & Sound Waves",
      difficulty: "medium",
      stem: `A sonometer wire vibrates at ${f1} Hz with resonating length ${l1} cm under constant tension. What vibrating length produces ${f2} Hz?`,
      correct: `${l2} cm`,
      distractors: [`${l1 * 2} cm`, `${l1} cm`, `${l2 / 2} cm`],
      explanation: `Since fundamental frequency f ∝ 1/L, doubling frequency halves resonating length to ${l2} cm.`,
      rng,
    });
  }

  // TCS 201: Digital Communication, Nyquist Sampling, PCM & IP Fragmentation
  if (courseCode === "TCS 201") {
    const mode = template % 4;
    if (mode === 0) {
      const fmax = randInt(rng, 2, 80) * 500;
      const nyquist = fmax * 2;
      return buildQuestion({
        topic: "Analog-to-Digital Conversion",
        difficulty: "easy",
        stem: `An analog signal has a maximum frequency component of ${fmax.toLocaleString()} Hz. What is the minimum Nyquist sampling rate?`,
        correct: `${nyquist.toLocaleString()} Hz`,
        distractors: [
          `${fmax.toLocaleString()} Hz`,
          `${(fmax / 2).toLocaleString()} Hz`,
          `${(nyquist * 2).toLocaleString()} Hz`,
        ],
        explanation: `Nyquist rate f_s = 2 × f_max = 2 × ${fmax.toLocaleString()} = ${nyquist.toLocaleString()} Hz.`,
        rng,
      });
    }
    if (mode === 1) {
      const bits = randInt(rng, 4, 12);
      const levels = 2 ** bits;
      return buildQuestion({
        topic: "Quantization & PCM",
        difficulty: "medium",
        stem: `In Pulse Code Modulation (PCM), how many discrete quantization levels are produced by a ${bits}-bit quantizer?`,
        correct: `${levels.toLocaleString()}`,
        distractors: [`${bits * 2}`, `${(levels / 2).toLocaleString()}`, `${(levels * 2).toLocaleString()}`],
        explanation: `L = 2^n = 2^${bits} = ${levels.toLocaleString()} quantization levels.`,
        rng,
      });
    }
    if (mode === 2) {
      const bwKhz = [4, 8, 10, 20, 50][randInt(rng, 0, 4)];
      const snr = [3, 7, 15, 31][randInt(rng, 0, 3)];
      const capKbps = Math.round(bwKhz * Math.log2(1 + snr));
      return buildQuestion({
        topic: "Channel Capacity (Shannon)",
        difficulty: "hard",
        stem: `A noisy communication channel has bandwidth ${bwKhz} kHz and linear SNR = ${snr}. Compute the Shannon capacity C = B·log₂(1 + SNR).`,
        correct: `${capKbps} kbps`,
        distractors: [`${bwKhz * snr} kbps`, `${capKbps * 2} kbps`, `${bwKhz} kbps`],
        explanation: `log₂(1 + ${snr}) = ${Math.round(Math.log2(1 + snr))}, so C = ${bwKhz} × ${Math.round(Math.log2(1 + snr))} = ${capKbps} kbps.`,
        rng,
      });
    }
    const mtu = [500, 576, 1000, 1500][randInt(rng, 0, 3)];
    const payloadMax = Math.floor((mtu - 20) / 8) * 8;
    const totalPayload = payloadMax + randInt(rng, 100, 900);
    const frags = Math.ceil(totalPayload / payloadMax);
    return buildQuestion({
      topic: "IP Fragmentation",
      difficulty: "hard",
      stem: `An IPv4 datagram carrying ${totalPayload} bytes of payload (plus 20-byte header) traverses a link with MTU = ${mtu} bytes. Into how many fragments is it split?`,
      correct: `${frags}`,
      distractors: [`${frags + 1}`, `${Math.max(1, frags - 1)}`, `${frags * 2}`],
      explanation: `Max 8-byte-aligned payload per fragment = ${payloadMax} bytes → ⌈${totalPayload} / ${payloadMax}⌉ = ${frags} fragments.`,
      rng,
    });
  }

  // TCS 203: Transmission Systems (EM Wavelength, CW Modulation AM/FM/PM, Decibel SNR)
  if (courseCode === "TCS 203") {
    const mode = template % 4;
    if (mode === 0) {
      const freqMhz = [3, 6, 10, 15, 30, 60, 100, 150, 300][randInt(rng, 0, 8)];
      const lam = Number((300 / freqMhz).toFixed(2));
      return buildQuestion({
        topic: "Radio & EM Wave Propagation",
        difficulty: "medium",
        stem: `A radio transmission carrier operates at ${freqMhz} MHz (c = 3 × 10⁸ m/s). Compute its free-space wavelength λ.`,
        correct: `${lam} m`,
        distractors: [`${Number((lam * 2).toFixed(2))} m`, `${freqMhz} m`, `${Number((lam / 10).toFixed(3))} m`],
        explanation: `λ = c / f = (3 × 10⁸) / (${freqMhz} × 10⁶) = ${lam} m.`,
        rng,
      });
    }
    if (mode === 1) {
      const pwrRatio = [10, 100, 1000, 10000, 100000][randInt(rng, 0, 4)];
      const db = Math.round(10 * Math.log10(pwrRatio));
      return buildQuestion({
        topic: "Signal-to-Noise Ratio & Decibels",
        difficulty: "medium",
        stem: `A transmission channel exhibits a linear Signal-to-Noise power ratio (S/N) of ${pwrRatio.toLocaleString()}. Express this ratio in decibels (dB).`,
        correct: `${db} dB`,
        distractors: [`${db * 2} dB`, `${db / 2} dB`, `${db + 10} dB`],
        explanation: `SNR(dB) = 10 log₁₀(${pwrRatio.toLocaleString()}) = ${db} dB.`,
        rng,
      });
    }
    if (mode === 2) {
      const fm = randInt(rng, 2, 15);
      const bw = 2 * fm;
      return buildQuestion({
        topic: "Modulation Systems",
        difficulty: "easy",
        stem: `A double-sideband full-carrier AM broadcast modulates a baseband audio signal of maximum frequency ${fm} kHz. What transmission bandwidth is required?`,
        correct: `${bw} kHz`,
        distractors: [`${fm} kHz`, `${fm * 4} kHz`, `${fm / 2} kHz`],
        explanation: `Standard DSB-AM requires B = 2 · f_m = 2 × ${fm} = ${bw} kHz.`,
        rng,
      });
    }
    const g1 = randInt(rng, 5, 25);
    const loss = randInt(rng, 2, 12);
    const net = g1 - loss;
    return buildQuestion({
      topic: "Transmission Link Budgets",
      difficulty: "medium",
      stem: `A cascaded transmission link has an amplifier gain of +${g1} dB followed by cable attenuation of -${loss} dB. What is the net system gain?`,
      correct: `+${net} dB`,
      distractors: [`+${g1 + loss} dB`, `-${loss} dB`, `+${g1 * 2} dB`],
      explanation: `Decibel gains and losses add algebraically: ${g1} - ${loss} = +${net} dB.`,
      rng,
    });
  }

  // TCS 205: Data Communications & Enterprise Routing (CIDR Subnetting, Transfer Time, OSI)
  if (courseCode === "TCS 205") {
    const mode = template % 2;
    if (mode === 0) {
      const prefix = randInt(rng, 20, 29);
      const oct = randInt(rng, 1, 250);
      const hosts = 2 ** (32 - prefix) - 2;
      return buildQuestion({
        topic: "IP Subnetting & Routing",
        difficulty: "hard",
        stem: `In enterprise routing, how many usable IPv4 host addresses belong to subnet 172.16.${oct}.0/${prefix}?`,
        correct: `${hosts.toLocaleString()}`,
        distractors: [`${(hosts + 2).toLocaleString()}`, `${((hosts + 2) * 2 - 2).toLocaleString()}`, `${Math.max(2, hosts - 4).toLocaleString()}`],
        explanation: `Host bits = 32 - ${prefix} = ${32 - prefix}; usable hosts = 2^${32 - prefix} - 2 = ${hosts.toLocaleString()}.`,
        rng,
      });
    }
    const mb = randInt(rng, 5, 100) * 10;
    const mbps = [10, 20, 40, 50, 100][randInt(rng, 0, 4)];
    const secs = (mb * 8) / mbps;
    return buildQuestion({
      topic: "Data Throughput & Bandwidth",
      difficulty: "medium",
      stem: `Ignoring protocol headers, how long does transferring ${mb} MB take across a ${mbps} Mbps enterprise trunk?`,
      correct: `${secs} s`,
      distractors: [`${mb / mbps} s`, `${secs * 2} s`, `${secs / 2} s`],
      explanation: `${mb} MB = ${mb * 8} Mb; time = ${mb * 8} / ${mbps} = ${secs} s.`,
      rng,
    });
  }

  // MCM 201: Group Communication (Majority thresholds, Gersick midpoint timing, dyadic links, model comparisons)
  if (courseCode === "MCM 201") {
    const mode = template % 4;
    if (mode === 0) {
      const members = randInt(rng, 5, 45);
      const majority = Math.floor(members / 2) + 1;
      return buildQuestion({
        topic: "Decision Making & Decision Rules",
        difficulty: "easy",
        stem: `A ${members}-member editorial committee adopts the Majority Rule. What is the minimum number of affirmative votes required to pass a motion?`,
        correct: `${majority} votes`,
        distractors: [
          `${members} votes`,
          `${Math.max(1, majority - 1)} votes`,
          `${Math.min(members, majority + 2)} votes`,
        ],
        explanation: `Majority Rule requires more than half (>50%) of members: floor(${members}/2) + 1 = ${majority} votes.`,
        rng,
      });
    }
    if (mode === 1) {
      const totalWeeks = randInt(rng, 2, 16) * 2;
      const midpoint = totalWeeks / 2;
      const teamLabel = [
        "campus radio documentary crew",
        "PR campaign committee",
        "advertising pitch team",
        "community media task group",
      ][randInt(rng, 0, 3)];
      return buildQuestion({
        topic: "Group Formation & Development Models",
        difficulty: "medium",
        stem: `Under Connie Gersick's Punctuated Equilibrium Model, a temporary ${teamLabel} given a ${totalWeeks}-week project deadline typically experiences its critical Midpoint Transition around:`,
        correct: `Week ${midpoint}`,
        distractors: [`Week ${totalWeeks}`, `Week ${Math.max(1, midpoint - 3)}`, "Week 1"],
        explanation: `Gersick's Punctuated Equilibrium Model places the sudden midpoint reassessment halfway through the timeline (${totalWeeks} / 2 = Week ${midpoint}).`,
        rng,
      });
    }
    if (mode === 2) {
      const n = randInt(rng, 3, 18);
      const links = (n * (n - 1)) / 2;
      return buildQuestion({
        topic: "Elements & Structure of Group Communication",
        difficulty: "hard",
        stem: `In a decentralized group of ${n} participants where every member can communicate directly one-to-one with every other member, how many unique dyadic communication channels n(n−1)/2 exist?`,
        correct: `${links} channels`,
        distractors: [`${n * n} channels`, `${n - 1} channels`, `${n * 2} channels`],
        explanation: `Pairwise communication links among ${n} members equal ${n}(${n}−1)/2 = ${links} channels.`,
        rng,
      });
    }
    const models: [string, string, string, [string, string, string], string][] = [
      ["Tuckman's Model", "long-term or ongoing groups", "Gradual linear sequence (Forming → Storming → Norming → Performing → Adjourning)", ["Two-phase inertia and midpoint crisis", "Cyclical task-driven modes only", "Fixed two-person dyads"], "Tuckman focuses on interpersonal and structural growth across gradual linear stages."],
      ["Gersick's Punctuated Equilibrium", "temporary, project-based groups with strict deadlines", "Sudden and discontinuous transition at the timeline midpoint", ["Five gradual interpersonal stages", "Continuous orientation without urgency", "Unchanging routines until disbandment"], "Gersick emphasizes time pressure, Phase 1 inertia, and rapid post-midpoint acceleration."],
      ["Wheelan's Integrated Model (IMGD)", "organizations seeking measurable team effectiveness", "Empirically refined stages linking behaviors directly to productivity outcomes", ["Purely non-linear task switching", "Single-meeting consensus", "Zero conflict phases"], "Wheelan links Stage 4 (Productivity and Work) empirically to high performance."],
      ["McGrath's TIP Theory", "situations with variable task demands or dynamic workflows", "Cyclical, non-linear shifts across Inception, Problem Solving, Conflict Resolution, and Execution", ["Strictly irreversible linear stages", "A single midpoint deadline crisis", "Exclusive focus on emotional bonding"], "McGrath's TIP Theory is task-driven and cyclical across four performance modes."],
    ];
    const [mName, bestCtx, pattern, bad, exp] = models[randInt(rng, 0, models.length - 1)];
    return buildQuestion({
      topic: "Group Formation & Development Models",
      difficulty: "medium",
      stem: `In comparing group development models for ${bestCtx}, which pattern characterizes ${mName}?`,
      correct: pattern,
      distractors: bad,
      explanation: exp,
      rng,
    });
  }

  return null;
}
