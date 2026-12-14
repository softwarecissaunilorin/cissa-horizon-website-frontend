import type { CourseCatalogItem } from "./types";

export const toCourseSlug = (code: string): string =>
  code.trim().toLowerCase().replace(/\s+/g, "-");

export const normalizeSearch = (value: string): string =>
  value.toLowerCase().replace(/[\s\-_]+/g, "");

export const COURSE_CATALOG: CourseCatalogItem[] = [
  { code: "BIO 101", slug: "bio-101", title: "General Biology I (Organisms, Cells & Genetics)", departments: ["CSC"], level: "100", semester: "harmattan" },
  { code: "COS 101", slug: "cos-101", title: "Introduction to Computing Sciences", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "GST 111", slug: "gst-111", title: "Communication in English I", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "MTH 101", slug: "mth-101", title: "Elementary Mathematics I (Sets, Algebra & Trigonometry)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "MTH 103", slug: "mth-103", title: "Elementary Mathematics III (Vectors, Geometry & Mechanics)", departments: ["CSC", "TCS"], level: "100", semester: "harmattan" },
  { code: "PHY 101", slug: "phy-101", title: "General Physics I (Mechanics, Properties of Matter & Heat)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "PHY 107", slug: "phy-107", title: "General Practical Physics I (Measurements & Error Analysis)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "STA 111", slug: "sta-111", title: "Descriptive Statistics", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "harmattan" },
  { code: "IFT 101", slug: "ift-101", title: "Introduction to Communication, ICT & Information Systems", departments: ["IFT"], level: "100", semester: "harmattan" },
  { code: "TCS 101", slug: "tcs-101", title: "Introduction to Telecommunication Science", departments: ["TCS"], level: "100", semester: "harmattan" },

  { code: "COS 102", slug: "cos-102", title: "Problem Solving & Algorithms", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "rain" },
  { code: "CSC 102", slug: "csc-102", title: "Operating Systems & Resource Management", departments: ["CSC"], level: "100", semester: "rain" },
  { code: "GST 112", slug: "gst-112", title: "Nigerian Peoples & Culture", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "rain" },
  { code: "MTH 102", slug: "mth-102", title: "Elementary Mathematics II (Limits, Continuity & Calculus)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "rain" },
  { code: "MTH 114", slug: "mth-114", title: "Functions, Logarithms & Elementary Calculus", departments: ["CSC"], level: "100", semester: "rain" },
  { code: "PHY 102", slug: "phy-102", title: "General Physics II (Electrostatics, Magnetism & Circuits)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "rain" },
  { code: "PHY 108", slug: "phy-108", title: "General Practical Physics II (Optics, Sound & Electricity)", departments: ["CSC", "IFT", "TCS"], level: "100", semester: "rain" },
  { code: "STA 112", slug: "sta-112", title: "Introduction to Probability Distributions", departments: ["CSC", "TCS"], level: "100", semester: "rain" },
  { code: "IFT 102", slug: "ift-102", title: "Visual Basic Programming & Windows Controls", departments: ["IFT"], level: "100", semester: "rain" },
  { code: "IFT 104", slug: "ift-104", title: "System Administration Essentials", departments: ["IFT"], level: "100", semester: "rain" },
  { code: "TCS 102", slug: "tcs-102", title: "Introduction to Telecommunications & Networks I", departments: ["TCS"], level: "100", semester: "rain" },

  { code: "COS 201", slug: "cos-201", title: "Computer Programming I (Paradigms, PDLC & C++)", departments: ["CSC", "IFT", "TCS"], level: "200", semester: "harmattan" },
  { code: "CSC 203", slug: "csc-203", title: "Discrete Structures, Propositional Logic & Gates", departments: ["CSC"], level: "200", semester: "harmattan" },
  { code: "ENT 211", slug: "ent-211", title: "Entrepreneurship & Innovation", departments: ["CSC", "IFT", "TCS"], level: "200", semester: "harmattan" },
  { code: "IFT 211", slug: "ift-211", title: "Digital Logic Design & Boolean Minimization", departments: ["CSC", "IFT"], level: "200", semester: "harmattan" },
  { code: "MTH 201", slug: "mth-201", title: "Mathematical Methods I (Multivariable Calculus & Limits)", departments: ["CSC"], level: "200", semester: "harmattan" },
  { code: "SEN 201", slug: "sen-201", title: "Introduction to Software Engineering & SDLC", departments: ["CSC"], level: "200", semester: "harmattan" },
  { code: "LIS 201", slug: "lis-201", title: "Knowledge Management & Information Systems", departments: ["LIS"], level: "200", semester: "harmattan" },
  { code: "LIS 213", slug: "lis-213", title: "Bibliographical Information Sources & Services", departments: ["LIS"], level: "200", semester: "harmattan" },
  { code: "TCS 201", slug: "tcs-201", title: "Digital Communication, Network Layer & Services", departments: ["TCS"], level: "200", semester: "harmattan" },
  { code: "TCS 203", slug: "tcs-203", title: "Transmission Systems & Signal Propagation", departments: ["TCS"], level: "200", semester: "harmattan" },
  { code: "TCS 205", slug: "tcs-205", title: "Data Communications & Enterprise Routing", departments: ["TCS"], level: "200", semester: "harmattan" },
  { code: "TCS 207", slug: "tcs-207", title: "Engineering Mathematics I", departments: ["TCS"], level: "200", semester: "harmattan" },

  { code: "COS 202", slug: "cos-202", title: "Advanced OOP, Data Structures & Event-Driven Programming", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "CSC 202", slug: "csc-202", title: "Computer Hardware Installation & Management", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "CSC 206", slug: "csc-206", title: "Internet Technology I, E-Commerce & Web Tools (XML)", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "CSC 208", slug: "csc-208", title: "Structured Programming Lab in C & C++", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "GST 212", slug: "gst-212", title: "Philosophy, Logic & Human Existence", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "IFT 212", slug: "ift-212", title: "Principles of Computer Hardware & ISA", departments: ["CSC", "IFT"], level: "200", semester: "rain" },
  { code: "MTH 202", slug: "mth-202", title: "Elementary Differential Equations", departments: ["CSC"], level: "200", semester: "rain" },
  { code: "IFT 203", slug: "ift-203", title: "Web Technology (HTML, CSS & JavaScript)", departments: ["IFT"], level: "200", semester: "all" },
  { code: "IFT 205", slug: "ift-205", title: "Introduction to Information Technology", departments: ["IFT"], level: "200", semester: "all" },
  { code: "MCM 201", slug: "mcm-201", title: "Group Communication", departments: ["MAC"], level: "200", semester: "harmattan" },
];

export const COURSE_BY_CODE = new Map(
  COURSE_CATALOG.map((course) => [course.code.toUpperCase(), course]),
);

export const COURSE_BY_SLUG = new Map(
  COURSE_CATALOG.map((course) => [course.slug, course]),
);

export function findCourseBySlugOrCode(slugOrCode: string): CourseCatalogItem | undefined {
  const decoded = decodeURIComponent(slugOrCode).trim();
  const bySlug = COURSE_BY_SLUG.get(decoded.toLowerCase());
  if (bySlug) return bySlug;
  const normalizedCode = decoded.toUpperCase().replace(/-/g, " ");
  return COURSE_BY_CODE.get(normalizedCode);
}
