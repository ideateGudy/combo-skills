#!/usr/bin/env node
import { execFileSync as defaultExecFileSync } from "node:child_process";

export function inspectCatalog({ root, noUpdate = false, dryRun = false, execFileSync = defaultExecFileSync }) {
  let revision = "unknown";
  let updateAttempted = false;
  let updateFailed = false;
  let updateMessage = "";
  let warning = "";
  try {
    revision = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    if (!noUpdate && !dryRun) {
      updateAttempted = true;
      updateMessage = execFileSync("git", ["-C", root, "pull", "--ff-only"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    }
  } catch (error) {
    updateFailed = updateAttempted;
    warning = `catalog update failed; continuing with local revision ${revision}: ${error.message.split(/\r?\n/)[0]}`;
  }
  try {
    revision = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    const dirty = execFileSync("git", ["-C", root, "status", "--porcelain"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 }).trim();
    return {
      revision,
      dirty: Boolean(dirty),
      update: noUpdate || dryRun ? "skipped" : updateFailed ? "failed" : updateAttempted ? "attempted" : "failed",
      updateMessage,
      warning,
      record: `${revision}; local changes: ${dirty ? "yes" : "no"}; update: ${noUpdate || dryRun ? "skipped" : updateFailed ? "failed" : updateAttempted ? "attempted" : "failed"}`,
    };
  } catch {
    return { revision, dirty: false, update: updateAttempted ? "attempted" : "skipped", updateMessage, warning, record: revision };
  }
}
