import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { HARNESSES, ROOT, resolveHarness } from "../scripts/lib.mjs";
export const runRawNode = (args, opts = {}) =>
  execFileSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", ...opts });

export const runNode = (args, opts = {}) => {
  if (args[0] === "scripts/install.mjs" && (args.includes("--baseline") || args.includes("--skills")) && !args.includes("--no-update")) {
    args = [...args, "--no-update"];
  }
  if (args[0] === "scripts/install.mjs" && args.includes("--skills")) {
    const value = (flag) => { const index = args.indexOf(flag); return index < 0 ? undefined : args[index + 1]; };
    const target = value("--target") || process.cwd();
    const agent = value("--agent") || "antigravity";
    const platform = value("--platform");
    const activeFile = path.join(target, resolveHarness(agent).dir, "ACTIVE_SKILLS.md");
    if (!fs.existsSync(activeFile)) {
      runRawNode(["scripts/install.mjs", "--platform", platform, "--baseline", "--no-update", "--target", target, "--agent", agent], opts);
    }
    const planArgs = ["scripts/plan.mjs", "--platform", platform, "--section", value("--section"), "--skills", value("--skills"), "--reason", "CLI test plan", "--path", ".", "--target", target, "--agent", agent];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "--allow-cross") planArgs.push("--allow-cross", args[i + 1]);
    }
    if (args.includes("--ui-design")) planArgs.push("--ui-design");
    runRawNode(planArgs, opts);
  }
  return runRawNode(args, opts);
};
