import { writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `Sauvage at Home, 20%
Concentrate 10 g (% conc/fin): ambroxan crystals 4.60 g (46/9.2); bergamot FCF 2.30 g (23/4.6); lavender 1.60 g (16/3.2); Sichuan pepper 0.50 g (5/1.0); vanilla 10% 0.80 g (8/0.16 pure); star anise 0.20 g (2/0.4). DPG 3 g, alcohol 37 g. Halve→25 g.
Bergamot top, peppered lavender heart, ambroxan-vanilla base. Pepper 5% tingle (8%+ medicinal); anise 2% whisper (4%+ licorice); vanilla rounds. 2 sprays: sparkle+tingle 0-15 min; lavender 1 h; ambroxan hum 6 h+. FCF sun-safe.
Method: ambroxan won't clear in alcohol: dissolve in DPG 40°C bath, no flame; vanilla, lavender, pepper, anise, bergamot last. Macerate 14 d, shake daily; add alcohol, rest 14 d; chill-filter if cloudy, rest 48 h. Judge week 3, not day-7 (harshness). Add-only fixes (can't unmix): flat +10 drops bergamot; soapy +5 vanilla; medicinal +5 lavender.
Safety: fin % under IFRA Cat 4 caps. Patch-test 24 h, stop if irritated; ventilate. Flammable: no flame/heat, never ingest. Label+date; dark, from kids.`;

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
