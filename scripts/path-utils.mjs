import fs from "node:fs";
import path from "node:path";

/**
 * Resolve a filesystem path to its canonical native realpath
 * (resolving both POSIX symlinks and Windows 8.3 short paths).
 */
export function realPath(targetPath) {
  return fs.realpathSync.native(targetPath);
}

/**
 * Compute a POSIX-normalized relative path between two canonical realpaths.
 */
export function toPosixRelative(from, to) {
  return path.relative(realPath(from), realPath(to)).replaceAll(path.sep, "/");
}
