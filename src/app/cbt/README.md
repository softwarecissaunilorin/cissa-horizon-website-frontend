# CISSA CBT Portal

A streamlined Computer-Based Testing (CBT) web application for CISSA students (University of Ilorin), styled to match `cissa-horizon-website-frontend` (Next.js 15, React 19, TypeScript, Tailwind CSS v4, DaisyUI v5, `Outfit` typography).

Built for **high-volume course question banks** (minimum 400+ questions per course, scaling to tens of thousands per course) and **persistent student attempt records** — with no admin dashboard overhead and no offline/PWA complexity.

## Features

- **CISSA Course Catalog (`/`)**: Filter 42 courses across `CSC`, `IFT`, `LIS`, `MAC`, and `TCS` (`100–400` levels, Harmattan & Rain semesters) with live question counts and average scores.
- **High-Scale Server-Side Sampling (`/courses/[slug]`)**: Courses index questions with contiguous `seq_num` values (`UNIQUE(course_code, seq_num)`), allowing `O(N)` random sampling across 400–100,000+ questions per course without full-table scans.
- **Timed Exam & Practice Runner (`/attempt/[id]`)**:
  - Server-anchored countdown timer with automatic submission on expiry.
  - Auto-saved progress (`PATCH /api/attempts/[id]`), question navigator palette, flag-for-review, and keyboard shortcuts (`A–D` / `1–4`, `←`/`→`, `F`).
  - Instant answer reveal & explanations in Practice Mode; answer keys are withheld from the client in Timed Exam Mode until submission.
- **Results & Topic Breakdown (`/attempt/[id]/result`)**: Instant server-side grading, topic-by-topic accuracy, and filterable question review.
- **Persistent Student Records (`/records` & `students` + `attempts` SQLite tables)**:
  - Student profiles (`matric_no`, `student_name`, `department`, `level`) are saved to SQLite via `POST /api/students` and automatically updated when starting CBT sessions.
  - Every CBT session, answer map, score, and elapsed time is stored in `attempts`, and students can look up their full history, resume unfinished tests, or review completed results anytime on `/records`.

## Getting Started

```bash
pnpm install

# Seed the 42 CISSA courses (at least 400+ questions per course):
pnpm seed

# Or scale flagship courses to 10,000 questions each for load testing:
node scripts/seed.ts --scale 10000

# Start development server:
pnpm dev
```

## Bulk Importing Questions (10k–100k+ per course)

Use the streaming CLI importer to load JSONL or CSV question banks in batched transactions without any admin UI:

```bash
pnpm import:questions -- --file ./path/to/questions.jsonl
# or CSV:
pnpm import:questions -- --file ./path/to/questions.csv --course "COS 101"
```

**JSONL format (one JSON object per line):**
```json
{"courseCode":"COS 101","topic":"Number Systems","difficulty":"easy","stem":"...","options":["A","B","C","D"],"correctIndex":1,"explanation":"..."}
```

**CSV columns:**
`courseCode,topic,difficulty,stem,optionA,optionB,optionC,optionD,correctIndex,explanation` (`correctIndex` accepts `0–3` or `A–D`).

## Production Build

```bash
pnpm build
pnpm start
```
