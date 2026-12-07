// Date Point uygulaması oyun araştırması (backend script)
import ZAI from "z-ai-web-dev-sdk";

const QUERIES = [
  "Date Point uygulaması oyunlar çift",
  "Date Point app couple games",
  "Date Point çift uygulaması Google Play",
  "DatePoint relationship app games features",
];

async function main() {
  const zai = await ZAI.create();
  const seen = new Set();
  for (const q of QUERIES) {
    try {
      const results = await zai.functions.invoke("web_search", {
        query: q,
        num: 8,
      });
      console.log(`\n===== QUERY: ${q} =====`);
      for (const r of results) {
        if (seen.has(r.url)) continue;
        seen.add(r.url);
        console.log(`- ${r.name}`);
        console.log(`  ${r.url}`);
        console.log(`  ${String(r.snippet || "").slice(0, 300)}`);
      }
    } catch (e) {
      console.error(`Query failed: ${q}`, e.message);
    }
  }
}

main().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
