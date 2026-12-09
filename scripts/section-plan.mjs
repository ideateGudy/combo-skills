#!/usr/bin/env node
const START = "<!-- COMBO_SECTION_PLANS_START -->";
const END = "<!-- COMBO_SECTION_PLANS_END -->";
const HEADER = `${START}\n| Section | Platform | Skills | Reason | Status | Verification | Checks | Paths | Planned revision | Revision | Source SHA-256 | Skill-lock SHA-256 | Verified at |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|`;

export function ensureSectionPlanTable(text) {
  if (text.includes(START) && text.includes(END)) return text;
  return `${text.trimEnd()}\n\n## Section plans\n${HEADER}\n${END}\n`;
}

export function readSectionPlans(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < start) return [];
  return text.slice(start + START.length, end).split(/\r?\n/).flatMap((line) => {
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (![5, 6, 10, 11, 12, 13].includes(cells.length) || cells[0] === "Section" || cells[0].startsWith("--")) return [];
    const modern = cells.length >= 11;
    const scoped = cells.length === 12 || cells.length === 13;
    const planned = cells.length === 13;
    const checksCell = modern ? cells[6] : "";
    const pathsCell = scoped ? cells[7] : "";
    const metadataOffset = scoped ? 2 : modern ? 1 : 0;
    let paths = [];
    if (pathsCell) {
      try {
        const parsedPaths = JSON.parse(pathsCell);
        if (Array.isArray(parsedPaths) && parsedPaths.every((entry) => typeof entry === "string")) paths = parsedPaths;
      } catch { /* Invalid stored scopes are reported as missing verification paths by doctor. */ }
    }
    return [{
      section: cells[0], platform: cells[1], skills: cells[2].split(",").map((skill) => skill.trim()).filter(Boolean),
      reason: cells[3], status: cells[4], verification: cells[5] || "",
      checks: checksCell ? (() => {
        try {
          const parsed = JSON.parse(decodeURIComponent(checksCell));
          if (Array.isArray(parsed)) return parsed.filter((check) => check && typeof check.name === "string");
        } catch { /* Read the legacy comma-separated check format below. */ }
        return checksCell.split(",").map((entry) => {
          const [name, outcome] = entry.trim().split("=");
          return name && outcome ? { name, outcome } : null;
        }).filter(Boolean);
      })() : [],
      paths,
      plannedRevision: planned ? (cells[8] || "") : "",
      revision: cells[planned ? 9 : 6 + metadataOffset] || "", sourceSha256: cells[planned ? 10 : 7 + metadataOffset] || "",
      skillLockSha256: cells[planned ? 11 : 8 + metadataOffset] || "", verifiedAt: cells[planned ? 12 : 9 + metadataOffset] || "",
    }];
  });
}

export function writeSectionPlan(text, plan) {
  const rows = readSectionPlans(text).filter((entry) => entry.section !== plan.section);
  rows.push(plan);
  rows.sort((a, b) => a.section.localeCompare(b.section));
  const block = [HEADER, ...rows.map((entry) => `| ${[
    entry.section, entry.platform, entry.skills.join(", "), entry.reason, entry.status,
    entry.verification || "", encodeURIComponent(JSON.stringify(entry.checks || [])),
    JSON.stringify(entry.paths || []), entry.plannedRevision || "", entry.revision || "", entry.sourceSha256 || "", entry.skillLockSha256 || "", entry.verifiedAt || "",
  ].join(" | ")} |`), END].join("\n");
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start >= 0 && end >= start) return `${text.slice(0, start)}${block}${text.slice(end + END.length)}`;
  return `${text.trimEnd()}\n\n## Section plans\n${block}\n`;
}

export function setSectionPlanStatus(text, section, status, evidence = {}) {
  const plan = readSectionPlans(text).find((entry) => entry.section === section);
  const details = typeof evidence === "string" ? { verification: evidence } : evidence;
  const cleared = status === "done" ? {} : { verification: "", checks: [], revision: "", sourceSha256: "", skillLockSha256: "", verifiedAt: "" };
  return plan ? writeSectionPlan(text, { ...plan, ...cleared, ...details, status }) : text;
}

export function planMatches(text, { section, platform, skills }) {
  const plan = readSectionPlans(text).find((entry) => entry.section === section && entry.platform === platform);
  if (!plan || !["planned", "installed", "building", "verifying", "done"].includes(plan.status)) return false;
  const expected = [...new Set(plan.skills)].sort();
  const requested = [...new Set(skills)].sort();
  return expected.length === requested.length && expected.every((skill, index) => skill === requested[index]);
}
