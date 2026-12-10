import { writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `Sauvage at Home (original, not Dior's formula), 20%
Concentrate 10 g: ambroxan crystals 4.60 g; bergamot FCF 2.40 g; lavender 1.60 g; Sichuan pepper 0.50 g; vanilla absolute 10% 0.70 g; star anise 0.20 g. Alcohol 96% 40 g. Finished %: ambroxan 9.2, bergamot 4.8, lavender 3.2, pepper 1.0, anise 0.4.
Smell arc: 0-15 min icy bergamot + pepper tingle; 1 h peppered lavender, anise a whisper; 6 h+ mineral ambroxan hum, vanilla softens it. FCF sun-safe; pepper 5% sparkles, more turns medicinal.
Method: water bath 40C (no flame), stir ambroxan in 8 g alcohol till no grit (~10 min); vanilla, lavender, pepper, anise, bergamot last. Macerate 14 days, shake daily; add 32 g, rest 14 days; chill-filter if cloudy, wait 48 h. Blotter week 3: flat +10 drops bergamot; soapy -0.25 g lavender; medicinal halve anise.
Safety: check IFRA, cut any over. Patch-test elbow 24 h, stop if irritated; gloves, ventilate. Flammable: no flames/heat, avoid eyes, never ingest. Store labelled, dark/cool, from children.`;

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
