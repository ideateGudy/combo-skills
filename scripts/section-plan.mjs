#!/usr/bin/env node
const START = "<!-- COMBO_SECTION_PLANS_START -->";
const END = "<!-- COMBO_SECTION_PLANS_END -->";
const HEADER = `${START}\n| Section | Platform | Skills | Reason | Status | Evidence |\n|---|---|---|---|---|---|`;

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
    if (![5, 6].includes(cells.length) || cells[0] === "Section" || cells[0].startsWith("--")) return [];
    return [{ section: cells[0], platform: cells[1], skills: cells[2].split(",").map((skill) => skill.trim()).filter(Boolean), reason: cells[3], status: cells[4], evidence: cells[5] || "" }];
  });
}

export function writeSectionPlan(text, plan) {
  const rows = readSectionPlans(text).filter((entry) => entry.section !== plan.section);
  rows.push(plan);
  rows.sort((a, b) => a.section.localeCompare(b.section));
  const block = [HEADER, ...rows.map((entry) => `| ${entry.section} | ${entry.platform} | ${entry.skills.join(", ")} | ${entry.reason} | ${entry.status} | ${entry.evidence || ""} |`), END].join("\n");
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start >= 0 && end >= start) return `${text.slice(0, start)}${block}${text.slice(end + END.length)}`;
  return `${text.trimEnd()}\n\n## Section plans\n${block}\n`;
}

export function setSectionPlanStatus(text, section, status, evidence = "") {
  const plan = readSectionPlans(text).find((entry) => entry.section === section);
  return plan ? writeSectionPlan(text, { ...plan, status, evidence }) : text;
}

export function planMatches(text, { section, platform, skills }) {
  const plan = readSectionPlans(text).find((entry) => entry.section === section && entry.platform === platform);
  if (!plan || !["planned", "installed", "building", "verifying", "done"].includes(plan.status)) return false;
  const expected = [...new Set(plan.skills)].sort();
  const requested = [...new Set(skills)].sort();
  return expected.length === requested.length && expected.every((skill, index) => skill === requested[index]);
}
