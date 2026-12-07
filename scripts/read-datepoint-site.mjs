// The Date Point resmi sitesini oku ve oyunları çıkar
import ZAI from "z-ai-web-dev-sdk";

async function main() {
  const zai = await ZAI.create();
  const urls = [
    "https://www.thedatepoint.com",
    "https://apps.apple.com/tr/app/the-date-point/id6758995007?l=tr",
  ];
  for (const url of urls) {
    try {
      const res = await zai.functions.invoke("page_reader", { url });
      console.log(`\n########## ${url} ##########`);
      const content = typeof res === "string" ? res : res?.content ?? JSON.stringify(res);
      console.log(String(content).slice(0, 6000));
    } catch (e) {
      console.error(`Failed: ${url}`, e.message);
    }
  }
}

main().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
