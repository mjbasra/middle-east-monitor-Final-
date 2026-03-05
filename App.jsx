import { useState, useEffect, useCallback } from "react";

/* ═══ SOURCES ═══ */
const RSS_FEEDS = [
  { url: "https://www.aljazeera.com/xml/rss/all.xml", source: "Al Jazeera", credibility: "high" },
  { url: "http://feeds.bbci.co.uk/news/world/middle_east/rss.xml", source: "BBC", credibility: "high" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml", source: "NY Times", credibility: "high" },
  { url: "https://www.theguardian.com/world/middleeast/rss", source: "The Guardian", credibility: "high" },
  { url: "https://feeds.washingtonpost.com/rss/world", source: "Washington Post", credibility: "high" },
  { url: "https://english.alarabiya.net/tools/rss", source: "Al Arabiya", credibility: "high" },
  { url: "https://www.arabnews.com/rss.xml", source: "Arab News", credibility: "high" },
  { url: "https://www.middleeasteye.net/rss", source: "Middle East Eye", credibility: "high" },
  { url: "https://www.newarab.com/rss", source: "The New Arab", credibility: "medium" },
  { url: "https://www.al-monitor.com/rss", source: "Al-Monitor", credibility: "high" },
  { url: "https://english.aawsat.com/home/article/rss.aspx", source: "Asharq Al-Awsat", credibility: "high" },
  { url: "https://www.jpost.com/rss/rssfeedsfrontpage.aspx", source: "Jerusalem Post", credibility: "high" },
  { url: "https://www.timesofisrael.com/feed/", source: "Times of Israel", credibility: "high" },
  { url: "https://www.iranintl.com/en/feed", source: "Iran Intl", credibility: "medium" },
  { url: "https://www.rudaw.net/english/rss", source: "Rudaw", credibility: "medium" },
  { url: "https://thecradle.co/feed", source: "The Cradle", credibility: "medium" },
  { url: "https://gulfnews.com/rss/uae", source: "Gulf News", credibility: "high" },
  { url: "https://www.egyptindependent.com/feed/", source: "Egypt Independent", credibility: "medium" },
  { url: "https://www.middleeastmonitor.com/feed/", source: "MEMO", credibility: "medium" },
  { url: "https://english.almayadeen.net/rss", source: "Al Mayadeen", credibility: "medium" },
];
const TELEGRAM_CHANNELS = [
  { username: "ClashReport", source: "Clash Report", credibility: "medium" },
  { username: "Middle_East_Spectator", source: "ME Spectator", credibility: "medium" },
];
const RSS_PROXIES = [
  (u) => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(u)}`,
  (u) => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}`,
];
const REFRESH_MS = 300000;
const FETCH_TIMEOUT = 10000;
const LOGO_SRC = "data:image/png;base64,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ldpnSVntNXIwxunpqVrJCwkEt5d+JIBx26D4L1eEGN9GbGbV6TlhqLZpChlrITyZVVvKpmDviHSE4P1YWSERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERB8REQYO1N4Xdr79qf7+VEd5p5pZ5qipip60sjnkkeXk4wSzBJwI+I69lkDb/AGx0PoGprqnSVghtktcGNnLJHvy1meIbyJ4jqTgYyTkr2KIPuAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIg//Z";

/* ═══ COUNTRY KEYWORDS (improved specificity) ═══ */
const CK = {
  iraq:["iraq","iraqi","baghdad","basra","kurdistan","mosul","nineveh","erbil","kirkuk","peshmerga","tikrit","fallujah","karbala","najaf"],
  iran:["iran","iranian","tehran","fordow","khamenei","irgc","natanz","raisi","pezeshkian","isfahan","qom","persian gulf"],
  israel:["israel","israeli","palestine","palestinian","gaza","west bank","netanyahu","hamas","tel aviv","jerusalem","idf","jenin","ramallah","nablus","hebron","rafah","khan younis","knesset","zionist","settler","occupation","intifada"],
  syria:["syria","syrian","damascus","aleppo","idlib","hts","latakia","deir ez-zor","raqqa","assad regime"],
  lebanon:["lebanon","lebanese","beirut","hezbollah","nasrallah","tripoli lebanon","sidon","tyre lebanon","baalbek"],
  yemen:["yemen","yemeni","houthi","sanaa","aden","ansar allah","marib","hodeidah","red sea attack"],
  uae:["uae","emirates","emirati","abu dhabi","dubai","sharjah","ajman"],
  saudi:["saudi","riyadh","jeddah","mecca","medina","neom","vision 2030","mbs","saudi aramco","kingdom of saudi"],
  jordan:["jordanian","amman jordan","king abdullah","jordan valley","petra jordan","aqaba"],
  egypt:["egypt","egyptian","cairo","sisi","suez","sinai","alexandria egypt","nile","aswan"],
  qatar:["qatar","qatari","doha","al jazeera qatar","al thani"],
  bahrain:["bahrain","bahraini","manama"],
  kuwait:["kuwait","kuwaiti","kuwait city"],
};
const TK = {
  conflict:["military","attack","strike","missile","bomb","war","troops","killed","airstrike","drone","weapon","combat","battle","ceasefire","hostage","militant","explosion","shelling","offensive","rocket","casualties","wounded","clashes"],
  politics:["president","minister","election","parliament","government","diplomacy","summit","agreement","treaty","vote","sanction","negotiate","talks","embassy","foreign affairs","bilateral","coalition"],
  economics:["economy","economic","oil","trade","investment","market","billion","million","bank","finance","export","currency","budget","gdp","inflation","revenue","debt"],
  social:["protest","rally","demonstrat","activist","rights","refugee","humanitarian","crisis","women","education","health","displacement","aid"],
};

/* ═══ TRANSLATIONS ═══ */
const T = {
  en:{title:"Middle East Monitor",subtitle:"Live News & Intelligence",search:"Search headlines...",high:"Verified",medium:"Standard",low:"Unverified",readMore:"Tap to read",readLess:"Show less",live:"LIVE",madeBy:"Made by MJ",noResults:"No stories found",noResultsSub:"Try adjusting your filters",lang:"\u0639\u0631\u0628\u064A",briefing:"AI Briefing",comingSoon:"Coming Soon",comingSoonMsg:"AI-powered intelligence briefings are coming soon. Stay tuned.",close:"Close",allNews:"Latest",stories:"stories",lastUpdated:"Updated",retry:"Retry",demo:"Showing cached headlines"},
  ar:{title:"\u0645\u0631\u0627\u0642\u0628 \u0627\u0644\u0634\u0631\u0642 \u0627\u0644\u0623\u0648\u0633\u0637",subtitle:"\u0623\u062E\u0628\u0627\u0631 \u0648\u0627\u0633\u062A\u062E\u0628\u0627\u0631\u0627\u062A \u0645\u0628\u0627\u0634\u0631\u0629",search:"\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646...",high:"\u0645\u0648\u062B\u0642",medium:"\u0639\u0627\u062F\u064A",low:"\u063A\u064A\u0631 \u0645\u0648\u062B\u0642",readMore:"\u0627\u0636\u063A\u0637 \u0644\u0644\u0642\u0631\u0627\u0621\u0629",readLess:"\u0623\u0642\u0644",live:"\u0645\u0628\u0627\u0634\u0631",madeBy:"\u0635\u0646\u0639 \u0628\u0648\u0627\u0633\u0637\u0629 MJ",noResults:"\u0644\u0627 \u062A\u0648\u062C\u062F \u0623\u062E\u0628\u0627\u0631",noResultsSub:"\u062D\u0627\u0648\u0644 \u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0641\u0644\u0627\u062A\u0631",lang:"EN",briefing:"\u0645\u0644\u062E\u0635 AI",comingSoon:"\u0642\u0631\u064A\u0628\u0627\u064B",comingSoonMsg:"\u0645\u0644\u062E\u0635\u0627\u062A \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0642\u0627\u062F\u0645\u0629 \u0642\u0631\u064A\u0628\u0627\u064B.",close:"\u0625\u063A\u0644\u0627\u0642",allNews:"\u0622\u062E\u0631 \u0627\u0644\u0623\u062E\u0628\u0627\u0631",stories:"\u062E\u0628\u0631",lastUpdated:"\u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B",retry:"\u0625\u0639\u0627\u062F\u0629",demo:"\u0639\u0631\u0636 \u0639\u0646\u0627\u0648\u064A\u0646 \u0645\u062E\u0632\u0646\u0629"},
};
const COUNTRIES=[{id:"all",en:"All",ar:"\u0627\u0644\u0643\u0644",flag:"\uD83C\uDF0D"},{id:"iraq",en:"Iraq",ar:"\u0627\u0644\u0639\u0631\u0627\u0642",flag:"\uD83C\uDDEE\uD83C\uDDF6"},{id:"iran",en:"Iran",ar:"\u0625\u064A\u0631\u0627\u0646",flag:"\uD83C\uDDEE\uD83C\uDDF7"},{id:"israel",en:"Israel / Palestine",ar:"\u0641\u0644\u0633\u0637\u064A\u0646 / \u0625\u0633\u0631\u0627\u0626\u064A\u0644",flag:"\uD83C\uDDEE\uD83C\uDDF1\uD83C\uDDF5\uD83C\uDDF8"},{id:"syria",en:"Syria",ar:"\u0633\u0648\u0631\u064A\u0627",flag:"\uD83C\uDDF8\uD83C\uDDFE"},{id:"lebanon",en:"Lebanon",ar:"\u0644\u0628\u0646\u0627\u0646",flag:"\uD83C\uDDF1\uD83C\uDDE7"},{id:"yemen",en:"Yemen",ar:"\u0627\u0644\u064A\u0645\u0646",flag:"\uD83C\uDDFE\uD83C\uDDEA"},{id:"uae",en:"UAE",ar:"\u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062A",flag:"\uD83C\uDDE6\uD83C\uDDEA"},{id:"saudi",en:"Saudi Arabia",ar:"\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629",flag:"\uD83C\uDDF8\uD83C\uDDE6"},{id:"jordan",en:"Jordan",ar:"\u0627\u0644\u0623\u0631\u062F\u0646",flag:"\uD83C\uDDEF\uD83C\uDDF4"},{id:"egypt",en:"Egypt",ar:"\u0645\u0635\u0631",flag:"\uD83C\uDDEA\uD83C\uDDEC"},{id:"qatar",en:"Qatar",ar:"\u0642\u0637\u0631",flag:"\uD83C\uDDF6\uD83C\uDDE6"},{id:"bahrain",en:"Bahrain",ar:"\u0627\u0644\u0628\u062D\u0631\u064A\u0646",flag:"\uD83C\uDDE7\uD83C\uDDED"},{id:"kuwait",en:"Kuwait",ar:"\u0627\u0644\u0643\u0648\u064A\u062A",flag:"\uD83C\uDDF0\uD83C\uDDFC"}];
const TOPICS=[{id:"all",en:"All Topics",ar:"\u0627\u0644\u0643\u0644",icon:"\u25C9"},{id:"conflict",en:"Conflicts",ar:"\u0646\u0632\u0627\u0639\u0627\u062A",icon:"\u2694"},{id:"politics",en:"Politics",ar:"\u0633\u064A\u0627\u0633\u0629",icon:"\uD83C\uDFDB"},{id:"economics",en:"Economics",ar:"\u0627\u0642\u062A\u0635\u0627\u062F",icon:"\uD83D\uDCCA"},{id:"social",en:"Protests",ar:"\u0627\u062D\u062A\u062C\u0627\u062C\u0627\u062A",icon:"\uD83D\uDCE2"}];
const CRC={high:{d:{dot:"#34d399",bg:"rgba(52,211,153,0.08)",t:"#6ee7b7"},l:{dot:"#059669",bg:"rgba(5,150,105,0.06)",t:"#047857"}},medium:{d:{dot:"#fbbf24",bg:"rgba(251,191,36,0.08)",t:"#fcd34d"},l:{dot:"#d97706",bg:"rgba(217,119,6,0.06)",t:"#b45309"}},low:{d:{dot:"#f87171",bg:"rgba(248,113,113,0.08)",t:"#fca5a5"},l:{dot:"#dc2626",bg:"rgba(220,38,38,0.06)",t:"#b91c1c"}}};

/* ═══ DEMO DATA ═══ */
const DEMO=[
  {id:"d1",headline:"Gaza ceasefire negotiations resume as diplomatic pressure mounts",summary:"International mediators convened emergency talks in Cairo to broker a renewed ceasefire between Israel and Hamas.",country:"israel",topic:"conflict",source:"Al Jazeera",credibility:"high",link:"#",pubDate:new Date(Date.now()-3600000).toISOString(),time:{en:"1h ago",ar:"\u0645\u0646\u0630 1 \u0633"},isTelegram:false},
  {id:"d2",headline:"BREAKING: IDF confirms major operation in northern Gaza",summary:"The Israeli military launched a large-scale ground operation in the Jabalia area with heavy clashes reported.",country:"israel",topic:"conflict",source:"Clash Report",credibility:"medium",link:"#",pubDate:new Date(Date.now()-5400000).toISOString(),time:{en:"1h ago",ar:"\u0645\u0646\u0630 1 \u0633"},isTelegram:true},
  {id:"d3",headline:"Saudi Arabia unveils $100B tech fund under Vision 2030",summary:"MBS announced a massive tech investment initiative targeting AI, semiconductors, and renewable energy.",country:"saudi",topic:"economics",source:"BBC",credibility:"high",link:"#",pubDate:new Date(Date.now()-7200000).toISOString(),time:{en:"2h ago",ar:"\u0645\u0646\u0630 2 \u0633"},isTelegram:false},
  {id:"d4",headline:"Iran nuclear talks face new hurdles as IAEA raises concerns",summary:"IAEA reported Iran accelerated enrichment at Fordow, complicating negotiations.",country:"iran",topic:"politics",source:"NY Times",credibility:"high",link:"#",pubDate:new Date(Date.now()-10800000).toISOString(),time:{en:"3h ago",ar:"\u0645\u0646\u0630 3 \u0633"},isTelegram:false},
  {id:"d5",headline:"Hezbollah launches rocket barrage at northern Israel",summary:"Over 150 rockets targeted military installations in the Galilee after Israeli strikes in Beirut.",country:"lebanon",topic:"conflict",source:"ME Spectator",credibility:"medium",link:"#",pubDate:new Date(Date.now()-12600000).toISOString(),time:{en:"3h ago",ar:"\u0645\u0646\u0630 3 \u0633"},isTelegram:true},
  {id:"d6",headline:"Lebanon forms new government after months of deadlock",summary:"A new cabinet was announced with a mandate to address the economic crisis and banking reforms.",country:"lebanon",topic:"politics",source:"Al Arabiya",credibility:"high",link:"#",pubDate:new Date(Date.now()-14400000).toISOString(),time:{en:"4h ago",ar:"\u0645\u0646\u0630 4 \u0633"},isTelegram:false},
  {id:"d7",headline:"Houthi forces strike vessel in Red Sea with anti-ship missiles",summary:"Ansar Allah claimed responsibility for attacking a cargo ship in Bab el-Mandeb strait.",country:"yemen",topic:"conflict",source:"Clash Report",credibility:"medium",link:"#",pubDate:new Date(Date.now()-16200000).toISOString(),time:{en:"4h ago",ar:"\u0645\u0646\u0630 4 \u0633"},isTelegram:true},
  {id:"d8",headline:"Iraq oil exports reach record high amid OPEC+ adjustments",summary:"Iraq's Oil Ministry reported a surge in crude exports through the Basra terminal.",country:"iraq",topic:"economics",source:"Arab News",credibility:"high",link:"#",pubDate:new Date(Date.now()-18000000).toISOString(),time:{en:"5h ago",ar:"\u0645\u0646\u0630 5 \u0633"},isTelegram:false},
  {id:"d9",headline:"Syria reconstruction gains momentum with Arab state funding",summary:"A coalition of Arab states pledged financial support for rebuilding Syrian infrastructure.",country:"syria",topic:"politics",source:"Middle East Eye",credibility:"high",link:"#",pubDate:new Date(Date.now()-21600000).toISOString(),time:{en:"6h ago",ar:"\u0645\u0646\u0630 6 \u0633"},isTelegram:false},
  {id:"d10",headline:"Egyptian military launches anti-terror operation in Sinai",summary:"Operation Sinai Shield deployed special forces targeting militant hideouts in northern Sinai.",country:"egypt",topic:"conflict",source:"The Guardian",credibility:"high",link:"#",pubDate:new Date(Date.now()-25200000).toISOString(),time:{en:"7h ago",ar:"\u0645\u0646\u0630 7 \u0633"},isTelegram:false},
  {id:"d11",headline:"IRGC conducts missile tests near Strait of Hormuz",summary:"Iran's Revolutionary Guards carried out ballistic missile exercises in the Persian Gulf.",country:"iran",topic:"conflict",source:"ME Spectator",credibility:"medium",link:"#",pubDate:new Date(Date.now()-28800000).toISOString(),time:{en:"8h ago",ar:"\u0645\u0646\u0630 8 \u0633"},isTelegram:true},
  {id:"d12",headline:"Qatar mediates new hostage negotiations between Israel and Hamas",summary:"Doha-based mediators facilitated indirect talks on a phased hostage release framework.",country:"qatar",topic:"politics",source:"Washington Post",credibility:"high",link:"#",pubDate:new Date(Date.now()-32400000).toISOString(),time:{en:"9h ago",ar:"\u0645\u0646\u0630 9 \u0633"},isTelegram:false},
  {id:"d13",headline:"Jordanian government announces major economic reform package",summary:"Amman unveiled a comprehensive plan to cut debt and attract foreign investment to the kingdom.",country:"jordan",topic:"economics",source:"Al-Monitor",credibility:"high",link:"#",pubDate:new Date(Date.now()-36000000).toISOString(),time:{en:"10h ago",ar:"\u0645\u0646\u0630 10 \u0633"},isTelegram:false},
  {id:"d14",headline:"UAE and Turkey sign landmark defense cooperation agreement",summary:"Abu Dhabi and Ankara finalized a military cooperation pact covering exercises and intelligence sharing.",country:"uae",topic:"politics",source:"Gulf News",credibility:"high",link:"#",pubDate:new Date(Date.now()-39600000).toISOString(),time:{en:"11h ago",ar:"\u0645\u0646\u0630 11 \u0633"},isTelegram:false},
  {id:"d15",headline:"Kuwait elections see record turnout amid reform demands",summary:"Citizens voted in unprecedented numbers with opposition candidates on anti-corruption platforms.",country:"kuwait",topic:"politics",source:"Asharq Al-Awsat",credibility:"high",link:"#",pubDate:new Date(Date.now()-43200000).toISOString(),time:{en:"12h ago",ar:"\u0645\u0646\u0630 12 \u0633"},isTelegram:false},
];

/* ═══ UTILITIES ═══ */
function classify(text, map) {
  const l = text.toLowerCase();
  let best = null, score = 0;
  for (const [id, kw] of Object.entries(map)) {
    let sc = 0;
    for (const k of kw) {
      if (k.includes(" ")) { if (l.includes(k)) sc += 3; }
      else { const re = new RegExp("\\b" + k + "\\b", "i"); if (re.test(text)) sc += 1; }
    }
    if (sc > score) { score = sc; best = id; }
  }
  return best;
}
function timeAgo(d) { const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000); if (m < 1) return { en: "Just now", ar: "\u0627\u0644\u0622\u0646" }; if (m < 60) return { en: m + "m ago", ar: "\u0645\u0646\u0630 " + m + " \u062F" }; const h = Math.floor(m / 60); if (h < 24) return { en: h + "h ago", ar: "\u0645\u0646\u0630 " + h + " \u0633" }; const dy = Math.floor(h / 24); return { en: dy + "d ago", ar: "\u0645\u0646\u0630 " + dy + " \u064A" }; }
function strip(h) { if (!h) return ""; return h.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").trim(); }
function fetchT(url, ms) { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); return fetch(url, { signal: c.signal }).finally(() => clearTimeout(t)); }

/* ═══ FETCHING ═══ */
async function tryRSS(feedUrl, source, credibility) {
  const items = [];
  try { const r = await fetchT(RSS_PROXIES[0](feedUrl), FETCH_TIMEOUT); if (r.ok) { const d = await r.json(); if (d.status === "ok" && d.items?.length > 0) { for (const it of d.items) { const ti = strip(it.title || ""), de = strip(it.description || ""); const co = classify(ti + " " + de, CK); if (!co) continue; items.push({ id: it.guid || it.link || Math.random().toString(36), headline: ti, summary: de.length > 300 ? de.slice(0, 300) + "..." : de, country: co, topic: classify(ti + " " + de, TK) || "politics", source, credibility, link: it.link, pubDate: it.pubDate, time: timeAgo(it.pubDate), isTelegram: false }); } if (items.length > 0) return items; } } } catch {}
  try { const r = await fetchT(RSS_PROXIES[1](feedUrl), FETCH_TIMEOUT); if (r.ok) { const d = await r.json(); const xml = d.contents || ""; const re = /<item[\s>]([\s\S]*?)<\/item>/gi; let m; while ((m = re.exec(xml)) !== null) { const b = m[1]; const g = (tag) => { const x = b.match(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)<\\/" + tag + ">", "i")); return x ? strip(x[1]) : ""; }; const ti = g("title"), de = g("description"), link = g("link"), pd = g("pubDate"); const co = classify(ti + " " + de, CK); if (!co) continue; items.push({ id: link || Math.random().toString(36), headline: ti, summary: de.length > 300 ? de.slice(0, 300) + "..." : de, country: co, topic: classify(ti + " " + de, TK) || "politics", source, credibility, link, pubDate: pd, time: timeAgo(pd), isTelegram: false }); } } } catch {}
  return items;
}
async function fetchTG(username, source, credibility) {
  const items = [];
  try { const r = await fetchT(RSS_PROXIES[1]("https://t.me/s/" + username), FETCH_TIMEOUT); if (!r.ok) return items; const d = await r.json(); const html = d.contents || ""; const re = /class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi; const dre = /datetime="([^"]*)"/gi; const texts = []; const dates = []; let sm; while ((sm = re.exec(html)) !== null) texts.push(strip(sm[1])); while ((sm = dre.exec(html)) !== null) dates.push(sm[1]); for (let i = 0; i < texts.length; i++) { const raw = texts[i]; if (!raw || raw.length < 20) continue; const ds = dates[i] || new Date().toISOString(); const co = classify(raw, CK); if (!co) continue; items.push({ id: "tg-" + username + "-" + i, headline: raw.length > 150 ? raw.slice(0, 150) + "..." : raw, summary: raw.length > 300 ? raw.slice(0, 300) + "..." : raw, country: co, topic: classify(raw, TK) || "conflict", source, credibility, link: "https://t.me/s/" + username, pubDate: ds, time: timeAgo(ds), isTelegram: true }); } } catch {}
  return items;
}
async function fetchAll() {
  const res = await Promise.allSettled([...RSS_FEEDS.map(f => tryRSS(f.url, f.source, f.credibility)), ...TELEGRAM_CHANNELS.map(c => fetchTG(c.username, c.source, c.credibility))]);
  const all = res.filter(r => r.status === "fulfilled").flatMap(r => r.value);
  all.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
  const seen = new Set(); return all.filter(i => { const k = i.headline.toLowerCase().slice(0, 60); if (seen.has(k)) return false; seen.add(k); return true; });
}

/* ═══ SMALL COMPONENTS ═══ */
const LogoImg = ({ size = 28, dark }) => <img src={LOGO_SRC} alt="MEM" width={size} height={size} style={{ objectFit: "contain", filter: dark ? "invert(1)" : "none", flexShrink: 0 }} />;
const CB = ({ level, lang, dark }) => { const c = dark ? CRC[level].d : CRC[level].l; return <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 6, background: c.bg, color: c.t }}><span style={{ width: 4, height: 4, borderRadius: "50%", background: c.dot }} />{T[lang][level]}</span>; };
const TGBadge = ({ dark }) => <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 6, background: dark ? "rgba(0,136,204,0.12)" : "rgba(0,136,204,0.08)", color: dark ? "#5bc8f5" : "#0088cc" }}><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" /></svg>TG</span>;
const Skel = ({ dark }) => <div style={{ padding: 20 }}>{[0, 1, 2, 3, 4].map(i => <div key={i} style={{ marginBottom: 20, opacity: 0.5 }}><div style={{ height: 8, width: 80, borderRadius: 6, marginBottom: 10, background: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }} /><div style={{ height: 13, width: "95%", borderRadius: 6, marginBottom: 6, background: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }} /><div style={{ height: 13, width: "60%", borderRadius: 6, marginBottom: 10, background: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)" }} /></div>)}</div>;

/* ═══ COMING SOON MODAL ═══ */
const ComingSoon = ({ dark, lang, t, onClose }) => {
  const isR = lang === "ar";
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div style={{ width: "90%", maxWidth: 360, background: dark ? "#1c1c1e" : "#fff", borderRadius: 16, padding: "32px 24px", textAlign: "center" }} onClick={e => e.stopPropagation()} dir={isR ? "rtl" : "ltr"}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: dark ? "#f5f5f7" : "#1d1d1f", marginBottom: 8 }}>{t.comingSoon}</h2>
        <p style={{ fontSize: 14, color: "#8e8e93", lineHeight: 1.5, marginBottom: 20 }}>{t.comingSoonMsg}</p>
        <button onClick={onClose} style={{ fontSize: 14, fontWeight: 600, padding: "10px 28px", borderRadius: 20, border: "none", cursor: "pointer", background: dark ? "#0a84ff" : "#007aff", color: "#fff" }}>{t.close}</button>
      </div>
    </div>
  );
};

/* ═══ NEWS CARD ═══ */
const Card = ({ a, dark, lang, t }) => {
  const [exp, setExp] = useState(false);
  const co = COUNTRIES.find(c => c.id === a.country);
  const isR = lang === "ar";
  return (
    <div onClick={() => setExp(!exp)} style={{ padding: "14px 20px", cursor: "pointer", borderBottom: "1px solid " + (dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)") }} dir={isR ? "rtl" : "ltr"}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap", flexDirection: isR ? "row-reverse" : "row" }}>
        <span style={{ fontSize: 12, color: "#8e8e93" }}>{co?.flag} {co?.[lang]}</span>
        <span style={{ fontSize: 10, color: dark ? "#3a3a3c" : "#d1d1d6" }}>\u00B7</span>
        <span style={{ fontSize: 11, color: dark ? "#48484a" : "#aeaeb2" }}>{a.time[lang]}</span>
      </div>
      <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4, marginBottom: 6, color: dark ? "#f5f5f7" : "#1d1d1f", fontFamily: isR ? "'Noto Sans Arabic',sans-serif" : "'Newsreader',Georgia,serif", letterSpacing: isR ? 0 : "-0.01em" }}>{a.headline}</h3>
      <div style={{ maxHeight: exp ? 500 : 0, opacity: exp ? 1 : 0, overflow: "hidden", transition: "max-height 0.3s ease, opacity 0.2s ease" }}>
        <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 8, color: dark ? "#8e8e93" : "#6e6e73" }}>{a.summary}</p>
        {a.link && a.link !== "#" && <a href={a.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ fontSize: 12, fontWeight: 600, color: dark ? "#0a84ff" : "#007aff", textDecoration: "none" }}>Read full article \u2192</a>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexDirection: isR ? "row-reverse" : "row" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: dark ? "#636366" : "#8e8e93" }}>{a.source}</span>
        {a.isTelegram && <TGBadge dark={dark} />}
        <CB level={a.credibility} lang={lang} dark={dark} />
        <span style={{ fontSize: 11, color: dark ? "#3a3a3c" : "#c7c7cc", [isR ? "marginRight" : "marginLeft"]: "auto" }}>{exp ? t.readLess + " \u2191" : t.readMore + " \u2193"}</span>
      </div>
    </div>
  );
};

/* ═══ MAIN APP ═══ */
export default function App() {
  const [dark, setDark] = useState(true);
  const [lang, setLang] = useState("en");
  const [country, setCountry] = useState("all");
  const [topic, setTopic] = useState("all");
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);
  const [showBrief, setShowBrief] = useState(false);
  const [srcCount, setSrcCount] = useState(0);
  const t = T[lang];
  const isR = lang === "ar";

  const load = useCallback(async () => {
    try {
      const items = await fetchAll();
      if (items.length > 0) { setArticles(items); setIsDemo(false); setLastFetch(new Date()); setSrcCount(new Set(items.map(i => i.source)).size); }
      else { setArticles(DEMO); setIsDemo(true); setLastFetch(new Date()); setSrcCount(0); }
    } catch { setArticles(DEMO); setIsDemo(true); setLastFetch(new Date()); setSrcCount(0); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); const i = setInterval(load, REFRESH_MS); return () => clearInterval(i); }, [load]);

  const filtered = articles.filter(a => {
    if (country !== "all" && a.country !== country) return false;
    if (topic !== "all" && a.topic !== topic) return false;
    if (query) { const q = query.toLowerCase(); return a.headline.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q); }
    return true;
  });
  const cnt = id => id === "all" ? articles.length : articles.filter(a => a.country === id).length;

  const iOS = { bg: dark ? "#000" : "#f2f2f7", card: dark ? "#1c1c1e" : "#fff", hdr: dark ? "rgba(0,0,0,0.85)" : "rgba(242,242,247,0.85)", sep: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", t1: dark ? "#f5f5f7" : "#1d1d1f", t2: "#8e8e93", t3: dark ? "#48484a" : "#aeaeb2", blue: dark ? "#0a84ff" : "#007aff", pill: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", pb: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" };

  return (
    <div style={{ minHeight: "100vh", background: iOS.bg, color: iOS.t1 }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Newsreader:opsz,wght@6..72,600;6..72,700&family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap');@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}*{font-family:'DM Sans','Noto Sans Arabic',-apple-system,BlinkMacSystemFont,sans-serif;-webkit-font-smoothing:antialiased;margin:0;box-sizing:border-box}::-webkit-scrollbar{height:0;width:0}input:focus{outline:none}button{font-family:inherit}`}</style>

      <header style={{ background: iOS.hdr, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "0.5px solid " + iOS.sep, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }} dir={isR ? "rtl" : "ltr"}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <LogoImg dark={dark} size={30} />
            <div>
              <h1 style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.02em", color: iOS.t1, fontFamily: isR ? "'Noto Sans Arabic',sans-serif" : "'DM Sans',sans-serif", lineHeight: 1.1 }}>{t.title}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}><div style={{ width: 5, height: 5, borderRadius: "50%", background: "#30d158", animation: "pulse 2s infinite" }} /><span style={{ fontSize: 10, fontWeight: 700, color: "#30d158" }}>{t.live}</span></div>
                <span style={{ fontSize: 10, color: iOS.t3 }}>\u00B7</span>
                <span style={{ fontSize: 10, color: iOS.t2, fontWeight: 500 }}>{t.madeBy}</span>
                {srcCount > 0 && <><span style={{ fontSize: 10, color: iOS.t3 }}>\u00B7</span><span style={{ fontSize: 10, color: iOS.t2 }}>{srcCount} sources</span></>}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button onClick={() => setShowBrief(true)} style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 20, border: "none", cursor: "pointer", background: dark ? "rgba(10,132,255,0.15)" : "rgba(0,122,255,0.1)", color: iOS.blue, display: "flex", alignItems: "center", gap: 4 }}>\uD83E\uDD16 {t.briefing}</button>
            <button onClick={() => setLang(lang === "en" ? "ar" : "en")} style={{ fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 20, border: "1px solid " + iOS.pb, background: "transparent", color: iOS.t2, cursor: "pointer" }}>{t.lang}</button>
            <button onClick={() => setDark(!dark)} style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", border: "none", background: iOS.pill, color: iOS.t2, cursor: "pointer", fontSize: 13 }}>{dark ? "\u2600" : "\u263E"}</button>
          </div>
        </div>
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 16px 10px" }} dir={isR ? "rtl" : "ltr"}>
          <div style={{ position: "relative", marginBottom: 8 }}>
            <svg style={{ position: "absolute", [isR ? "right" : "left"]: 10, top: "50%", transform: "translateY(-50%)", color: iOS.t3 }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} style={{ width: "100%", fontSize: 13, padding: "8px 12px", borderRadius: 10, paddingLeft: isR ? 12 : 32, paddingRight: isR ? 32 : 12, textAlign: isR ? "right" : "left", background: iOS.pill, border: "1px solid " + iOS.pb, color: iOS.t1, caretColor: iOS.blue }} />
          </div>
          <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2 }}>
            {COUNTRIES.map(c => <button key={c.id} onClick={() => setCountry(c.id)} style={{ whiteSpace: "nowrap", fontSize: 12, padding: "5px 10px", borderRadius: 20, cursor: "pointer", flexShrink: 0, fontWeight: 600, background: country === c.id ? iOS.blue : iOS.pill, color: country === c.id ? "#fff" : iOS.t2, border: country === c.id ? "1px solid " + iOS.blue : "1px solid " + iOS.pb }}>{c.flag} {c[lang]}{cnt(c.id) > 0 && country !== c.id ? <span style={{ fontSize: 10, opacity: 0.6 }}> ({cnt(c.id)})</span> : null}</button>)}
          </div>
          <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 2, marginTop: 6 }}>
            {TOPICS.map(tp => <button key={tp.id} onClick={() => setTopic(tp.id)} style={{ whiteSpace: "nowrap", fontSize: 12, padding: "5px 10px", borderRadius: 20, cursor: "pointer", flexShrink: 0, fontWeight: 600, background: topic === tp.id ? "#ff9f0a" : iOS.pill, color: topic === tp.id ? "#fff" : iOS.t2, border: topic === tp.id ? "1px solid #ff9f0a" : "1px solid " + iOS.pb }}>{tp.icon} {tp[lang]}</button>)}
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "12px 16px 32px" }}>
        {isDemo && <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 12px", marginBottom: 10, borderRadius: 10, background: dark ? "rgba(255,159,10,0.1)" : "rgba(255,159,10,0.08)", border: "1px solid rgba(255,159,10,0.2)" }}><span style={{ fontSize: 12 }}>\uD83D\uDCE1</span><span style={{ fontSize: 12, fontWeight: 600, color: "#ff9f0a" }}>{t.demo}</span><button onClick={() => { setLoading(true); load(); }} style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 12, border: "none", cursor: "pointer", background: "rgba(255,159,10,0.2)", color: "#ff9f0a", marginLeft: 4 }}>{t.retry}</button></div>}
        <div style={{ background: iOS.card, borderRadius: 14, overflow: "hidden", border: "0.5px solid " + iOS.sep }}>
          <div style={{ padding: "14px 20px 6px", display: "flex", alignItems: "center", justifyContent: "space-between" }} dir={isR ? "rtl" : "ltr"}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: iOS.t1 }}>{t.allNews}</span>
              {lastFetch && <span style={{ fontSize: 10, color: iOS.t3 }}>{t.lastUpdated} {lastFetch.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 500, color: iOS.t3, fontVariantNumeric: "tabular-nums" }}>{filtered.length} {t.stories}</span>
              <button onClick={() => { setLoading(true); load(); }} style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 6, border: "none", cursor: "pointer", background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: iOS.blue }}>\u21BB</button>
            </div>
          </div>
          {loading ? <Skel dark={dark} /> : filtered.length === 0 ? <div style={{ textAlign: "center", padding: "56px 0" }} dir={isR ? "rtl" : "ltr"}><p style={{ fontSize: 28, marginBottom: 8 }}>\uD83D\uDD0D</p><p style={{ fontSize: 14, fontWeight: 600, color: iOS.t2 }}>{t.noResults}</p><p style={{ fontSize: 12, marginTop: 4, color: iOS.t3 }}>{t.noResultsSub}</p></div> : filtered.map(a => <Card key={a.id} a={a} dark={dark} lang={lang} t={t} />)}
        </div>
      </div>

      <footer style={{ borderTop: "0.5px solid " + iOS.sep, padding: "16px 0 28px", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 4 }}>
          <LogoImg dark={dark} size={16} />
          <span style={{ fontSize: 11, fontWeight: 600, color: iOS.t3 }}>{t.title}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 500, color: iOS.t3 }}>{t.madeBy}</span>
          <a href="https://x.com/Mjbasrai" target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 500, color: iOS.t2, textDecoration: "none" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>@Mjbasrai</a>
        </div>
        <p style={{ fontSize: 9, marginTop: 8, color: dark ? "#2c2c2e" : "#d1d1d6" }}>Middle East Monitor \u00A9 2026 \u2014 v3.0</p>
      </footer>

      {showBrief && <ComingSoon dark={dark} lang={lang} t={t} onClose={() => setShowBrief(false)} />}
    </div>
  );
}
