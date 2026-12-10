import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TITLE_LINE =
  "Sauvage at Home (original, not Dior's formula), 20%";
const CONCENTRATE_LINE =
  "Concentrate 10 g: ambroxan crystals 4.60 g; bergamot FCF 2.40 g; lavender 1.60 g; Sichuan pepper 0.50 g; vanilla absolute 10% 0.70 g; star anise 0.20 g. Alcohol 96% 40 g. Finished %: ambroxan 9.2, bergamot 4.8, lavender 3.2, pepper 1.0, anise 0.4.";
const ARC_LINE =
  "Smell arc: 0-15 min icy bergamot + pepper tingle; 1 h peppered lavender, anise a whisper; 6 h+ mineral ambroxan hum, vanilla softens it. FCF sun-safe; pepper 5% sparkles, more turns medicinal.";
const METHOD_LINE =
  "Method: water bath 40C (no flame), stir ambroxan in 8 g alcohol till no grit (~10 min); vanilla, lavender, pepper, anise, bergamot last. Macerate 14 days, shake daily; add 32 g, rest 14 days; chill-filter if cloudy, wait 48 h. Blotter week 3: flat +10 drops bergamot; soapy -0.25 g lavender; medicinal halve anise.";
const SAFETY_OPENING =
  "Safety: check IFRA, cut any over. Patch-test elbow 24 h, stop if irritated; gloves, ventilate.";
const SAFETY_CLOSING =
  "Flammable: no flames/heat, avoid eyes, never ingest. Store labelled, dark/cool, from children.";

function joinParts(parts: string[]): string {
  const cleaned = parts.map((part) => part.trim());
  cleaned.forEach((part, index) => {
    if (part.length === 0) {
      throw new Error(`part ${index + 1} must not be empty`);
    }
  });
  return cleaned.join(" ");
}

const SAFETY_LINE = joinParts([SAFETY_OPENING, SAFETY_CLOSING]);

const EXPECTED_LENGTH = 997;
const EXPECTED_LINE_COUNT = 5;
const OUTPUT_FILENAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

function resolveOutputDir(): string {
  const fromMakefun = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromMakefun !== undefined && fromMakefun.length > 0) {
    return fromMakefun;
  }
  const fromGeneric = process.env.OUTPUT_DIR;
  if (fromGeneric !== undefined && fromGeneric.length > 0) {
    return fromGeneric;
  }
  return DEFAULT_OUTPUT_DIR;
}

function collectLines(): string[] {
  const lines: string[] = [];
  lines.push(TITLE_LINE);
  lines.push(CONCENTRATE_LINE);
  lines.push(ARC_LINE);
  lines.push(METHOD_LINE);
  lines.push(SAFETY_LINE);
  return lines;
}

function validateLine(line: string, index: number): void {
  if (line.length === 0) {
    throw new Error(`line ${index + 1} must not be empty`);
  }
  if (line.includes("\r")) {
    throw new Error(`line ${index + 1} must not contain carriage returns`);
  }
  if (line.includes("\n")) {
    throw new Error(`line ${index + 1} must not contain embedded newlines`);
  }
  if (line.trim() !== line) {
    throw new Error(`line ${index + 1} must not have surrounding whitespace`);
  }
}

function composeEntry(): string {
  const lines = collectLines();
  if (lines.length !== EXPECTED_LINE_COUNT) {
    throw new Error(
      `expected ${EXPECTED_LINE_COUNT} lines, got ${lines.length}`,
    );
  }
  lines.forEach((line, index) => {
    validateLine(line, index);
  });
  const text = lines.join("\n");
  validateEntryText(text);
  return text;
}

function validateEntryText(text: string): void {
  if (text.length !== EXPECTED_LENGTH) {
    throw new Error(
      `entry length mismatch: expected ${EXPECTED_LENGTH}, got ${text.length}`,
    );
  }
  if (text.endsWith("\n")) {
    throw new Error("entry must not end with a trailing newline");
  }
  const byteLength = Buffer.byteLength(text, "utf8");
  if (byteLength !== EXPECTED_LENGTH) {
    throw new Error(
      `entry byte length mismatch: expected ${EXPECTED_LENGTH}, got ${byteLength}`,
    );
  }
  const newlineCount = text.split("\n").length - 1;
  if (newlineCount !== EXPECTED_LINE_COUNT - 1) {
    throw new Error(
      `entry newline mismatch: expected ${EXPECTED_LINE_COUNT - 1}, got ${newlineCount}`,
    );
  }
  if (text.includes("\r")) {
    throw new Error("entry must use LF line endings only");
  }
}

function writeEntry(outputDir: string, text: string): string {
  mkdirSync(outputDir, { recursive: true });
  const targetPath = join(outputDir, OUTPUT_FILENAME);
  writeFileSync(targetPath, text, { encoding: "utf8" });
  chmodSync(targetPath, 0o644);
  return targetPath;
}

function verifyEntry(targetPath: string, expected: string): void {
  const actual = readFileSync(targetPath, { encoding: "utf8" });
  if (actual !== expected) {
    throw new Error("written entry.txt does not match the composed text");
  }
  if (actual.length !== EXPECTED_LENGTH) {
    throw new Error("written entry.txt has an unexpected length");
  }
}

function main(): void {
  const outputDir = resolveOutputDir();
  const text = composeEntry();
  const targetPath = writeEntry(outputDir, text);
  verifyEntry(targetPath, text);
}

try {
  main();
} catch (error: unknown) {
  const message =
    error instanceof Error ? error.message : "unknown failure while writing entry";
  console.error(message);
  process.exit(1);
}
