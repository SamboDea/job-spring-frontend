import countries from "world-countries";
import { writeFileSync, mkdirSync } from "node:fs";

const data = countries
  .map((c) => ({
    name: c.name.common,
    code: c.cca2,
    dialCode: c.idd.root
      ? c.idd.root + (c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : "")
      : "",
    flag: c.flag,
    region: c.region,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

// put Cambodia first
const kh = data.findIndex((c) => c.code === "KH");
data.unshift(...data.splice(kh, 1));

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/countries.json", JSON.stringify(data, null, 2));
console.log(`Generated ${data.length} countries`);
