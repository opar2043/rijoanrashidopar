/**
 * Turns a project's plain-text description into case-study sections.
 *
 * Understands the formats used in the dashboard:
 *   "Executive Summary\nText…"          -> heading line followed by text
 *   "Key Highlights\n- one\n- two"      -> heading + bullet list
 *   "**Technology Stack:** text…"       -> inline label
 *   "Technology Stack: text…"           -> inline label
 *   plain paragraphs                    -> one "Overview" section
 */
export type CaseSection = {
  /** Empty for an untitled continuation section. */
  title: string;
  paragraphs: string[];
  bullets: string[];
};

const stripBold = (s: string) => s.replace(/\*\*/g, "").trim();
const BULLET = /^\s*[-•*]\s+/;
const INLINE_LABEL = /^\*{0,2}([A-Z][A-Za-z0-9 &/()'-]{2,40}?):\*{0,2}\s+(.+)$/;

function isHeadingLine(line: string, hasMoreLines: boolean) {
  const clean = stripBold(line);
  if (!clean || clean.length > 60 || BULLET.test(line)) return false;
  if (/^\*\*.+\*\*$/.test(line.trim())) return true; // **Bold line**
  // A short line without sentence punctuation, followed by content in the same block.
  return hasMoreLines && !/[.!?,;:]$/.test(clean) && clean.split(" ").length <= 7;
}

export function parseCaseStudy(description: string, projectTitle = ""): CaseSection[] {
  const blocks = String(description || "")
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim()))
    .filter((lines) => lines.length);

  const sections: CaseSection[] = [];
  const titleKey = stripBold(projectTitle).toLowerCase();
  let current: CaseSection | null = null;
  // An inline label ("Goal: …") only owns its own paragraph block.
  let inlineOwned = false;

  const start = (title: string) => {
    current = { title, paragraphs: [], bullets: [] };
    sections.push(current);
    return current;
  };

  for (const lines of blocks) {
    let rest = lines;
    const first = lines[0];

    if (isHeadingLine(first, lines.length > 1) || (lines.length === 1 && /^\*\*.+\*\*$/.test(first.trim()))) {
      const heading = stripBold(first);
      rest = lines.slice(1);
      // Skip a heading that only repeats the project title.
      if (heading.toLowerCase() !== titleKey) start(heading);
      inlineOwned = false;
    } else {
      const label = first.match(INLINE_LABEL);
      if (label) {
        start(stripBold(label[1]));
        rest = [label[2], ...lines.slice(1)];
        inlineOwned = true;
      } else if (inlineOwned) {
        start(""); // untitled continuation
        inlineOwned = false;
      }
    }

    const target: CaseSection = current ?? start("Overview");
    let paragraph: string[] = [];
    const flush = () => {
      if (paragraph.length) target.paragraphs.push(stripBold(paragraph.join(" ")));
      paragraph = [];
    };
    for (const line of rest) {
      if (BULLET.test(line)) {
        flush();
        target.bullets.push(stripBold(line.replace(BULLET, "")));
      } else {
        paragraph.push(line.trim());
      }
    }
    flush();
  }

  return sections.filter((s) => s.paragraphs.length || s.bullets.length);
}

/** "pixlo.co.uk" from "https://www.pixlo.co.uk/path". */
export function displayDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function formatProjectDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
