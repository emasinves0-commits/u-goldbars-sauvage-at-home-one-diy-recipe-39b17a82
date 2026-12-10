import { writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `Sauvage at Home, 10 g at 20% (original, from public notes)
Concentrate 2.00 g: ambroxan 1.09 g; bergamot FCF oil 0.40 g; lavender oil 0.28 g; Sichuan pepper oil 0.07 g; vanilla absolute 10% 0.12 g; star anise oil 0.04 g. Add 8.00 g perfumer's alcohol (96%): 10 g at 20%.
Balance: ambroxan is 54% of the concentrate, the mineral-woody hum of Sauvage; diluted ambroxan lands near 5%, paler. FCF bergamot sparkles, no sun-sensitised skin. Pepper + anise under 6%: lavender fresh-spicy, never medicinal; vanilla only rounds the base.
Method: warm alcohol in a 40°C water bath; dissolve ambroxan and vanilla; cool; stir in lavender, pepper, anise, bergamot last. Rest 48 h, dilute, macerate 21 days dark, shake daily week 1. Day 7 blotter: flat opening, +2 drops bergamot; soapy heart, −0.05 g lavender next time.
Safety: patch-test inner elbow 24 h; stop if irritated. Ethanol flammable: ventilate, no flames/heat, avoid eyes, never ingest. Store labelled dark glass, cool, away from children.`;

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`entry length ${chars} outside 1..1000 characters`);
  }
  if (!/\S/.test(text)) {
    throw new Error("entry is only white space");
  }
  const required = [
    "bergamot",
    "Sichuan pepper",
    "lavender",
    "star anise",
    "ambroxan",
    "vanilla",
    "macerate",
    "patch-test",
  ];
  for (const needle of required) {
    if (!text.toLowerCase().includes(needle.toLowerCase())) {
      throw new Error(`entry is missing required element: ${needle}`);
    }
  }
}

function outputDir(): string {
  return (
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output"
  );
}

validate(ENTRY);
const dir = outputDir();
mkdirSync(dir, { recursive: true });
const file = join(dir, "entry.txt");
writeFileSync(file, ENTRY, "utf8");
chmodSync(file, 0o644);
