// npx tsx examples/13-structured-output/src/main.ts "Potluck at Rupa's place next Saturday 7pm, Vedika and Arjun coming, pls confirm"
import { anthropic } from "@gurukula/karta";
import { extractEvent } from "./extract.js";

const msg =
  process.argv[2] ??
  "Hey all! Diwali potluck at the community hall in Aigle on 14 Nov, starting 18:30. Priya + Karthik confirmed. Reply if you're in 🙏";

const model = anthropic({ apiKey: process.env.ANTHROPIC_API_KEY!, model: process.env.MODEL });
const { object, attempts } = await extractEvent(model, msg);

// `object` is fully typed: object.date is string, object.time is string | null, ...
console.log(JSON.stringify(object, null, 2));
console.log(`(validated in ${attempts} attempt${attempts > 1 ? "s" : ""})`);
