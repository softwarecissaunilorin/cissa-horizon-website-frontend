import { createReadStream, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { DatabaseSync } from "node:sqlite";

const DB_PATH = process.env.CBT_DB_PATH || path.join(process.cwd(), "data", "cissa_cbt.db");

interface RawQuestionInput {
  courseCode: string;
  topic?: string;
  difficulty?: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation?: string | null;
}

function parseArgs(argv: string[]) {
  const args: { file?: string; course?: string; batchSize: number } = { batchSize: 5000 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--file" || a === "-f") args.file = argv[++i];
    else if (a === "--course" || a === "-c") args.course = argv[++i];
    else if (a === "--batch") args.batchSize = Math.max(500, Number(argv[++i]) || 5000);
  }
  return args;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeCorrectIndex(val: string | number): number {
  if (typeof val === "number" && val >= 0 && val <= 3) return val;
  const s = String(val).trim().toUpperCase();
  if (s === "A" || s === "0") return 0;
  if (s === "B" || s === "1") return 1;
  if (s === "C" || s === "2") return 2;
  if (s === "D" || s === "3") return 3;
  throw new Error(`Invalid correctIndex "${val}" (expected 0-3 or A-D)`);
}

async function main() {
  const { file, course: defaultCourse, batchSize } = parseArgs(process.argv.slice(2));
  if (!file) {
    console.error(
      "Usage: pnpm import:questions -- --file <path.jsonl|path.csv> [--course \"COS 101\"] [--batch 5000]",
    );
    process.exit(1);
  }

  const resolved = path.resolve(file);
  if (!existsSync(resolved)) {
    console.error(`File not found: ${resolved}`);
    process.exit(1);
  }

  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON;");

  const getCount = db.prepare("SELECT question_count FROM courses WHERE code = ?");
  const updateCount = db.prepare("UPDATE courses SET question_count = ? WHERE code = ?");
  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO questions (course_code, seq_num, topic, difficulty, stem, options_json, correct_index, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const courseSeqMap = new Map<string, number>();
  const ensureSeq = (code: string): number => {
    const existing = courseSeqMap.get(code);
    if (existing !== undefined) return existing;
    const row = getCount.get(code) as { question_count: number } | undefined;
    if (!row) {
      throw new Error(`Course "${code}" is not registered in courses table. Run "pnpm seed" first.`);
    }
    courseSeqMap.set(code, row.question_count);
    return row.question_count;
  };

  const flushBatch = (batch: RawQuestionInput[]): number => {
    if (batch.length === 0) return 0;
    let inserted = 0;
    db.exec("BEGIN");
    try {
      for (const item of batch) {
        const code = item.courseCode.trim().toUpperCase();
        const curSeq = ensureSeq(code);
        const diff =
          item.difficulty === "easy" || item.difficulty === "hard" ? item.difficulty : "medium";
        const res = insertStmt.run(
          code,
          curSeq + 1,
          item.topic?.trim() || "General",
          diff,
          item.stem.trim(),
          JSON.stringify(item.options),
          item.correctIndex,
          item.explanation ?? null,
        );
        if (Number(res.changes) > 0) {
          courseSeqMap.set(code, curSeq + 1);
          inserted += 1;
        }
      }
      for (const [code, count] of courseSeqMap.entries()) {
        updateCount.run(count, code);
      }
      db.exec("COMMIT");
      return inserted;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  };

  const isCsv = resolved.toLowerCase().endsWith(".csv");
  const rl = readline.createInterface({
    input: createReadStream(resolved, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  let lineNo = 0;
  let totalImported = 0;
  let batch: RawQuestionInput[] = [];
  const startMs = Date.now();

  for await (const rawLine of rl) {
    lineNo += 1;
    const line = rawLine.trim();
    if (!line) continue;

    if (isCsv) {
      if (lineNo === 1 && line.toLowerCase().startsWith("coursecode")) continue;
      const cols = parseCsvLine(line);
      if (cols.length < 9) {
        throw new Error(`CSV line ${lineNo}: expected at least 9 columns`);
      }
      const [courseCol, topic, difficulty, stem, optA, optB, optC, optD, correctCol, explanation] =
        cols;
      batch.push({
        courseCode: courseCol || defaultCourse || "",
        topic,
        difficulty,
        stem,
        options: [optA, optB, optC, optD],
        correctIndex: normalizeCorrectIndex(correctCol),
        explanation: explanation || null,
      });
    } else {
      const obj = JSON.parse(line) as Partial<RawQuestionInput>;
      const courseCode = obj.courseCode || defaultCourse;
      if (!courseCode || !obj.stem || !Array.isArray(obj.options) || obj.options.length < 2) {
        throw new Error(`JSONL line ${lineNo}: missing courseCode, stem, or options`);
      }
      batch.push({
        courseCode,
        topic: obj.topic,
        difficulty: obj.difficulty,
        stem: obj.stem,
        options: obj.options,
        correctIndex: normalizeCorrectIndex(obj.correctIndex ?? 0),
        explanation: obj.explanation ?? null,
      });
    }

    if (batch.length >= batchSize) {
      totalImported += flushBatch(batch);
      batch = [];
      process.stdout.write(`\rImported ${totalImported.toLocaleString()} unique questions...`);
    }
  }

  if (batch.length > 0) {
    totalImported += flushBatch(batch);
  }

  const elapsed = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log(`\nDone! Imported ${totalImported.toLocaleString()} questions in ${elapsed}s.`);
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
