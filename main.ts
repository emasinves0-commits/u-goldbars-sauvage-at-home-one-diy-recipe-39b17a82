import { writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `Sauvage at Home (original, not Dior's formula)
Concentrate 10 g: ambroxan crystals 4.60 g; bergamot FCF 2.30 g; lavender 1.60 g; Sichuan pepper 0.50 g; vanilla absolute 10% 0.80 g; star anise 0.20 g. Perfumer's alcohol 40 g (20%). Scale/syringe.
Architecture: bergamot opens, lavender heart spiced, ambroxan-vanilla base. Ambroxan 46% (9.2% finished): mineral hum, bergamot, lavender radiating. FCF bergamot: sparkle, sun-safe; pepper 5%, anise 2%: lavender fresh-spicy; vanilla softens. Wear: sparkle, lavender 1 h, ambroxan 6 h+.
Method: warm 5 g alcohol (40°C), stir ambroxan, vanilla clear, add lavender, pepper, anise, bergamot last: concentrate. Macerate 14 days, shake daily; add other 35 g; rest 14 days; chill-filter if cloudy; wait 48 h. Day-7: flat +10 drops bergamot; soapy −0.25 g lavender.
Safety: check IFRA limits, cut any over. Patch-test elbow 24 h, stop if irritated; gloves. Ethanol flammable: ventilate, no flames/heat, avoid eyes. Store labelled, dark/cool, from children.`;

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
