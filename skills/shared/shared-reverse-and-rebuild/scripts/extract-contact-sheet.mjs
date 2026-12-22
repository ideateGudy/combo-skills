#!/usr/bin/env node
/**
 * Extracts a 3x2 contact sheet JPG from a reference .mp4 video using ffmpeg/ffprobe.
 * Works even on AI models that do not natively accept video attachments.
 *
 * Usage:
 *   node skills/shared/shared-reverse-and-rebuild/scripts/extract-contact-sheet.mjs --in reference/demo.mp4 --out reference/demo-sheet.jpg
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

function getArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

function findBinary(name) {
  try {
    execFileSync(name, ['-version'], { stdio: 'ignore' });
    return name;
  } catch {
    // Fallback for Windows WinGet installs before shell restart
    if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
      const pkgRoot = join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Packages');
      if (existsSync(pkgRoot)) {
        for (const dir of readdirSync(pkgRoot)) {
          if (!dir.toLowerCase().includes('ffmpeg')) continue;
          const sub = join(pkgRoot, dir);
          for (const inner of readdirSync(sub)) {
            const candidate = join(sub, inner, 'bin', `${name}.exe`);
            if (existsSync(candidate)) return candidate;
          }
        }
      }
    }
    throw new Error(`Could not find ${name}. Install FFmpeg globally (e.g. winget install Gyan.FFmpeg).`);
  }
}

const input = getArg('--in', '');
const output = getArg('--out', '');
if (!input || !output) {
  console.error('Usage: node extract-contact-sheet.mjs --in <video.mp4> --out <sheet.jpg>');
  process.exit(1);
}

const ffmpeg = findBinary('ffmpeg');
const ffprobe = findBinary('ffprobe');

const durRaw = execFileSync(
  ffprobe,
  ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', input],
  { encoding: 'utf8' },
).trim();
const duration = Number(durRaw);
if (!Number.isFinite(duration) || duration <= 0) {
  throw new Error(`Invalid video duration for ${input}: ${durRaw}`);
}

const fps = 6 / duration;
execFileSync(
  ffmpeg,
  ['-y', '-i', input, '-vf', `fps=${fps},scale=640:-1,tile=3x2`, '-frames:v', '1', output, '-loglevel', 'error'],
  { stdio: 'inherit' },
);
console.log(`Extracted 3x2 contact sheet: ${output} (duration: ${duration.toFixed(1)}s)`);
