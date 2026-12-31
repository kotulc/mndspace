#!/usr/bin/env node
/** **Is a hosted space whole?** Asks an address for what a reader, a site and the owner need, and says what is
 *  missing. Reads only: `npm run hosted -- https://space.example.org` */
const at = process.argv[2] && new URL(process.argv[2].replace(/\/*$/, "/"));
if (!at) { console.error("  Say which address: npm run hosted -- https://space.example.org"); process.exit(1); }

const ask = async (path, options) => {
  const reply = await fetch(new URL(path, at), { redirect: "manual", signal: AbortSignal.timeout(20_000), ...options });
  const text = await reply.text();
  let said; try { said = JSON.parse(text); } catch { /* a page */ }
  return { status: reply.status, headers: reply.headers, text, said };
};
const need = (that, why) => { if (!that) throw new Error(why); };
const status = (got, wanted) => need(got.status === wanted, `answered ${got.status}, not ${wanted}`);

const CHECKS = {
  "it runs": async () => status(await ask("health"), 200),
  "the home page": async () => { const got = await ask(""); status(got, 200); need(/<title>/i.test(got.text), "is no page"); },
  "it knows its address": async () => {
    const { said } = await ask("api/network");
    need(said?.url === at.href, `says it is at ${said?.url}. Set MND_URL to ${at.origin}`);
  },
  "every site is read": async () => {
    const { said } = await ask("api/network");
    const empty = said.sites.filter((s) => !s.pages).map((s) => s.name);
    need(said.sites.length && !empty.length, empty.length ? `no pages yet from ${empty.join(", ")}. A first reading takes a minute` : "has no sites");
    return `${said.sites.length} sites, ${said.sites.reduce((n, s) => n + s.pages, 0)} pages`;
  },
  "search": async () => {
    const { said } = await ask("api/search?q=diagram");
    const sites = new Set(said?.results?.map((r) => r.site.name));
    need(sites.size, "finds nothing");
    return `finds pages on ${sites.size} site${sites.size === 1 ? "" : "s"}`;
  },
  "sites elsewhere may ask": async () => need((await ask("api/search?q=diagram", { headers: { origin: "https://example.org" } })).headers.get("access-control-allow-origin") === "*", "are turned away. A private network does this on purpose"),
  "activity": async () => { const { said } = await ask("api/activity"); need(said?.activity?.length, "is empty"); },
  "the system": async () => { const { said } = await ask("api/system"); need(said?.cards?.length, "has no cards"); return `${said.cards.length} cards`; },
  "the feed's links": async () => {
    const got = await ask("rss.xml");
    if (got.status === 404) return "none here";
    const other = [...got.text.matchAll(/<link>(https?:\/\/[^/<]+)/g)].map((m) => m[1]).find((o) => o !== at.origin);
    need(!other, `lead to ${other}. Set MND_URL, then build again`);
  },
  "managing takes a key": async () => { status(await ask("-/api/sites"), 401); need((await ask("-/admin")).status === 302, "the admin page opens without one"); },
  "secure": async () => need(at.protocol === "https:" || /^(localhost|127\.)/.test(at.hostname), "is not on https"),
};

let failed = 0;
for (const [name, check] of Object.entries(CHECKS)) {
  try { const more = await check(); console.log(`  ok    ${name}${more ? `: ${more}` : ""}`); }
  catch (error) { failed++; console.log(`  FAIL  ${name}: ${error.message}`); }
}
console.log(failed ? `\n  ${failed} to look at` : "\n  All good");
process.exitCode = failed ? 1 : 0;
