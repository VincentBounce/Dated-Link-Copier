// The icon is greyed out except where there is something to copy:
// YouTube videos and channels, Google Play apps, Reddit posts and subreddits, X posts and profiles, LinkedIn posts,
// Amazon products, and any other web page (TikTok, Instagram, Threads, Bluesky, Mastodon, GitHub, GitLab, Wikipedia,
// npm, Steam, Meta Quest, Microsoft Store, Firefox and Edge add-ons, Flathub…)
const SPECIAL_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "play.google.com",
  "reddit.com", "www.reddit.com", "old.reddit.com", "new.reddit.com", "sh.reddit.com",
  "x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com",
  "linkedin.com", "www.linkedin.com",
  "www.amazon.com", "www.amazon.ca", "www.amazon.co.uk", "www.amazon.fr", "www.amazon.de", "www.amazon.es", "www.amazon.it"];
// LinkedIn posts (/posts/…-share-ID-…, /feed/update/urn:li:activity:ID), Pulse articles (dated by their metadata)
// and company pages (founding year)
const LINKEDIN_PAGE = "^https://(www\\.)?linkedin\\.com/(posts/.*[0-9]{19}|feed/update/urn:li:[a-zA-Z]+:[0-9]{19}|pulse/|company/)";
const AMAZON_PRODUCT = "^https://www\\.amazon\\.(com|ca|co\\.uk|fr|de|es|it)/(.*/)?(dp|gp/product)/[A-Z0-9]{10}";
// Channels and their tabs (/@handle/videos, /channel/UC…)
const YOUTUBE_CHANNEL = "^https://(www|m)\\.youtube\\.com/(@[^/?#]+|(channel|c|user)/[^/?#]+)";
const X_POST = "^https://((www|mobile)\\.)?(x|twitter)\\.com/[^/]+/status/[0-9]+";
// Profiles; also lights /home, /explore… (no exclusion in rules), where nothing is copied
const X_PROFILE = "^https://((www|mobile)\\.)?(x|twitter)\\.com/[A-Za-z0-9_]{1,15}/?([?#].*)?$";
const REDDIT_POST = "^https://((www|old|new|sh)\\.)?reddit\\.com/(r/[^/]+/)?comments/[a-z0-9]+";
// Subreddits, with their sort tabs (/r/apple/new/)
const REDDIT_SUBREDDIT = "^https://((www|old|new|sh)\\.)?reddit\\.com/r/[A-Za-z0-9_]+/?((hot|new|top|rising|controversial)/?)?([?#].*)?$";

// Chrome only draws a disabled action in grey on pages the extension can't access, and
// activeTab makes every web page accessible: the default icon is therefore a grey copy,
// and matching pages get the colored one back through SetIcon.
async function setUpIconState() {
  const { PageStateMatcher, SetIcon, ShowAction, onPageChanged } = chrome.declarativeContent;
  chrome.action.disable();
  const imageData = {};
  for (const size of [16, 32]) imageData[size] = await loadImageData(`icons/icon-${size}.png`, size);
  onPageChanged.removeRules(undefined, () => {
    onPageChanged.addRules([{
      conditions: [
        new PageStateMatcher({ pageUrl: { urlMatches: "^https://(www|m)\\.youtube\\.com/(watch\\?|shorts/)" } }),
        new PageStateMatcher({ pageUrl: { urlMatches: YOUTUBE_CHANNEL } }),
        new PageStateMatcher({ pageUrl: { hostEquals: "play.google.com", pathEquals: "/store/apps/details" } }),
        new PageStateMatcher({ pageUrl: { urlMatches: REDDIT_POST } }),
        new PageStateMatcher({ pageUrl: { urlMatches: REDDIT_SUBREDDIT } }),
        new PageStateMatcher({ pageUrl: { urlMatches: X_POST } }),
        new PageStateMatcher({ pageUrl: { urlMatches: X_PROFILE } }),
        new PageStateMatcher({ pageUrl: { urlMatches: AMAZON_PRODUCT } }),
        new PageStateMatcher({ pageUrl: { urlMatches: LINKEDIN_PAGE } }),
        new PageStateMatcher({ pageUrl: { urlMatches: anyHostExcept(SPECIAL_HOSTS) } })
      ],
      actions: [new ShowAction(), new SetIcon({ imageData })]
    }]);
  });
}

async function loadImageData(path, size) {
  const bitmap = await createImageBitmap(await (await fetch(chrome.runtime.getURL(path))).blob());
  const ctx = new OffscreenCanvas(size, size).getContext("2d");
  ctx.drawImage(bitmap, 0, 0, size, size);
  return ctx.getImageData(0, 0, size, size);
}

// Rules can't exclude sites and their regexes have no lookahead, so build a regex matching
// every http(s) URL whose host is not in the list: for each prefix of an excluded host,
// accept a host that ends there or continues with a different character.
function anyHostExcept(hosts) {
  const H = "[^/:?#]";
  const esc = str => str.replace(/\./g, "\\.");
  const alts = [];
  const prefixes = new Set([""]);
  for (const h of hosts) for (let i = 1; i <= h.length; i++) prefixes.add(h.slice(0, i));
  for (const p of prefixes) {
    const next = new Set(hosts.filter(h => h.startsWith(p) && h.length > p.length).map(h => h[p.length]));
    if (p && !hosts.includes(p)) alts.push(esc(p));
    alts.push(esc(p) + "[^" + esc([...next].join("")) + "/:?#]" + H + "*");
  }
  return "^https?://(" + alts.join("|") + ")([/:?#]|$)";
}

chrome.runtime.onInstalled.addListener(setUpIconState);
chrome.runtime.onStartup.addListener(setUpIconState);

// The code is injected on click (no static content script), so it works even when
// the page was reached through in-page navigation or after an extension reload.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    const str = readableLinks(await buildLine(tab) || "");
    if (!str) return flashBadge(tab.id, "✗", "#d93025");

    const copied = await writeClipboard(str);
    flashBadge(tab.id, copied ? "✓" : "✗", copied ? "#188038" : "#d93025");
  } catch (e) {
    console.error(e);
    flashBadge(tab.id, "✗", "#d93025");
  }
});

// Links as the address bar shows them: percent-encoded UTF-8 decoded ("clean-link-—-copy" instead of
// "clean-link-%E2%80%94-copy"), and the ASCII characters that mean the same written or escaped: letters, digits,
// "-._~" and the apostrophe ("Boy%27s_surface" → "Boy's_surface"); other ASCII (%20, %2F, %3F, %28…), spaces and
// control characters stay encoded, so the link keeps its meaning and still ends at the first space of the line
function readableLinks(line) {
  return line.replace(/(%[0-9A-F]{2})+/gi, run => {
    let text;
    try { text = decodeURIComponent(run); } catch (e) { return run; }
    return text.replace(/(?![\w.~'-])[\x00-\x7F]|[\s\p{C}]/gu, c =>
      [...new TextEncoder().encode(c)].map(b => "%" + b.toString(16).toUpperCase().padStart(2, "0")).join(""));
  });
}

// The service worker has no DOM: the line goes to the clipboard through an offscreen document,
// which also works on pages no extension may script (Chrome Web Store)
async function writeClipboard(text) {
  if (!(await chrome.offscreen.hasDocument())) {
    await chrome.offscreen.createDocument({ url: "offscreen.html", reasons: ["CLIPBOARD"], justification: "Copy the dated line" });
  }
  return chrome.runtime.sendMessage({ type: "copy", text });
}

async function runInPage(tab, func, world = "ISOLATED", args = []) {
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, world, func, args });
  return result;
}

// Google Play app pages, live or archived (then with the capture link): release date from the page (instant); some
// apps have none in any region (com.anthropic.aibo), so then Chrome-Stats (~0.1 s), and last, on a live page, the app
// page for other regions (about 1 s each)
const GOOGLE_PLAY = /^https:\/\/play\.google\.com\/store\/apps\/details\?/;
async function playLine(tab, link, captureLink) {
  const info = await runInPage(tab, readPlayAppInfo, "ISOLATED", [false, link]);
  if (!info) return null;
  // The release time, else the written release date (2019-2021 captures), else Chrome-Stats; a capture without any
  // (before 2018, an app since removed): its oldest review date shown, or the month of its first capture under the
  // Play address or Android Market's before it (market.android.com/details?id=, until 2012), whichever is older: the
  // app existed then
  const date = formatDate(info.released) || localizedDate(info.written, info.lang) || await chromeStatsDate(info.id)
    || (captureLink ? await existedSince(tab, info, [link, `https://market.android.com/details?id=${info.id}`])
    : formatDate((await runInPage(tab, readPlayAppInfo, "ISOLATED", [true]))?.released));
  return `Android ${date || "?"} ${captureLink || `https://play.google.com/store/apps/details?id=${info.id}`}`;
}

async function existedSince(tab, info, links) {
  const reviewed = info.reviews.map(r => localizedDate(r, info.lang)).filter(d => d && !d.includes("x")).sort()[0];
  const captured = await firstCaptureMonth(tab, links);
  return reviewed && !(captured.slice(1, 8) < reviewed.slice(0, 7)) ? reviewed : captured;
}

// App Store app pages (apps.apple.com/<country>/app/<name>/id<id>), live or archived, and their line
const APP_STORE = /^https:\/\/apps\.apple\.com\/([a-z]{2}\/)?app\/([^/]+\/)?id\d+/;
function appStoreLine(info, link) {
  return `${info.platforms.join("-") || "?"} ${formatDate(info.date) || "?"} ${link}`;
}

// One line per kind of page; "?" when the date isn't found
async function buildLine(tab) {
  const url = tab.url || "";

  // Lines dated from the link alone: X, LinkedIn, TikTok, Instagram, Threads, Bluesky, Mastodon posts; GitHub and
  // GitLab, Wikipedia, npm, Firefox add-ons, arXiv (public APIs)
  const known = await linkLine(url, tab);
  if (known) return known;

  // Instagram profiles: month joined ("About this account", signed in only), else the date read; their title ("Name
  // (@user) • Instagram photos and videos") adds nothing to the link
  const instagramProfile = url.match(/^https:\/\/www\.instagram\.com\/([A-Za-z0-9._]+)\/?(?:[?#]|$)/)?.[1];
  if (instagramProfile && !/^(explore|reels|direct|accounts|stories)$/.test(instagramProfile)) {
    const info = await runInPage(tab, readInstagramJoined, "ISOLATED", [instagramProfile]);
    const joined = info.texts.map(text => localizedDate(text, info.lang)).find(Boolean);
    return `${joined || consultedDate()} https://instagr.am/${instagramProfile}`;
  }

  // Facebook group posts (/groups/<group>/posts/<id>/) and their comments (?comment_id=): creation time and author
  const groupPost = url.match(/^https:\/\/(?:www|m|web)\.facebook\.com\/groups\/([\w.-]+)\/posts\/(\d+)/);
  if (groupPost) {
    const comment = url.match(/[?&]comment_id=(\d+)/)?.[1]; // (a comment's link: the comment's date and author)
    const post = await runInPage(tab, readFacebookGroupPost, "ISOLATED", [groupPost[2], comment]);
    const author = post?.author ? `@${cleanText(post.author)} ` : "";
    return `${pacificDate(post?.time * 1000) || "?"} ${author}https://www.facebook.com/groups/${groupPost[1]}/posts/${groupPost[2]}/${comment ? `?comment_id=${comment}` : ""}`;
  }

  // Facebook pages and profiles (any tab but single posts, photos, videos): creation date shown in Page transparency,
  // in the page's language, without the page title ("(6) Facebook" signed in)
  const facebook = url.match(/^https:\/\/(?:www|m|web)\.facebook\.com\/(?:profile\.php\?(?:[^#]*&)?id=(\d+)|([A-Za-z0-9.-]+)\/?(?:(?:about[^/?#]*|photos|videos|reels|followers|following|friends|mentions|reviews|events)\/?)?(?:[?#]|$))/);
  if (facebook && !/^(watch|groups|events|marketplace|gaming|reel|reels|photo|photo\.php|story\.php|permalink\.php|share|login|help|settings|notifications|messages|friends|pages|search|hashtag|ads|business|privacy|policies|home\.php|saved|bookmarks|memories)$/.test(facebook[2] || "")) {
    const page = facebook[1] ? `profile.php?id=${facebook[1]}` : facebook[2];
    const info = await runInPage(tab, readFacebookPageCreated, "ISOLATED", [page]);
    // fb.com: Facebook's own short host, which keeps the path (the user's choice)
    return `${localizedDate(info.created, info.lang) || consultedDate()} https://fb.com/${page}`;
  }

  // Wayback Machine captures (web.archive.org/web/<timestamp>/<link>): the archived link's own line when its date comes
  // from the link alone; else the archived page's date and the capture link; else the month of the link's first
  // capture, "(2017-03)": the page existed then (the user's convention)
  const archived = url.match(/^https:\/\/web\.archive\.org\/web\/\d+[a-z_]*\/(https?:\/\/[^#]+)/)?.[1];
  if (archived) {
    const line = await linkLine(archived.replace(/^http:/, "https:"), null);
    if (line) return line;
    // App Store pages: the same platforms and date as a live page, read from the capture, with the capture link (an app
    // removed from the Store lives on there)
    if (APP_STORE.test(archived.replace(/^http:/, "https:"))) {
      const info = await runInPage(tab, readAppStoreInfo, "ISOLATED", [archived]);
      if (info) return appStoreLine(info, url.replace(/#.*/, ""));
    }
    if (GOOGLE_PLAY.test(archived.replace(/^http:/, "https:"))) {
      const line = await playLine(tab, archived, url.replace(/#.*/, ""));
      if (line) return line;
    }
    const info = await runInPage(tab, readArticleInfo);
    const date = formatDate(info.published) || await firstCaptureMonth(tab, [archived]) || "?";
    return `${date} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  if (/^https:\/\/(www|m)\.youtube\.com\//.test(url)) {
    // Channels: date joined, written in the page's language
    if (new RegExp(YOUTUBE_CHANNEL).test(url)) {
      const info = await runInPage(tab, readYouTubeChannelInfo);
      return `${localizedDate(info.joined, info.lang) || "?"} ${info.link}`;
    }
    // MAIN world: gives access to the YouTube player's data for the current video
    const info = await runInPage(tab, readVideoInfo, "MAIN");
    if (!info) return null;
    // Replace " - " in channels and title; one "@" per channel (collaborations have several); "YT[ID]" after the link
    const cleanChannels = info.channels.map(c => "@" + cleanText(c)).join(" ");
    const cleanTitle = cleanText(withoutChannelSuffix(info.title, info.channels));
    return `${formatDate(info.published) || "?"} ${cleanChannels} - ${cleanTitle} https://youtu.be/${info.id} YT[${info.id}]`;
  }

  if (GOOGLE_PLAY.test(url)) return playLine(tab, url);

  // Chrome Web Store and Edge Add-ons items: release date from Chrome-Stats, which follows both. The stores show only
  // the last update, and Chrome blocks extensions from its Store's pages and requests (its own data has the first
  // publication time, out of reach)
  const store = url.match(/^https:\/\/(chromewebstore\.google\.com\/detail|microsoftedge\.microsoft\.com\/addons\/detail)\/([^/?#]+\/)?([a-p]{32})([/?#]|$)/);
  if (store) {
    const browser = store[1].startsWith("chrome") ? "Chrome" : "Edge";
    return `${browser} ext ${await chromeStatsDate(store[3]) || "?"} https://${store[1]}/${store[2] || ""}${store[3]}`;
  }

  // Steam games: platforms and release date, like App Store apps
  if (/^https:\/\/store\.steampowered\.com\/app\/\d+/.test(url)) {
    const info = await runInPage(tab, readSteamAppInfo);
    const platforms = ["windows", "mac", "linux"].filter(p => info.platforms[p])
      .map(p => ({ windows: "Windows", mac: "macOS", linux: "Linux" })[p]).join("-");
    return `${platforms || "?"} ${localizedDate(info.date, "en") || "?"} ${info.link}`;
  }

  // Meta Quest Store apps: release date shown in the page's language
  if (/^https:\/\/www\.meta\.com\/([a-z]{2}-[a-z]{2}\/)?experiences\/([^/?#]+\/)?\d+/.test(url)) {
    const info = await runInPage(tab, readMetaQuestAppInfo);
    return `Meta Quest ${localizedDate(info.date, info.lang) || "?"} ${info.link}`;
  }

  // Flathub apps: date added to Flathub
  if (/^https:\/\/flathub\.org\/([a-z]{2}([-_][A-Za-z]{2,4})?\/)?apps\/[A-Za-z0-9._-]+/.test(url)) {
    const info = await runInPage(tab, readFlathubAppInfo);
    return `Linux ${info.added ? pacificDate(info.added * 1000) : "?"} ${info.link}`;
  }

  // Sketchfab models (sketchfab.com/3d-models/<slug>-<32 hex id>): "@<user> - <name>", like YouTube
  const sketchfab = url.match(/^https:\/\/sketchfab\.com\/3d-models\/(?:[^/?#]*-)?([0-9a-f]{32})/);
  if (sketchfab) {
    const info = await runInPage(tab, readSketchfabModel, "ISOLATED", [sketchfab[1]]);
    if (info) return `${formatDate(info.date) || "?"} @${cleanText(info.user)} - ${cleanText(info.name)} ${info.link}`;
  }

  // OpenGame games (opengame.io/g/<id>): "@<handle> - <name>", like Sketchfab
  const openGame = url.match(/^https:\/\/opengame\.io\/g\/(\w+)/);
  if (openGame) {
    const link = `https://opengame.io/g/${openGame[1]}`;
    const game = await runInPage(tab, readOpenGame, "ISOLATED", [link]);
    const handle = game?.author?.url?.match(/\/@([^/?#]+)/)?.[1];
    if (game) return `${formatDate(game.datePublished) || "?"} ${handle ? `@${cleanText(handle)} - ` : ""}${cleanText(game.name || "")} ${link}`;
  }

  // PromptBase prompts: "@<seller> - <title>", like Sketchfab, from the page's Angular state
  const prompt = url.match(/^https:\/\/promptbase\.com\/prompt\/([\w-]+)/);
  if (prompt) {
    const item = await runInPage(tab, readPromptBaseItem, "ISOLATED", [prompt[1]]);
    if (item) return `${pacificDate(item.created) || "?"} @${cleanText(item.username || "")} - ${cleanText(item.title || "")} https://promptbase.com/prompt/${prompt[1]}`;
  }

  // p5.js Editor sketches (editor.p5js.org/<user>/sketches/<id>, also /full/ and /present/): "@<user> - <name>",
  // like Sketchfab
  const p5 = url.match(/^https:\/\/editor\.p5js\.org\/([\w.-]+)\/(?:sketches|full|present)\/([\w-]+)/);
  if (p5) {
    const sketch = await runInPage(tab, readP5Sketch, "ISOLATED", [p5[1], p5[2]]);
    const user = sketch?.user?.username || p5[1];
    if (sketch) return `${formatDate(sketch.createdAt) || "?"} @${cleanText(user)} - ${cleanText(sketch.name || "")} https://editor.p5js.org/${user}/sketches/${p5[2]}`;
  }

  // Poly Pizza models (poly.pizza/m/<id>): upload time, creator and title, like Sketchfab
  const polyPizza = url.match(/^https:\/\/poly\.pizza\/m\/([\w-]+)/);
  if (polyPizza) {
    const model = await runInPage(tab, readPolyPizzaModel, "ISOLATED", [polyPizza[1]]);
    if (model) return `${formatDate(model.UploadDate) || "?"} @${cleanText(model.Creator?.Username || "")} - ${cleanText(model.Title || "")} https://poly.pizza/m/${polyPizza[1]}`;
  }

  // Roblox games (www.roblox.com/games/<place id>/<name>, also /<language>/games/): creation date, the page's "Created"
  const roblox = url.match(/^https:\/\/www\.roblox\.com\/(?:[a-z]{2}(?:-[a-z]+)?\/)?games\/(\d+)/i);
  if (roblox) {
    const game = await runInPage(tab, readRobloxGame, "ISOLATED", [roblox[1]]);
    if (game) {
      const link = `https://www.roblox.com${game.canonicalUrlPath}`;
      return `${formatDate(game.created) || "?"} ${titleIfNotInLink(game.name, link)}${link}`;
    }
  }

  // 3D Warehouse models (3dwarehouse.sketchup.com/model/<32 hex id>/<name>): upload time, author and title, like Sketchfab
  const warehouse = url.match(/^https:\/\/3dwarehouse\.sketchup\.com\/model\/([0-9a-f]{32})(\/[^/?#]*)?/);
  if (warehouse) {
    const model = await runInPage(tab, readWarehouseModel, "ISOLATED", [warehouse[1]]);
    if (model) return `${formatDate(model.createTime && `${model.createTime}Z`) || "?"} @${cleanText(model.creator?.displayName || "")} - ${cleanText(model.title || "")} https://3dwarehouse.sketchup.com/model/${warehouse[1]}${warehouse[2] || ""}`;
  }

  // Desmos graphs (www.desmos.com/calculator/<hash>, also /3d/, /geometry/): each save is a new link, created then
  const desmos = url.match(/^https:\/\/www\.desmos\.com\/(calculator|3d|geometry)\/(\w+)/);
  if (desmos) {
    const graph = await runInPage(tab, readDesmosGraph, "ISOLATED", [desmos[2]]);
    const link = `https://www.desmos.com/${desmos[1]}/${desmos[2]}`;
    if (graph) return `${formatDate(graph.created) || "?"} ${titleIfNotInLink(graph.title, link)}${link}`;
  }

  // Visual Studio Marketplace (marketplace.visualstudio.com/items?itemName=<publisher>.<name>): first release, with
  // the product the extension is for, like the Chrome Web Store's "Chrome ext"
  const vsItem = url.match(/^https:\/\/marketplace\.visualstudio\.com\/items\?(?:[^#]*&)?itemName=([\w.-]+)/);
  if (vsItem) {
    const info = await runInPage(tab, readVsMarketplaceItem);
    const product = { 0: "Azure DevOps", 3: "VS Code", 4: "Visual Studio" }[info.type];
    return `${product ? `${product} ext ` : ""}${formatDate(info.released) || "?"} https://marketplace.visualstudio.com/items?itemName=${vsItem[1]}`;
  }

  // GrabCAD models (grabcad.com/library/<slug>): upload time of the same-site API, as the page's "Uploaded:" shows it
  const grabcad = url.match(/^https:\/\/grabcad\.com\/library\/([\w-]+)/);
  if (grabcad) {
    const model = await runInPage(tab, readGrabcadModel, "ISOLATED", [grabcad[1]]);
    const link = `https://grabcad.com/library/${grabcad[1]}`;
    if (model) return `${formatDate(model.created_at) || "?"} ${titleIfNotInLink(model.name, link)}${link}`;
  }

  // Wolfram Demonstrations (demonstrations.wolfram.com/<ID>/): publication date of the demonstration's data file
  const wolfram = url.match(/^https:\/\/demonstrations\.wolfram\.com\/(\w+)\/?(?:[?#]|$)/);
  if (wolfram) {
    const demo = await runInPage(tab, readWolframDemo, "ISOLATED", [wolfram[1]]);
    const link = `https://demonstrations.wolfram.com/${wolfram[1]}/`;
    if (demo) return `${formatDate(demo.PublishedDate) || "?"} ${titleIfNotInLink(demo.Title, link)}${link}`;
  }

  // F-Droid apps (f-droid.org/<lang>/packages/<id>/): date added to F-Droid
  const fdroid = url.match(/^https:\/\/f-droid\.org\/(?:[a-z]{2}(?:[-_][A-Za-z]{2,4})?\/)?packages\/([\w.]+)/);
  if (fdroid) {
    const added = await runInPage(tab, readFdroidAdded, "ISOLATED", [fdroid[1]]);
    return `Android ${formatDate(added) || "?"} https://f-droid.org/packages/${fdroid[1]}/`;
  }

  // Microsoft Store apps and games: app type and release date
  if (/^https:\/\/apps\.microsoft\.com\/detail\/(xp)?[a-z0-9]{12}/i.test(url)) {
    const info = await runInPage(tab, readMicrosoftStoreInfo);
    return `Windows${info.kind ? ` (${info.kind})` : ""} ${formatDate(info.released) || "?"} ${info.link}`;
  }

  // Chrome-Stats pages (chrome-stats.com/d/<id>: Android apps, browser extensions…): release date and link, no title
  if (/^https:\/\/chrome-stats\.com\//.test(url)) {
    const info = await runInPage(tab, readChromeStatsInfo);
    if (info) return `${formatDate(info.date) || "?"} ${info.link}`;
    // Not an app or extension page: handled like any other page below
  }

  // App Store apps (apps.apple.com/<country>/app/<name>/id<id>): compatible platforms and first release date
  if (APP_STORE.test(url)) {
    const info = await runInPage(tab, readAppStoreInfo);
    if (info) return appStoreLine(info, info.link);
  }

  if (/^https:\/\/((www|mobile)\.)?(x|twitter)\.com\//.test(url)) {
    // Profiles (x.com/<user>): month joined, the day isn't shown
    const info = await runInPage(tab, readXProfileInfo);
    const date = info && localizedDate(info.joined, info.lang);
    return date ? `${date} https://x.com/${info.user}` : null;
  }

  if (/^https:\/\/(www\.)?linkedin\.com\//.test(url)) {
    // Company pages, any tab: founding year, as "2024-xx-xx", and the link of the About tab, which shows it
    const company = url.match(/^https:\/\/(?:www\.)?linkedin\.com\/company\/([^/?#]+)/)?.[1];
    if (company) {
      const about = `https://www.linkedin.com/company/${company}/about/`;
      const year = await runInPage(tab, readLinkedInFoundedYear, "ISOLATED", [about]);
      return `${year ? `${year}-xx-xx` : "?"} ${about}`;
    }
    // Not a post (Pulse articles…): handled like any other page below
  }

  if (/^https:\/\/([a-z]+\.)?reddit\.com\//.test(url)) {
    const info = await runInPage(tab, readRedditInfo);
    if (!info) return null;
    return `${formatDate(info.date) || "?"} ${info.link}`;
  }

  if (/^https:\/\/www\.amazon\.[a-z.]+\//.test(url)) {
    const info = await runInPage(tab, readAmazonProductInfo);
    if (!info) return null;
    // The price changes: it comes with the month it was read, "(2026-11) €39.99"
    return `${formatDate(info.date) || "?"} ${info.link}${info.price ? ` ${consultedDate()} ${priceText(info.price, info.currency)}` : ""}`;
  }

  if (/^https:\/\/news\.ycombinator\.com\/item\?/.test(url)) {
    const info = await runInPage(tab, readHackerNewsItemInfo);
    if (!info) return null;
    return `${formatDate(info.date) || "?"} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  if (/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+/.test(url)) {
    const info = await runInPage(tab, readPubMedInfo);
    if (!info) return null;
    return `${formatDate(info.date) || "?"} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  // SoundCloud tracks (soundcloud.com/<user>/<track>): publish date and link
  if (/^https:\/\/soundcloud\.com\/[^/?#]+\/[^/?#]+/.test(url)) {
    const info = await runInPage(tab, readSoundCloudTrackInfo);
    if (info) return `${formatDate(info.date) || "?"} ${info.link}`;
    // Not a track (sets, likes…): handled like any other page below
  }

  // Pouët demoscene productions: like YouTube, "date @group - name link", one "@" per group
  if (/^https:\/\/www\.pouet\.net\/prod\.php\?/.test(url)) {
    const info = await runInPage(tab, readPouetProdInfo);
    if (!info) return null;
    const groups = info.groups.map(g => "@" + cleanText(g)).join(" ");
    return `${formatDate(info.date) || "?"} ${groups ? `${groups} - ` : ""}${cleanText(info.name)} ${info.link}`;
  }

  // Suno songs: like YouTube, "date @artist - title link"; the share link (/s/<code>) is kept
  if (/^https:\/\/suno\.com\/song\/[0-9a-f-]{36}/.test(url)) {
    const info = await runInPage(tab, readSunoSongInfo);
    const who = info.handle ? `@${cleanText(info.handle)} - ` : "";
    return `${formatDate(info.date) || "?"} ${who}${cleanText(info.title)} ${info.link}`;
  }

  // Shadertoy shaders: upload date and shader name (the link only has the ID)
  if (/^https:\/\/www\.shadertoy\.com\/view\/\w+/.test(url)) {
    const info = await runInPage(tab, readShadertoyInfo, "MAIN");
    return `${formatDate(info.date) || "?"} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  // iCloud shared shortcuts: creation date and name (the link only has the ID)
  if (/^https:\/\/www\.icloud\.com\/shortcuts\/[0-9a-f]{32}/.test(url)) {
    const info = await runInPage(tab, readICloudShortcutInfo);
    return `${info.created ? pacificDate(info.created) : "?"} ${titleIfNotInLink(info.name, info.link)}${info.link}`;
  }

  // Medium publications (medium.com/<publication>, its About, archive and other tabs, not its posts): date of the
  // first post, the publication's start
  const medium = url.match(/^https:\/\/medium\.com\/([a-z0-9-]+)\/?(?:(?:about|archive|all|latest|tagged)\b[^?#]*)?(?:[?#]|$)/)?.[1];
  if (medium && !/^(about|tag|tags|search|me|m|p|plans|membership|creators|policy|topics)$/.test(medium)) {
    const first = await runInPage(tab, readMediumFirstPost, "ISOLATED", [medium]);
    if (first !== null) return `${first ? pacificDate(first) : "?"} https://medium.com/${medium}/`;
  }

  // Google Groups threads (also a message's link, /c/<thread>/m/<message>): date of the first message, with the subject
  const groupsThread = url.match(/^https:\/\/groups\.google\.com\/((?:a\/[^/]+\/)?g\/[^/]+\/c\/[\w-]+)/)?.[1];
  if (groupsThread) {
    const info = await runInPage(tab, readGoogleGroupsThread, "ISOLATED", [groupsThread]);
    const link = `https://groups.google.com/${groupsThread}`;
    return `${info.first ? pacificDate(info.first * 1000) : "?"} ${titleIfNotInLink(info.subject, link)}${link}`;
  }

  // patch.gg projects (patch.gg/<user>/<project>, with their tabs, and the game page patch.gg/games/<user>/<project>):
  // creation time of the project's repository
  const patch = url.match(/^https:\/\/patch\.gg\/(games\/)?([\w.-]+)\/([\w.-]+)/);
  if (patch && !patch[2].startsWith("@")) {
    const created = await runInPage(tab, readPatchProjectCreated, "ISOLATED", [patch[2], patch[3]]);
    const link = `https://patch.gg/${patch[1] || ""}${patch[2]}/${patch[3]}`;
    return `${formatDate(created) || "?"} ${link}`;
  }

  // Printables models: first publication (a republished model's datePublished is its last one), dated in PT, then
  // "@<handle> - <name>" like Sketchfab
  if (/^https:\/\/www\.printables\.com\/(?:[a-z]{2}\/)?model\/\d+/.test(url)) {
    const info = await runInPage(tab, readPrintablesModelInfo);
    const by = info.user && info.name ? `@${cleanText(info.user)} - ${cleanText(info.name)} ` : "";
    return `${formatDate(info.published) || "?"} ${by}${info.link}`;
  }

  // Apple user guides (support.apple.com/<locale>/guide/…) carry no date at all: the date read, and the link without
  // the locale (support.apple.com serves the reader's)
  const appleGuide = url.match(/^https:\/\/support\.apple\.com\/(?:[a-z]{2}-[a-z0-9]{2,4}\/)?(guide\/[^?#]+)/);
  if (appleGuide) return `${consultedDate()} https://support.apple.com/${appleGuide[1]}`;

  // GitHub releases: publication date, dated in PT
  if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/tag\/[^/?#]+/.test(url)) {
    const info = await runInPage(tab, readGitHubReleaseInfo);
    return `${formatDate(info.published) || "?"} ${info.link}`;
  }

  // PyPI projects: date of the first release
  if (/^https:\/\/pypi\.org\/project\/[^/?#]+/.test(url)) {
    const info = await runInPage(tab, readPyPIProjectInfo);
    return `${formatDate(info.date) || "?"} ${info.link}`;
  }

  // French medicines database (base-donnees-publique.medicaments.gouv.fr/medicament/<CIS>/…): marketing authorization
  // date ("Date de l'autorisation : 04/06/1992") and the medicine's name, the same line on every tab of its page
  const medicine = url.match(/^https:\/\/base-donnees-publique\.medicaments\.gouv\.fr\/medicament\/(\d+)/);
  if (medicine) {
    const info = await runInPage(tab, readMedicineInfo);
    return `${formatDate(info.date) || "?"} ${cleanText(info.name)} https://base-donnees-publique.medicaments.gouv.fr/medicament/${medicine[1]}/extrait`;
  }

  // Have I Been Pwned breaches: when the breach occurred ("Breach Occurred: November 2026", month only), then the
  // day it was added to HIBP in parentheses ("Added to HIBP: 2 Dec 2026"), the user's format
  if (/^https:\/\/haveibeenpwned\.com\/Breach\/[^/?#]+/i.test(url)) {
    const info = await runInPage(tab, readHibpBreachInfo);
    return `${formatDate(info.occurred) || "?"}${info.added ? ` (${formatDate(info.added)})` : ""} ${info.link}`;
  }

  // Crunchbase organizations: founding date, as precise as Crunchbase knows it (day, month or year)
  if (/^https:\/\/www\.crunchbase\.com\/organization\/[^/?#]+/.test(url)) {
    const info = await runInPage(tab, readCrunchbaseInfo);
    const [y, mo, d] = info.founded.split("-");
    const date = !y ? "?" : info.precision === "day" ? info.founded : info.precision === "month" ? `${y}-${mo}-xx` : `${y}-xx-xx`;
    return `${date} ${info.link}`;
  }

  // Y Combinator company pages: founding year ("Founded: 2023"), as "2023-xx-xx"
  if (/^https:\/\/www\.ycombinator\.com\/companies\/[^/?#]+/.test(url)) {
    const info = await runInPage(tab, readYCCompanyInfo);
    return `${info.year ? `${info.year}-xx-xx` : "?"} ${info.link}`;
  }

  // ScienceDirect Topics pages compile excerpts and have no date of their own: use the year of the
  // source their definition is based on, as "2022-xx-xx"
  if (/^https:\/\/www\.sciencedirect\.com\/topics\//.test(url)) {
    const info = await runInPage(tab, readScienceDirectTopicInfo);
    return `${info.year ? `${info.year}-xx-xx` : "?"} ${info.link}`;
  }

  if (/^https:\/\/www\.nidcd\.nih\.gov\/health\/./.test(url)) {
    const info = await runInPage(tab, readNidcdInfo);
    return `${formatDate(info.date) || "?"} ${cleanText(info.title)} ${info.link}`;
  }

  const figure = url.match(/^https:\/\/www\.researchgate\.net\/figure\/[^/?#]*_(\d+)(?=$|[/?#])/);
  if (figure) {
    const info = await runInPage(tab, readResearchGateFigure, undefined, [figure[1]]);
    return `${localizedDate(info.date, "en") || consultedDate()} ${titleIfNotInLink(info.title, figure[0])}${figure[0]}`;
  }

  if (/^https:\/\/www\.sony\.(com|net)\/([a-z]{2}\/)?SonyInfo\/News\//i.test(url)) {
    const info = await runInPage(tab, readSonyNewsInfo);
    return `${formatDate(info.date) || "?"} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  // Any other web page (news articles like Le Parisien…): publish date from the page metadata;
  // without one, the month the page was read, "(2026-10)"
  if (/^https?:\/\//.test(url)) {
    const info = await runInPage(tab, readArticleInfo);
    return `${formatDate(info.published) || consultedDate()} ${titleIfNotInLink(info.title, info.link)}${info.link}`;
  }

  return null;
}

// Lines that need no page access (tab: only to name an Instagram post's creator; null for an archived link)
async function linkLine(url, tab) {
  if (/^https:\/\/((www|mobile)\.)?(x|twitter)\.com\/[^/?#]+\/status\/\d+/.test(url)) return xPostLine(url);
  if (/^https:\/\/(www\.)?linkedin\.com\//.test(url) && linkedinPostLine(url)) return linkedinPostLine(url);
  return await idPostLine(url, tab) || await forgeLine(url) || await githubAccountLine(url) || await wikipediaLine(url) || await npmLine(url)
    || await firefoxAddonLine(url) || await arxivLine(url) || await dweetLine(url) || await oeisLine(url)
    || twiglLine(url) || await threejsExampleLine(url) || await transactionLine(url, tab);
}

// Blockchain transactions, by their explorers' links (what comes before the hash): when the block was made, in UTC (the
// explorers' and the blocks' own time, not PT), from public servers of the chain (CORS allowed), as the explorers show
// Cloudflare checks. A chain with Ethereum's API is its server's address (one that keeps the old blocks), others a
// function giving the Unix seconds.
const TRANSACTIONS = {
  "blockchain.com/explorer/transactions/btc": bitcoinTime,
  "mempool.space/tx": bitcoinTime,
  "blockstream.info/tx": bitcoinTime,
  "solscan.io/tx": solanaTime,
  "explorer.solana.com/tx": solanaTime,
  "blockchain.com/explorer/transactions/eth": "https://ethereum-rpc.publicnode.com",
  "etherscan.io/tx": "https://ethereum-rpc.publicnode.com",
  "bscscan.com/tx": "https://bsc-rpc.publicnode.com",
  "tronscan.org/#/transaction": "https://api.trongrid.io/jsonrpc",
  "hyperevmscan.io/tx": "https://rpc.hyperliquid.xyz/evm",
  "basescan.org/tx": "https://mainnet.base.org",
  "arbiscan.io/tx": "https://arb1.arbitrum.io/rpc",
  "optimistic.etherscan.io/tx": "https://mainnet.optimism.io",
  "polygonscan.com/tx": "https://polygon.drpc.org",
  "snowtrace.io/tx": "https://api.avax.network/ext/bc/C/rpc",
  "snowscan.xyz/tx": "https://api.avax.network/ext/bc/C/rpc",
  "gnosisscan.io/tx": "https://rpc.gnosischain.com",
  "lineascan.build/tx": "https://rpc.linea.build",
  "scrollscan.com/tx": "https://rpc.scroll.io",
  "mantlescan.xyz/tx": "https://rpc.mantle.xyz",
  "sonicscan.org/tx": "https://rpc.soniclabs.com",
};

async function transactionLine(url, tab) {
  const m = url.match(/^https:\/\/(?:www\.)?(.+?)\/(\w{64,88})(?=$|[/?#])/);
  const chain = m && TRANSACTIONS[m[1]];
  if (!chain) return null;
  const time = await (typeof chain === "string" ? evmTime(chain, m[2]) : chain(m[2], tab)).catch(() => null);
  return `${time ? new Date(time * 1000).toISOString().slice(0, 10) : "?"} ${m[0]}`;
}

async function rpc(server, method, ...params) {
  const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method, params });
  return (await (await fetch(server, { method: "POST", headers: { "Content-Type": "application/json" }, body })).json()).result;
}

async function evmTime(server, hash) {
  const tx = await rpc(server, "eth_getTransactionByHash", `0x${hash.replace(/^0x/, "")}`); // (Tron writes no 0x)
  return Number((await rpc(server, "eth_getBlockByNumber", tx.blockNumber, false)).timestamp);
}

// Not in a block yet: when it was broadcast
async function bitcoinTime(hash) {
  const { status } = await (await fetch(`https://mempool.space/api/tx/${hash}`)).json();
  return status.block_time || (await (await fetch(`https://blockchain.info/rawtx/${hash}?cors=true`)).json()).time;
}

// The public server keeps only the last days: older ones by the date the page shows ("December 23, 2026 12:40:06 +UTC")
async function solanaTime(hash, tab) {
  const tx = await rpc("https://solana-rpc.publicnode.com", "getTransaction", hash, { maxSupportedTransactionVersion: 0 });
  if (tx) return tx.blockTime;
  const shown = tab && await runInPage(tab, () => document.body.innerText.match(/([A-Z][a-z]{2,8} \d{1,2}, \d{4})[^\n]{0,20}UTC/)?.[1]);
  return Date.parse(`${shown} UTC`) / 1000;
}

// Dwitter dweets (www.dwitter.net/d/<id>, also DweetView's killedbyapixel.github.io/DweetView/?d=<id>): "@<user> -
// <author's comment>", like Sketchfab, from the public API (CORS allowed): "posted" (UTC, PT date) and
// "author.username" of /api/dweets/<id>/, and the author's first comment of /api/comments/?reply_to=<id>, which stands
// for a title (none, or only a link to a dweet, "d/36745": "@<user>" alone)
async function dweetLine(url) {
  const m = url.match(/^https:\/\/(?:www\.dwitter\.net\/d\/|killedbyapixel\.github\.io\/DweetView\/\?(?:[^#]*&)?d=)(\d+)/);
  if (!m) return null;
  try {
    const [dweet, comments] = await Promise.all([`dweets/${m[1]}/`, `comments/?reply_to=${m[1]}`]
      .map(async path => (await fetch(`https://www.dwitter.net/api/${path}`)).json()));
    const user = dweet.author.username;
    const comment = comments.results?.find(c => c.author === user)?.text.trim() || "";
    const title = comment && !/^(\S*d\/\d+\s*)+$/.test(comment) ? ` - ${cleanText(comment)}` : "";
    return `${formatDate(dweet.posted) || "?"} @${cleanText(user)}${title} https://www.dwitter.net/d/${m[1]}`;
  } catch (e) { return null; }
}

// twigl shaders shared by link (twigl.app/?ss=<key>): the key is a Firebase push ID, whose first 8 characters are its
// creation time in ms, in base 64 ("-0-9A-Z_a-z", in that order); the page shows that time ("3/5/2023, 12:23:07 AM")
function twiglLine(url) {
  const m = url.match(/^https:\/\/twigl\.app\/?\?(?:[^#]*&)?ss=([-\w]{20})/);
  if (!m) return null;
  const digits = "-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz";
  const ms = [...m[1].slice(0, 8)].reduce((time, c) => time * 64 + digits.indexOf(c), 0);
  return `${pacificDate(ms)} https://twigl.app/?ss=${m[1]}`;
}

// three.js examples (threejs.org/examples/#<name>, or its page /examples/<name>.html): the pages have no date, so the
// first commit of examples/<name>.html in mrdoob/three.js on GitHub, the day the example was added
async function threejsExampleLine(url) {
  const m = url.match(/^https:\/\/threejs\.org\/examples\/(?:#|(?=\w+\.html))(\w+)/);
  if (!m) return null;
  const first = await FORGES[0].firstCommit("mrdoob/three.js", `examples/${m[1]}.html`).catch(() => undefined);
  return `${pacificDate(Date.parse(first)) || "?"} https://threejs.org/examples/#${m[1]}`;
}

// OEIS sequences (oeis.org/A032799): the date its author wrote ("_Patrick De Geest_, May 15 1998", or a year alone:
// "_N. J. A. Sloane_, 1964"), else `created` (1991-04-30 or 1999-12-11 for the sequences of the first databases), and
// the name, from the public JSON search (CORS allowed)
async function oeisLine(url) {
  const m = url.match(/^https:\/\/oeis\.org\/(A\d{6})/);
  if (!m) return null;
  try {
    const [seq] = await (await fetch(`https://oeis.org/search?q=id:${m[1]}&fmt=json`)).json();
    const link = `https://oeis.org/${m[1]}`;
    const written = seq.author?.match(/, (?:(\w{3}) (\d{1,2}) )?(\d{4})\s*$/);
    const date = written ? localizedDate(written[0].slice(2), "en") || `${written[3]}-xx-xx` : formatDate(seq.created);
    return `${date || "?"} ${titleIfNotInLink(seq.name.replace(/\.$/, ""), link)}${link}`;
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Timestamp of a link's first Wayback Machine capture ("20170319021736"), from the same-site CDX API
// The month of the oldest first Wayback capture of these links, "(2017-03)": the page existed then (the user's convention)
async function firstCaptureMonth(tab, links) {
  const [t] = (await Promise.all(links.map(link => runInPage(tab, readWaybackFirstCapture, "ISOLATED", [link]))))
    .filter(Boolean).sort();
  return t ? `(${pacificDate(Date.UTC(t.slice(0, 4), t.slice(4, 6) - 1, t.slice(6, 8), t.slice(8, 10), t.slice(10, 12))).slice(0, 7)})` : "";
}

async function readWaybackFirstCapture(link) {
  try {
    return (await (await fetch(`/cdx/search/cdx?url=${encodeURIComponent(link)}&limit=1&fl=timestamp`)).text()).trim();
  } catch (e) { return ""; }
}

function flashBadge(tabId, text, color) {
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({ tabId, text });
  setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }), 1500);
}

// Characters forbidden in file names -> full-width look-alikes that are allowed
const FILENAME_SAFE = { "\\": "＼", "/": "／", ":": "：", "*": "＊", "?": "？", '"': "＂", ">": "＞", "<": "＜", "|": "｜" };

function cleanText(s) {
  return s.trim().replace(/\s+/g, " ").replace(/ - /g, ", ").replace(/[\\/:*?"<>|]/g, ch => FILENAME_SAFE[ch]);
}

// A title ending with " | <channel>" (or " - ", " – ", " — ", " · ") repeats the channel: dropped
function withoutChannelSuffix(title, channels) {
  const t = title.trim();
  const end = channels.find(c => c && t.toLowerCase().endsWith(c.trim().toLowerCase())
    && /\s[|｜\-–—·•]\s*$/.test(t.slice(0, t.length - c.trim().length)));
  return end ? t.slice(0, t.length - end.trim().length).replace(/\s[|｜\-–—·•]\s*$/, "") : t;
}

// X (Twitter) post IDs are "snowflakes": the top bits are the creation time in ms since
// 2010-11-04 01:42:54.657 UTC, so the date needs no page access (X often requires sign-in)
function xPostLine(url) {
  const m = url.match(/^https:\/\/[^/]+\/([^/?#]+)\/status\/(\d+)/);
  if (!m) return null;
  const id = BigInt(m[2]);
  // Older posts (before November 2010) have small sequential IDs that carry no date.
  // Dated in PT, like every exact time.
  const date = id < 10000000000000n ? "?" : pacificDate(Number((id >> 22n) + 1288834974657n));
  // Then 𝕏[user／id], the user's tag (like YouTube's YT[id]), file-name safe
  return `${date} https://x.com/${m[1]}/status/${m[2]} 𝕏[${cleanText(`${m[1]}/${m[2]}`)}]`;
}

// X profiles show "Joined October 2021" (in the page's language) and no date metadata
function readXProfileInfo() {
  const user = location.pathname.match(/^\/([A-Za-z0-9_]{1,15})(\/|$)/)?.[1];
  // The title "Name (@user) / X" follows in-page navigation: it tells this is that profile's page
  if (!user || !document.title.toLowerCase().includes(`(@${user.toLowerCase()})`)) return null;
  // The "Joined" line: data-testid="UserJoinDate" when signed in, the line with the calendar icon when signed out
  const joined = (document.querySelector('[data-testid="UserJoinDate"]')
    || document.querySelector('svg[data-icon="icon-calendar"]')?.parentElement)?.textContent || "";
  return { joined, lang: document.documentElement.lang || "en", user };
}

// A date written in a page's language: "Joined October 2021", "Actif depuis le 21 mars 2008", "Joined Mar 21, 2008",
// "2008年3月21日" -> "2008-03-21", "2021-10-xx" without day, "" without year and month. Month names come from Intl
// in that language, long and short; the longest one found wins (Japanese "11月" isn't "1月").
function localizedDate(text, lang) {
  const pad = n => String(n).padStart(2, "0");
  const t = text.toLowerCase();
  const ymd = t.match(/((?:19|20)\d\d)\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})\D/);   // year first: 2008年3月21日, 2008. 3. 21.
  if (ymd) return `${ymd[1]}-${pad(ymd[2])}-${pad(ymd[3])}`;
  const year = t.match(/\b(?:19|20)\d\d\b/)?.[0];
  let format;
  try { format = style => new Intl.DateTimeFormat(lang, { month: style }); format("long"); } catch (e) { format = style => new Intl.DateTimeFormat("en", { month: style }); }
  let month = 0, name = "";
  for (const style of ["long", "short"]) {
    for (let m = 0; m < 12; m++) {
      const n = format(style).format(new Date(2000, m, 1)).toLowerCase().replace(/\.$/, "");
      if (t.includes(n) && n.length > name.length) { month = m + 1; name = n; }
    }
  }
  if (!month) {
    const dmy = t.match(/\b(\d{1,2})[./](\d{1,2})[./]((?:19|20)\d\d)\b/);   // no name: day first, 21.03.2008
    return dmy ? `${dmy[3]}-${pad(dmy[2])}-${pad(dmy[1])}` : "";
  }
  if (!year) return "";
  const day = t.replace(year, "").replace(name, "").match(/\b(\d{1,2})\b/)?.[1];
  return `${year}-${pad(month)}-${day && day >= 1 && day <= 31 ? pad(day) : "xx"}`;
}

// LinkedIn post IDs (activity, share, ugcPost) also start with the creation time in ms: ID >> 22
function linkedinPostLine(url) {
  const u = new URL(url);
  const id = u.pathname.match(/(?:activity|share|ugcPost)[-:](\d{19})/)?.[1];
  if (!id) return null;
  // Dated in PT, like every exact time
  const date = pacificDate(Number(BigInt(id) >> 22n));
  return `${date} https://www.linkedin.com${u.pathname}`;
}

// Post IDs that carry their creation time, so the date needs no page access (these sites often require
// sign-in). Dated in PT, like every exact time. Checked on real posts:
// - TikTok /@user/video/<id> (also /photo/): id >> 32 = Unix seconds
// - Instagram /p/<code>/, /reel/<code>/ and Threads /@user/post/<code>: the code is the media ID in base 64
//   (A-Z a-z 0-9 - _), whose top bits are ms since 2011-08-24 21:07:01.721 UTC: (id >> 23) + 1314220021721;
//   older posts have small sequential IDs that carry no date
// - Bluesky /profile/<handle>/post/<rkey>: the rkey is a TID, 13 base-32 digits (2-7 a-z), microseconds >> 10
// - Mastodon <server>/@user/<id>: id >> 16 = ms
async function idPostLine(url, tab) {
  const u = new URL(url);
  const host = u.hostname.replace(/^www\./, "");
  const digits = (code, alphabet) => [...code].reduce((n, c) => n * BigInt(alphabet.length) + BigInt(alphabet.indexOf(c)), 0n);
  let m;
  if (host === "tiktok.com" && (m = u.pathname.match(/^\/(@[^/]+)\/(video|photo)\/(\d{19})/))) {
    return `${pacificDate(Number(BigInt(m[3]) >> 32n) * 1000)} https://www.tiktok.com/${m[1]}/${m[2]}/${m[3]}`;
  }
  const instagram = host === "instagram.com" && u.pathname.match(/^\/(?:([^/]+)\/)?(p|reels?|tv)\/([A-Za-z0-9_-]{1,11})\/?$/);
  const threads = /^threads\.(com|net)$/.test(host) && u.pathname.match(/^\/(@[^/]+)\/post\/([A-Za-z0-9_-]{1,11})\/?$/);
  if (instagram || threads) {
    const code = instagram ? instagram[3] : threads[2];
    const id = digits(code, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_");
    const date = id < 1n << 40n ? "?" : pacificDate(Number((id >> 23n) + 1314220021721n));
    if (threads) return `${date} https://www.threads.com/${threads[1]}/post/${code}`;
    // Instagram links rarely name the creator: "date @user link" like YouTube
    const user = instagram[1] || tab && await runInPage(tab, readInstagramUser, "ISOLATED", [code]);
    // instagr.am, Instagram's short host, keeps profile and /p/ paths, not /reel/ or /tv/ (404)
    const kind = instagram[2].replace("reels", "reel");
    return `${date} ${user ? `@${user} ` : ""}${kind === "p" ? "https://instagr.am" : "https://www.instagram.com"}/${kind}/${code}/`;
  }
  // Mastodon posts on any server (/@user/<id>, /@user@server/<id>): id >> 16 = ms; the oldest posts have sequential IDs
  if ((m = u.pathname.match(/^\/(@[^/]+)\/(\d{6,19})\/?$/))) {
    const id = BigInt(m[2]);
    return `${id < 1n << 40n ? "?" : pacificDate(Number(id >> 16n))} https://${u.hostname}/${m[1]}/${m[2]}`;
  }
  if (host === "bsky.app" && (m = u.pathname.match(/^\/profile\/([^/]+)\/post\/([^/]+)/))) {
    const date = /^[2-7a-z]{13}$/.test(m[2]) ? pacificDate(Number(digits(m[2], "234567abcdefghijklmnopqrstuvwxyz") >> 10n) / 1000) : "?";
    return `${date} https://bsky.app/profile/${m[1]}/post/${m[2]}`;
  }
  return null;
}

// Runs in the page (must be self-contained)
// Texts of an Instagram profile's "About this account" sheet ("Date joined", "April 2022", "Account based in"…, in the
// UI language), from the same-site Bloks request the sheet makes; it needs the session tokens (fb_dtsg, LSD) and the
// Bloks version, read with the account ID from the profile page fetched (~0.4 s; the loaded page keeps the first
// profile's data after in-page navigation). Signed out, no tokens: no texts
async function readInstagramJoined(user) {
  try {
    const html = await (await fetch(`/${user}/`)).text();
    const token = name => html.match(new RegExp(`"${name}",\\[\\],\\{"(?:token|versioningID)":"([^"]+)"`))?.[1];
    const [id, dtsg, lsd, bkv] = [html.match(/"profilePage_(\d+)"/)?.[1], token("DTSGInitialData"), token("LSD"), token("WebBloksVersioningID")];
    if (!id || !dtsg || !bkv) return { texts: [] };
    const body = new URLSearchParams({ __a: "1", fb_dtsg: dtsg, lsd: lsd || "",
      params: JSON.stringify({ referer_type: "ProfileUsername", target_user_id: id }) });
    const sheet = await (await fetch(`/async/wbloks/fetch/?appid=com.bloks.www.ig.about_this_account&type=app&__bkv=${bkv}`,
      { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })).text();
    return { texts: [...sheet.matchAll(/"\)":"([^"]{2,60})"/g)].map(m => m[1]), lang: document.documentElement.lang };
  } catch (e) { return { texts: [] }; }
}

// Runs in the page (must be self-contained)
// The creator of an Instagram post is in og:url ("https://www.instagram.com/instagram/reel/<code>/"): the loaded
// page's when it is that post (in-page navigation keeps the first page's head), else the post page fetched (~0.5 s)
async function readInstagramUser(code) {
  const userOf = doc => doc.querySelector('meta[property="og:url"]')?.content
    .match(new RegExp(`^https://www\\.instagram\\.com/([^/]+)/(?:p|reels?|tv)/${code}/`))?.[1];
  let user = userOf(document);
  if (!user) {
    try { user = userOf(new DOMParser().parseFromString(await (await fetch(`/p/${code}/`)).text(), "text/html")); } catch (e) {}
  }
  return user || "";
}

// Date a page was read, for pages with no date of their own: always the month in parentheses, "(2026-10)" (the user's
// convention), so it shows at once that it is not the page's date and not to the day
function consultedDate() {
  return `(${pacificDate(Date.now()).slice(0, 7)})`;
}

// 39.99, "EUR" -> "€39.99": the currency's symbol ("CA$" for Canadian dollars), else a Unicode currency sign, else
// its code ("AED39.99")
function priceText(amount, currency) {
  const format = display => new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: display,
    useGrouping: false }).format(amount).replace(/\s/g, "");
  const symbol = format("symbol");
  if (!symbol.startsWith(currency)) return symbol;
  const narrow = format("narrowSymbol");
  return /^\p{Sc}\d/u.test(narrow) ? narrow : symbol;
}

// Time in ms -> "2025-12-15", the day in Pacific Time (PT, America/Los_Angeles): every exact time gets the same date
// for everyone, wherever they copy the link (the user's rule; the stores and YouTube date in PT too)
function pacificDate(ms) {
  return isFinite(ms) ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(ms) : "";
}

// Links that don't carry the title (nature.com/articles/s41598-025-97652-6, Sony press releases)
// get it in the line, made file name safe: it is kept when fewer than half of the title's
// words (4+ letters, else all of them; accents removed) appear in the link's path.
function titleIfNotInLink(title, link) {
  if (!title) return "";
  const norm = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let path;
  try { path = norm(decodeURIComponent(new URL(link).pathname)); } catch (e) { path = norm(link); }
  const all = norm(title).split(/[^a-z0-9]+/).filter(Boolean);
  const words = all.some(w => w.length >= 4) ? all.filter(w => w.length >= 4) : all;
  const inLink = words.filter(w => path.includes(w)).length;
  return words.length && inLink / words.length >= 0.5 ? "" : cleanText(title) + " ";
}

// The line's date: an exact time, with its time zone ("2025-02-18T04:32:27+00:00", "…Z", YouTube's "…-08:00"), is
// the day in Pacific Time (pacificDate); a date written without a time zone ("2015-05-30", "2021-10-xx",
// "2010-06-27 16:20:13") is kept as written, and so is a UTC midnight, a date stored as a time (the Microsoft
// Store's "releaseDateUtc":"2010-10-18T00:00:00.0000000Z")
function formatDate(s) {
  s = String(s || "").trim();
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})$/i.test(s)
    && !/^\d{4}-\d{2}-\d{2}T00:00(:00(\.0+)?)?(Z|[+-]00:?00)$/i.test(s)) {
    return pacificDate(Date.parse(s.replace(" ", "T").replace(/(\.\d{3})\d+/, "$1").replace(/([+-]\d{2})(\d{2})$/, "$1:$2")));
  }
  return s.match(/^\d{4}-(\d{2}|xx)-(\d{2}|xx)/)?.[0] || "";
}

// Runs in the page (must be self-contained)
// A channel shows "Joined Mar 21, 2008" ("Actif depuis le 21 mars 2008"…) only in its About panel, whose data is in
// the /about page (fetched, ~1 s, 2-3 MB), next to the channel's canonical link (https://www.youtube.com/@mkbhd)
async function readYouTubeChannelInfo() {
  const base = location.pathname.match(/^\/(@[^/]+|(?:channel|c|user)\/[^/]+)/)[1];
  let joined = "", link = `https://www.youtube.com/${base}`, lang = "en";
  try {
    const html = await (await fetch(`/${base}/about`)).text();
    const m = html.match(/"joinedDateText":\{"content":"([^"]+)"[^]{0,200}?"canonicalChannelUrl":"([^"]+)"/);
    if (m) {
      joined = JSON.parse(`"${m[1]}"`);
      link = m[2].replace(/^http:/, "https:");
    }
    lang = html.match(/<html[^>]* lang="([^"]+)"/)?.[1] || lang;
  } catch (e) {}
  return { joined, lang, link };
}

// Runs in the page (must be self-contained)
async function readVideoInfo() {
  const url = new URL(location.href);
  const id = url.searchParams.get("v") || (url.pathname.match(/^\/shorts\/([^/?]+)/) || [])[1];
  if (!id) return null;

  // Only accept player data whose videoId matches the URL, so we never copy the previous video
  const findResponse = () => {
    for (const p of document.querySelectorAll("#movie_player, #shorts-player")) {
      const r = typeof p.getPlayerResponse === "function" ? p.getPlayerResponse() : null;
      if (r?.videoDetails?.videoId === id) return r;
    }
    const r = window.ytInitialPlayerResponse;
    return r?.videoDetails?.videoId === id ? r : null;
  };

  // Right after navigating to a new video, the player may need a moment to update
  let resp = findResponse();
  for (let i = 0; i < 15 && !resp; i++) {
    await new Promise(r => setTimeout(r, 200));
    resp = findResponse();
  }

  const micro = resp?.microformat?.playerMicroformatRenderer;
  const channel = resp?.videoDetails?.author || micro?.ownerChannelName
    || document.querySelector("#owner ytd-channel-name a")?.innerText?.trim() || "";

  // Collaborations: the player only knows the main channel, the full list is in the
  // "Collaborators" dialog data of the owner block under the video
  const findCollaborators = () => {
    const owner = document.querySelector("ytd-watch-metadata ytd-video-owner-renderer");
    const items = owner?.data?.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy
      ?.inlineContent?.dialogViewModel?.customContent?.listViewModel?.listItems;
    const names = (items || []).map(i => i.listItemViewModel?.title?.content?.trim()).filter(Boolean);
    // Must contain the main channel, otherwise it's leftover data from the previous video
    return names.length > 1 && names.includes(channel) ? names : null;
  };
  // Wait until the page below the player shows this video (not needed on /shorts/)
  const flexy = document.querySelector("ytd-watch-flexy");
  for (let i = 0; i < 10 && url.pathname === "/watch" && flexy?.getAttribute("video-id") !== id; i++) {
    await new Promise(r => setTimeout(r, 200));
  }
  const channels = findCollaborators() || [channel];

  return {
    id,
    title: resp?.videoDetails?.title
      || document.querySelector("ytd-watch-metadata h1")?.innerText?.trim() || "",
    channels,
    published: micro?.publishDate || micro?.uploadDate || ""
  };
}

// Runs in the page (must be self-contained)
async function readPlayAppInfo(fetchRegions, link = location.href) {
  const id = new URL(link).searchParams.get("id");
  if (!id) return null;

  // The app data is one of the page's AF_initDataCallback blocks: "ds:5" when signed out, another
  // key when signed in, so take the block whose app[77][0] is this app's id. app[10] is the release
  // date (["Dec 14, 2012", [1355491348, ...]]), read from the timestamp so the page language doesn't
  // matter. Returns undefined when no block describes this app (e.g. stale page after in-page navigation).
  const releasedFrom = html => {
    for (const m of html.matchAll(/AF_initDataCallback\(\{key: 'ds:\d+'[^]*?data:([^]*?), sideChannel: \{\}\}\);/g)) {
      try {
        const app = JSON.parse(m[1])?.[1]?.[2];
        if (app?.[77]?.[0] !== id) continue;
        // An exact time: its Pacific date is the one Google Play shows ("Oct 7, 2020" for 2020-10-08 05:47 UTC)
        const ts = app[10]?.[1]?.[0];
        return ts ? new Date(ts * 1000).toISOString() : "";
      } catch (e) {}
    }
    return undefined;
  };

  // The loaded page, or else (fetchRegions) the app page for the US, then other regions
  const scripts = [...document.scripts].map(s => s.textContent).join("\n");
  let released = fetchRegions ? "" : releasedFrom(scripts);
  for (const gl of fetchRegions ? ["US", "FR", "GB", "CH"] : []) {
    if (released) break;
    try {
      const res = await fetch(`/store/apps/details?id=${encodeURIComponent(id)}&hl=en&gl=${gl}`);
      released = releasedFrom(await res.text());
    } catch (e) {}
  }
  // Older pages (Wayback captures) write their dates in the page's language: <html lang>, else the language its own
  // links carry ("hl=cs", the most frequent; the language menu has each once). 2019-2021: the release date is a text
  // at [0][12][36] of the ds:5 block, whose data is a function ("Mar 10, 2011"); before 2018 there is none, only
  // review dates (" - 11. srpen 2011" until 2013, then "7 December 2016")
  const langs = [...document.querySelectorAll('a[href*="hl="]')].map(a => a.href.match(/[?&]hl=([\w-]+)/)?.[1]);
  const lang = document.documentElement.lang
    || langs.sort((a, b) => langs.filter(l => l === b).length - langs.filter(l => l === a).length)[0];
  let written = "";
  try {
    written = JSON.parse(scripts.match(/AF_initDataCallback\(\{key: 'ds:5'[^]*?data:function\(\)\{return ([^]*?)\}\}\);/)[1])[0][12][36];
  } catch (e) {}
  const reviews = [...document.querySelectorAll(".doc-review-date, .review-date")].map(e => e.textContent);
  return { id, released: released || "", written: typeof written === "string" ? written : "", reviews, lang };
}

// Runs in the page (must be self-contained)
async function readArticleInfo() {
  // A forum thread's later page, or a link to a later post, shows later posts: its first page, fetched, has the
  // initial post, and gives the line's link. phpBB's and FluxBB's canonical link is the topic's first page (FluxBB's
  // page is "p="); MyBB ("thread-12-page-2.html", "-post-34", "-lastpost"), XenForo ("/threads/title.12/page-2"),
  // Invision ("/topic/12-title/page/2/"), Vanilla ("/discussion/12/title/p2"), ProBoards ("/thread/12/title?page=2"),
  // SMF ("topic=12.20", "topic=12.msg34"), vBulletin and Discuz! ("title-12-2.html", "12-title/page2", "thread-12-2-1.html",
  // known by their generator tag, as these links are common) write the page or post in the link
  const first = new URL(location.href);
  first.hash = "";
  const phpBBFirst = document.querySelector('link[rel="canonical"]')?.href;
  if (/\/viewtopic\.php$/.test(first.pathname) && /[?&](start|p|pid)=/.test(first.search) && phpBBFirst?.includes("viewtopic.php")) {
    first.href = phpBBFirst;
    first.searchParams.delete("p");
  }
  first.pathname = first.pathname.replace(/(\/thread-\d+)-(?:page-\d+|post-\d+|lastpost|newpost)\.html$/, "$1.html")
    .replace(/(\/threads\/[^/]+)\/(?:page|post)-\d+\/?$/, "$1/").replace(/(\/topic\/[^/]+)\/page\/\d+\/?$/, "$1/")
    .replace(/(\/discussion\/\d+(?:\/[^/]+)?)\/p\d+$/, "$1");
  first.search = first.search.replace(/([?&;]topic=\d+)\.\w+/, "$1.0");
  if (first.pathname.endsWith("/showthread.php") || /^\/thread\/\d+/.test(first.pathname)) first.searchParams.delete("page");
  const generator = document.querySelector('meta[name="generator"]')?.content || "";
  if (/vBulletin/i.test(generator)) {
    first.pathname = first.pathname.replace(/(-\d+)-\d+\.html$/, "$1.html").replace(/\/page\d+$/, "");
    first.search = first.search.replace(/\/page\d+$/, "");
  }
  if (/Discuz!/i.test(generator)) {
    first.pathname = first.pathname.replace(/(\/thread-\d+)-\d+-\d+\.html$/, "$1-1-1.html");
    if (first.searchParams.get("mod") === "viewthread") first.searchParams.delete("page");
  }
  let doc = document, pageUrl = location.href;
  if (first.href !== location.href.replace(/#.*/, "")) {
    try {
      const res = await fetch(first.href);
      if (res.ok) {
        doc = new DOMParser().parseFromString(await res.text(), "text/html");
        pageUrl = first.href;
      }
    } catch (e) {}
  }
  // A Claude artifact opened inside the claude.ai app (sidebar, "Chat", "Share") shows the artifact's own viewer
  // page in a same-origin frame (claude.ai/code/artifact/<uuid>): that viewer has its version time and title
  const viewer = doc.querySelector('iframe[src*="/code/artifact/"]')?.contentDocument;
  if (viewer?.querySelector("#frame-slot")) doc = viewer;
  const meta = sel => doc.querySelector(sel)?.content;
  // Dates of the usual tags, complete first. Scientific journals (Nature…) use citation_* / Dublin Core tags, as
  // "2025/06/03" or "2024 Oct 3" (PMC); their citation_publication_date can be the print issue month only
  // ("2026/07", "2011"), so the online date comes first, and a partial date only after the dates shown on the page
  const dates = list => list.map(d => dateFromText((d || "").trim(), false)).filter(Boolean);
  const firstDate = list => dates(list).find(d => !d.includes("x")) || "";
  // JSON-LD dates of the page's own items (top level, @graph, mainEntity), never of the items they hold: a product's
  // reviews carry their own datePublished (Bazaarvoice on fisherpaykel.com: the newest review's day); a script that is
  // not valid JSON is searched as text
  const jsonLd = key => [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(s => {
    let data;
    try { data = JSON.parse(s.textContent); } catch (e) {
      return [s.textContent.match(new RegExp(`"${key}"\\s*:\\s*"([^"]+)"`))?.[1]];
    }
    return [data].flat().flatMap(item => [item, ...(item?.["@graph"] || []), item?.mainEntity].flat())
      .map(item => item?.[key]).filter(value => typeof value === "string");
  });
  const publishedTags = [
    meta('meta[property="article:published_time"]'),
    meta('meta[itemprop="datePublished"]'),
    meta('meta[name="date"]'),
    meta('meta[name="citation_online_date"]'),
    meta('meta[name="dc.date"]'),
    meta('meta[name="DC.date"]'),
    meta('meta[name="citation_publication_date"]'),
    ...jsonLd("datePublished")
  ];
  // English labels write the month first with slashes ("11/14/2021")
  const afterLabel = label => {
    const m = doc.body.innerText.match(new RegExp(`\\b${label.source}\\s*:?\\s*([^\\n]{6,40})`, "i"));
    return m ? dateFromText(m[2], /^(published|posted|updated|last updated)/i.test(m[1])) : "";
  };
  // An exact time in ms as ISO ("2026-11-09T03:59:13.378Z"): the service worker gives its Pacific date
  const instant = ms => isFinite(ms) ? new Date(ms).toISOString() : "";
  const wiki = await mediaWiki();
  const lemmy = await lemmyPost();
  const published = wiki?.date || lemmy?.date || forumDate() || itchDate() || firstDate(publishedTags)
    || shownDate() || dates(publishedTags)[0] || linkDate() || updatedDate() || await fileDate();

  // MediaWiki sites (LifeWiki, Arch Wiki, Minecraft Wiki…, known by their generator tag; Wikipedia is read from its link
  // alone): creation date = first revision, from the wiki's own API (its EditURI link, else the REST search link's
  // folder), dated in PT, with the wiki's server and article path ("/wiki/$1") in the same request: the link
  // is the article's whatever the page (history, info: "…&action=info", whose own title is "Information for …") or
  // the skin; the page name is the page's configuration ("wgPageName":"OTCA_metapixel"), the title the API's
  async function mediaWiki() {
    if (!/^MediaWiki/.test(doc.querySelector('meta[name="generator"]')?.content)) return null;
    const page = doc.documentElement.innerHTML.match(/"wgPageName":("(?:[^"\\]|\\.)*")/)?.[1];
    const entry = (doc.querySelector('link[rel="EditURI"]') || doc.querySelector('link[rel="search"][href*="/rest.php"]'))?.href;
    if (!page || !entry) return null;
    try {
      const api = new URL(entry.replace(/[^/]*(rest\.php.*)?$/, "api.php"));
      api.search = new URLSearchParams({ action: "query", format: "json", redirects: 1, prop: "revisions", rvdir: "newer",
        rvlimit: 1, rvprop: "timestamp", meta: "siteinfo", siprop: "general", titles: JSON.parse(page) });
      const { pages, general } = (await (await fetch(api)).json()).query;
      const { title, revisions } = Object.values(pages)[0];
      const path = encodeURIComponent(title.replace(/ /g, "_")).replace(/%2F/g, "/").replace(/%3A/g, ":");
      return { date: revisions?.[0]?.timestamp || "", title,
        link: new URL(general.articlepath.replace("$1", path), new URL(general.server, pageUrl)).href };
    } catch (e) { return null; }
  }

  // Lemmy posts (/post/<id> on any server, known by its <meta name="Description" content="Lemmy">) carry no date: the
  // post's "published" (UTC) from the server's public API, dated in PT; a comment's link
  // (/comment/<id>) gives its post's date and link, like a forum reply
  async function lemmyPost() {
    const [, kind, id] = new URL(pageUrl).pathname.match(/^\/(post|comment)\/(\d+)/) || [];
    if (!id || doc.querySelector('meta[name="Description"]')?.content !== "Lemmy") return null;
    try {
      const data = await (await fetch(`/api/v3/${kind}?id=${id}`)).json();
      const post = (data.post_view || data.comment_view).post;
      return { date: instant(Date.parse(post.published)), link: `${new URL(pageUrl).origin}/post/${post.id}` };
    } catch (e) { return null; }
  }

  // Forum engines without date metadata: the first post's date as written. MyBB: .post_date ("2023-06-30, 01:35 PM";
  // a relative "Yesterday" carries the date in its title); SMF 2.1: .postinfo a.smalltext ("March 08, 2026, 08:49:59 AM",
  // its <time> being the current time in the header); SMF 1.1 and 2.0: the first .smalltext "« on: May 05, 2013, …»";
  // bitcointalk.org (SMF 1.1, own theme): the first post header's .smalltext ("March 11, 2011, 09:25:51 PM", then
  // "Last edit: …" when edited); vBulletin 3: the post table's first .thead ("30-10-2026, 13:27"), 4: .postdate .date; FluxBB: .blockpost h2 a
  // ("2010-06-27 16:20:13"); Discuz!: [id^=authorposton] ("发表于 2012-5-9 18:03", a relative "3 天前" carries the date in
  // its span's title); ProBoards: abbr.o-timestamp data-timestamp (ms). "Today" and "Yesterday" (SMF, vBulletin, FluxBB)
  // are today and yesterday, dated in PT. Others need nothing: phpBB 3, XenForo, Invision, Vanilla (first <time datetime>), Discourse,
  // NodeBB, Flarum (article:published_time), Stack Exchange (time[itemprop=dateCreated])
  function forumDate() {
    const proBoards = doc.querySelector(".post abbr.o-timestamp[data-timestamp]")?.dataset.timestamp;
    if (proBoards) return instant(Number(proBoards));
    const myBB = doc.querySelector("#posts .post_date")?.firstChild;
    const discuz = doc.querySelector('#postlist [id^="authorposton"]');
    const other = doc.querySelector("#forumposts .postinfo a.smalltext")
      || [...doc.querySelectorAll(".smalltext")].find(e => e.textContent.trim().startsWith("«"))
      || doc.querySelector(".td_headerandpost .smalltext")
      || doc.querySelector('#posts table[id^="post"] td.thead, #posts .postdate .date, .blockpost h2 a');
    const text = (myBB ? (myBB.nodeType === Node.ELEMENT_NODE ? myBB.title : myBB.textContent)
      : discuz ? discuz.querySelector("span[title]")?.title || discuz.textContent.replace(/^\D+/, "")
      : other?.textContent || "").trim().replace(/^«[^:]*:\s*/, "");
    const relative = text.match(/^(?:(today|aujourd'hui|heute|hoy|oggi)|(yesterday|hier|gestern|ayer|ieri))\b/i);
    if (relative) return instant(Date.now() - (relative[2] ? 864e5 : 0));
    return dateFromText(text, !!myBB);
  }

  // Without metadata, a date shown on the page: <time datetime>, else the text after "Publié le",
  // "Published on", "Posted by <author> on" (WordPress themes), "Veröffentlicht am"… ("Publié le 14.11.2021", "14 novembre 2021", "November 14, 2021"),
  // else the text of the article's date element without label (ameli.fr: <p class="date">12 août 2025</p>), else the
  // first text that is only a complete date (research.google: <p>October 27, 2026</p>, before the related posts')
  function shownDate() {
    const time = dateFromText(doc.querySelector("time[datetime]")?.getAttribute("datetime") || "", false);
    if (time && !time.includes("x")) return time;
    const element = doc.querySelector("article .date") || doc.querySelector(".date");
    return afterLabel(/(publi[ée]e? le|mis en ligne le|published(?: on)?|posted(?: by [^\n]{1,40}? on| on)?|ver[öo]ffentlicht(?: am)?|pubblicato(?: il)?|publicado(?: el)?)/)
      || (element ? dateFromText(element.textContent.trim(), false) : "")
      || bareDate();
  }

  function bareDate() {
    const texts = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = texts.nextNode());) {
      const text = node.nodeValue.trim();
      if (text.length < 8 || text.length > 30 || !/\d$/.test(text)) continue;
      const date = dateFromText(text, false);
      if (date && !date.includes("x")) return date;
    }
    return "";
  }

  // Else the last update: modification metadata, else the text after "Updated", "Mis à jour le"… (emergentmind.com:
  // "Updated 11 January 2026"), else a Google Sites page's last publication (data-last-updated-at-time, ms, shown in
  // its "Page updated" info), else a published Claude artifact's current version (claude.ai/artifact/<id>: its frame's
  // data-ver "1794673376-11c0" starts with the version's Unix time; no creation date in the page), dated in PT
  function updatedDate() {
    const updatedAt = Number(doc.querySelector("[data-last-updated-at-time]")?.dataset.lastUpdatedAtTime)
      || 1000 * Number(doc.querySelector("#frame-slot iframe[data-ver]")?.dataset.ver.match(/^\d{10}(?=-)/)?.[0]);
    return firstDate([meta('meta[property="article:modified_time"]'), meta('meta[property="og:updated_time"]'),
      meta('meta[itemprop="dateModified"]'), ...jsonLd("dateModified")])
      || afterLabel(/(last (?:updated|modified)(?: on)?|updated(?: on)?|mise? à jour(?: le)?|aktualisiert(?: am)?|aggiornato(?: il)?|actualizado(?: el)?)/)
      || (updatedAt ? instant(updatedAt) : "");
  }

  // itch.io game: a row of its "More information" table, an exact time ("16 December 2026 @ 23:45 UTC") in the title of
  // "95 days ago"; itch.io doesn't show them on every game to signed-out readers. "Published", else "Updated"
  function itchDate() {
    const rows = [...doc.querySelectorAll(".game_info_panel_widget tr")];
    const time = label => rows.find(r => r.cells[0]?.textContent.trim() === label)?.querySelector("abbr[title]")?.title;
    return instant(Date.parse((time("Published") || time("Updated") || "").replace("@ ", "")));
  }

  // A past day written in the link's path: "/2025/11/30/post", "/game-20261217-1645730e/" (a future one is an event's)
  function linkDate() {
    const [date, sign] = new URL(pageUrl).pathname
      .match(/(?<!\d)20\d\d([/-]?)(0[1-9]|1[0-2])\1(0[1-9]|[12]\d|3[01])(?!\d)/) || [];
    if (!date) return "";
    const day = sign ? date.replaceAll(sign, "-") : date.replace(/(\d{4})(\d\d)/, "$1-$2-");
    return Date.parse(day) <= Date.now() ? day : "";
  }

  // Else when the page's file was last put online (Last-Modified): on GitHub Pages (Server: GitHub.com, own domains too)
  // the deployment, to the day; elsewhere only its month, "2021-12-xx" (oskarstalberg.com/Townscaper/), as some sites
  // rebuild their pages regularly, and nothing when it is less than a day before the server read the page (Date - Age):
  // pages made on request, and Vercel, whose Last-Modified is the time its cache read the page
  async function fileDate() {
    try {
      const { ok, headers } = await fetch(pageUrl, { method: "HEAD" });
      if (!ok) return "";
      const modified = Date.parse(headers.get("Last-Modified"));
      if (headers.get("Server") === "GitHub.com") return instant(modified);
      const read = Date.parse(headers.get("Date")) - 1000 * Number(headers.get("Age"));
      return read - modified > 864e5
        ? new Date(modified).toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }).slice(0, 7) + "-xx" : "";
    } catch (e) { return ""; }
  }

  // "2021-11-14", "14.11.2021" (day first, or month first after an English label with slashes), "14 novembre 2021",
  // "November 14, 2021", "2024 Oct 3"; partial dates with "xx": "2026/07", "2024 Oct", "May 2015", "2011"
  function dateFromText(text, english) {
    const pad = n => String(n).padStart(2, "0");
    const months = { jan: 1, ene: 1, gen: 1, fev: 2, feb: 2, mar: 3, apr: 4, avr: 4, abr: 4, mai: 5, may: 5, mag: 5,
      jun: 6, giu: 6, jul: 7, lug: 7, aou: 8, aug: 8, ago: 8, sep: 9, set: 9, oct: 10, okt: 10, ott: 10, nov: 11,
      dec: 12, dez: 12, dic: 12 };
    const month = word => {
      const w = word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      return w.startsWith("juil") ? 7 : w.startsWith("juin") ? 6 : months[w.slice(0, 3)];
    };
    // An exact time with its time zone stays whole ("2025-02-18T04:32:27+00:00"): the service worker dates it in PT
    if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})$/i.test(text)) return text;
    let d = text.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);              // 2021-11-14, 2021/11/14
    if (d) return `${d[1]}-${pad(d[2])}-${pad(d[3])}`;
    d = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);   // 14.11.2021, 14/11/2021 (11/14/2021, 11-14-2021 in English)
    if (d) {
      const [day, mon] = (english && /^\d+[/-]/.test(text) && d[1] <= 12) || d[2] > 12 ? [d[2], d[1]] : [d[1], d[2]];
      return `${d[3]}-${pad(mon)}-${pad(day)}`;
    }
    d = text.match(/^(\d{1,2})\.?\s+(?:de\s+)?([^\s\d.,]{3,})\.?\s+(?:de\s+)?(\d{4})/);   // 14 novembre 2021, 14. November 2021
    if (d && month(d[2])) return `${d[3]}-${pad(month(d[2]))}-${pad(d[1])}`;
    d = text.match(/^([^\s\d.,]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/);                // November 14, 2021
    if (d && month(d[1])) return `${d[3]}-${pad(month(d[1]))}-${pad(d[2])}`;
    d = text.match(/^(\d{4})\s+([^\s\d.,]{3,})\.?(?:\s+(\d{1,2}))?\b/);                 // 2024 Oct 3, 2024 Oct
    if (d && month(d[2])) return `${d[1]}-${pad(month(d[2]))}-${d[3] ? pad(d[3]) : "xx"}`;
    d = text.match(/^([^\s\d.,]{3,})\.?\s+(\d{4})$/);                                     // May 2015
    if (d && month(d[1])) return `${d[2]}-${pad(month(d[1]))}-xx`;
    d = text.match(/^(\d{4})(?:[./-](\d{1,2}))?$/);                                         // 2026/07, 2011
    if (d) return `${d[1]}-${d[2] ? pad(d[2]) : "xx"}-xx`;
    return "";
  }

  // Canonical link if it's on the same site, otherwise the current URL without tracking parameters
  const canonical = doc.querySelector('link[rel="canonical"]')?.href;
  let link;
  if (canonical && new URL(canonical).hostname === new URL(pageUrl).hostname) {
    link = canonical;
  } else {
    const u = new URL(pageUrl);
    u.hash = "";
    // Tracking parameters: families by prefix (utm_source…, Matomo, Piwik, HubSpot ads), else exact names
    // (ad click IDs, Google result links, social networks, newsletters); the rest of the query stays
    const tracking = /^((utm|mtm|matomo|pk|piwik|hsa)_.*|fbclid|gclid|gclsrc|gbraid|wbraid|gad_source|srsltid|msclkid|igshid|igsh|ttclid|twclid|li_fat_id|yclid|mc_cid|mc_eid|_hsenc|_hsmi|mkt_tok|_ga|_ke|ef_id|s_kwcid|epik|hl)$/;
    for (const k of [...u.searchParams.keys()]) {
      if (tracking.test(k)) u.searchParams.delete(k);
    }
    link = u.href;
  }
  link = wiki?.link || lemmy?.link || link;
  // Title without the site name (" | Scientific Reports", " - Le Parisien")
  const site = meta('meta[property="og:site_name"]')?.trim();
  // A Claude artifact's og:title is "Claude Artifact" on every one: its page title is the artifact's
  let title = doc.querySelector("#frame-slot") ? doc.title : meta('meta[name="citation_title"]')
    || meta('meta[name="dc.title"]') || meta('meta[name="DC.title"]') || meta('meta[property="og:title"]') || doc.title;
  title = (title || "").trim();
  if (site) title = title.replace(new RegExp(`\\s+[-|–—:]\\s+${site.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
  // Without og:site_name, " | <site>" at the end is still the site ("… | auto-illustré - le magazine automobile suisse")
  title = title.replace(/\s+\|\s+[^|]*$/, "");
  if (wiki) title = wiki.title;
  return { published, link, title };
}

// Code forges: repositories (creation), issues and pull or merge requests (opening, with their title), commits
// (commit date, with their subject), from the public REST APIs (CORS allowed; GitHub: 60 requests an hour without
// sign-in), dated in PT. null on other pages (users: githubAccountLine; /features/…: the API has no such
// repository) and when the API fails, then the generic reader.
// GitHub: /<owner>/<repo>, /issues/<n>, /pull/<n> (own endpoint: repos with issues disabled answer 410 to /issues),
// /commit/<sha>. GitLab: /<group>/…/<project>, /-/issues/<n>, /-/merge_requests/<n>, /-/commit/<sha>.
const FORGES = [
  { pattern: /^https:\/\/github\.com\/([^/?#]+\/[^/?#]+)(?:\/(issues|pull|commit)\/([0-9a-f]+))?(?:[/?#]|$)/,
    root: /^https:\/\/github\.com\/[^/]+\/[^/?#]+\/?([?#]|$)/,
    api: (path, kind, ref) => `https://api.github.com/repos/${path}${kind ? `/${{ issues: "issues", pull: "pulls", commit: "commits" }[kind]}/${ref}` : ""}`,
    link: (path, kind, ref) => `https://github.com/${path}${kind ? `/${kind}/${ref}` : ""}`,
    tag: path => ` GitHub[${cleanText(path)}]`, // (repositories: the user's tag, like YouTube's YT[id])
    commit: data => ({ sha: data.sha, date: data.commit.committer.date, title: data.commit.message.split("\n")[0] }),
    // Date of the oldest commit (of a file when given): the last page of the history listed one commit per page (Link
    // header)
    firstCommit: async (path, file) => {
      const api = `https://api.github.com/repos/${path}/commits?per_page=1${file ? `&path=${file}` : ""}`;
      let res = await fetch(api);
      const last = res.headers.get("Link")?.match(/[?&]page=(\d+)>; rel="last"/)?.[1];
      if (last) res = await fetch(`${api}&page=${last}`);
      return res.ok ? (await res.json())[0]?.commit.committer.date : undefined;
    } },
  { pattern: /^https:\/\/gitlab\.com\/([^?#]+?)(?:\/-\/(issues|merge_requests|commit)\/([0-9a-f]+)(?:\/[^?#]*)?|\/-\/[^?#]*|\/)?([?#]|$)/,
    root: /^https:\/\/gitlab\.com\/(?:(?!\/-\/)[^?#])+([?#]|$)/,
    api: (path, kind, ref) => `https://gitlab.com/api/v4/projects/${encodeURIComponent(path)}${kind ? `/${kind === "commit" ? "repository/commits" : kind}/${ref}` : ""}`,
    link: (path, kind, ref) => `https://gitlab.com/${path}${kind ? `/-/${kind}/${ref}` : ""}`,
    commit: data => ({ sha: data.id, date: data.committed_date, title: data.title }) }
    // No firstCommit on GitLab yet: its API gives no page count nor last page, so the oldest commit needs a search of
    // the last page, ~12 requests one after the other (~4 s for bitcoin-wallet/bitcoin-wallet, created 2018-06-18 on
    // GitLab, first commit 2011-03-08; ~15 s for gitlab-org/gitlab-foss), too long for now (the user's choice,
    // 2026-11-19); in parallel GitLab answers 429 and the search goes wrong. Possible later: that search, stopped after
    // 5 s or on any error (then created_at)
];

async function forgeLine(url) {
  for (const forge of FORGES) {
    const m = url.match(forge.pattern);
    if (!m || (!m[2] && !forge.root.test(url))) continue;
    const [, path, kind, ref] = m;
    try {
      const res = await fetch(forge.api(path, kind, ref));
      if (!res.ok) return null;
      const data = await res.json();
      // Repositories: creation date, or the first commit when older (history pushed into a new repository; commit dates
      // are written by their author, so only an older one is taken, the user's choice)
      if (!kind) {
        const first = Date.parse(await forge.firstCommit?.(path).catch(() => undefined));
        return `${pacificDate(Math.min(Date.parse(data.created_at), first || Infinity))} ${forge.link(path)}${forge.tag?.(path) || ""}`;
      }
      if (kind === "commit") {
        const commit = forge.commit(data);
        const link = forge.link(path, kind, commit.sha);
        return `${pacificDate(Date.parse(commit.date))} ${titleIfNotInLink(commit.title, link)}${link}`;
      }
      const link = forge.link(path, kind, ref);
      return `${pacificDate(Date.parse(data.created_at))} ${titleIfNotInLink(data.title, link)}${link}`;
    } catch (e) {
      return null;
    }
  }
  return null;
}

// GitHub users and organizations (github.com/<login>, with its ?tab=): date the account was created, from the public
// API (CORS allowed), dated in PT. GitHub's own pages (/features, /explore…) are reserved logins: 404, null
async function githubAccountLine(url) {
  const m = url.match(/^https:\/\/github\.com\/([\w-]+)\/?(?:[?#]|$)/);
  if (!m) return null;
  try {
    const res = await fetch(`https://api.github.com/users/${m[1]}`);
    if (!res.ok) return null;
    const account = await res.json();
    return `${pacificDate(Date.parse(account.created_at))} https://github.com/${account.login}`;
  } catch (e) { return null; }
}

// Firefox add-ons (addons.mozilla.org/<lang>/firefox/addon/<slug>/): date created, from the public API (CORS
// allowed); "Firefox theme" for themes; dated in PT
async function firefoxAddonLine(url) {
  const m = url.match(/^https:\/\/addons\.mozilla\.org\/(?:[a-z]{2}(?:-[A-Z]{2})?\/)?(?:firefox|android)\/addon\/([^/?#]+)/);
  if (!m) return null;
  let addon = {};
  try { addon = await (await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${m[1]}/`)).json(); } catch (e) {}
  return `Firefox ${addon.type === "statictheme" ? "theme" : "ext"} ${formatDate(addon.created) || "?"} https://addons.mozilla.org/firefox/addon/${addon.slug || m[1]}/`;
}


// Wikipedia articles: creation date = timestamp of the first revision (API, CORS with origin=*), dated in PT;
// redirects followed
async function wikipediaLine(url) {
  const m = url.match(/^https:\/\/([a-z-]+)(?:\.m)?\.wikipedia\.org\/wiki\/([^?#]+)/);
  if (!m) return null;
  let date = "";
  try {
    const api = `https://${m[1]}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1`
      + `&prop=revisions&rvdir=newer&rvlimit=1&rvprop=timestamp&titles=${encodeURIComponent(decodeURIComponent(m[2]))}`;
    date = formatDate(Object.values((await (await fetch(api)).json()).query.pages)[0].revisions?.[0]?.timestamp);
  } catch (e) {}
  return `${date || "?"} https://${m[1]}.wikipedia.org/wiki/${m[2]}`;
}

// npm packages: date of the first release, "time.created" of the registry document (CORS allowed; it lists every
// version: 16 MB for typescript, ~0.3 s), dated in PT
async function npmLine(url) {
  const m = url.match(/^https:\/\/www\.npmjs\.com\/package\/((?:@[^/?#]+\/)?[^/?#]+)/);
  if (!m) return null;
  const name = decodeURIComponent(m[1]);
  let date = "";
  try { date = formatDate((await (await fetch(`https://registry.npmjs.org/${name.replace("/", "%2F")}`)).json()).time.created); } catch (e) {}
  return `${date || "?"} https://www.npmjs.com/package/${name}`;
}

// arXiv papers (arxiv.org abstract page, PDF or HTML version; ar5iv HTML version): date of the first version
// ("Submitted" v1, dated in PT, the abstract page's citation_date) and title from the paper's DOI record at DataCite
// (CORS allowed; arxiv.org sends no CORS header and ar5iv pages have no date), else the month of the ID ("1804" ->
// 2018-04-xx). An HTML version gives the PDF link; the abstract page and the PDF keep theirs.
async function arxivLine(url) {
  const m = url.match(/^https:\/\/(?:(?:www\.|export\.)?arxiv\.org|ar5iv(?:\.labs)?\.arxiv\.org)\/(abs|pdf|html)\/((?:[a-z-]+(?:\.[A-Z]{2})?\/)?(\d{2})(\d{2})[\d.]+?)(v\d+)?(?:\.pdf)?\/?(?:[?#]|$)/);
  if (!m) return null;
  const [, kind, id, yy, mm, version = ""] = m;
  let date = `${yy < 91 ? 20 : 19}${yy}-${mm}-xx`, title = "";
  try {
    const record = (await (await fetch(`https://api.datacite.org/dois/10.48550/arxiv.${id}`)).json()).data.attributes;
    date = formatDate(record.dates.find(d => d.dateType === "Submitted" && d.dateInformation === "v1")?.date) || date;
    title = unicodeMath(record.titles[0]?.title || "");
  } catch (e) {}
  const link = `https://arxiv.org/${kind === "html" ? "pdf" : kind}/${id}${version}`;
  return `${date} ${titleIfNotInLink(title, link)}${link}`;
}

// TeX math of a title in Unicode, as the paper prints it: "$a^3b^2$" -> "a³b²", "$\\alpha_{12}$" -> "α₁₂",
// "$\\mathbb{R}^n$" -> "ℝⁿ"; a character without a Unicode superscript or subscript keeps its "^" or "_", other
// commands their name
function unicodeMath(text) {
  const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻",
    "=": "⁼", "(": "⁽", ")": "⁾", a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ", j: "ʲ",
    k: "ᵏ", l: "ˡ", m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", r: "ʳ", s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ",
    z: "ᶻ", "*": "*", "′": "′" };
  const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋",
    "=": "₌", "(": "₍", ")": "₎", a: "ₐ", e: "ₑ", h: "ₕ", i: "ᵢ", j: "ⱼ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", o: "ₒ",
    p: "ₚ", r: "ᵣ", s: "ₛ", t: "ₜ", u: "ᵤ", v: "ᵥ", x: "ₓ" };
  const SYMBOLS = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η",
    theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ",
    tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ",
    Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω", infty: "∞", times: "×", cdot: "·",
    pm: "±", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", ne: "≠", approx: "≈", sim: "∼", to: "→",
    rightarrow: "→", leftarrow: "←", in: "∈", subset: "⊂", cup: "∪", cap: "∩", partial: "∂", nabla: "∇",
    ell: "ℓ", sqrt: "√", sum: "∑", prod: "∏", int: "∫", circ: "∘", otimes: "⊗", oplus: "⊕", prime: "′" };
  const BB = { C: "ℂ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" };
  const script = (chars, table, mark) => [...chars].every(ch => table[ch]) ? [...chars].map(ch => table[ch]).join("")
    : `${mark}${chars.length > 1 ? `(${chars})` : chars}`;
  return text.replace(/\$([^$]+)\$/g, (_, math) => math
    .replace(/\\mathbb\{([A-Z])\}/g, (all, l) => BB[l] || l)
    .replace(/\\(?:mathrm|mathbf|mathit|mathcal|text|operatorname)\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (all, name) => SYMBOLS[name] ?? name)              // (\log -> log)
    .replace(/([\^_])(?:\{([^{}]*)\}|(.))/g, (all, mark, group, one) => script(group ?? one, mark === "^" ? SUP : SUB, mark))
    .replace(/[{}]/g, "").replace(/\s+/g, " ").trim());
}

// Release date of an Android app or a Chrome extension on Chrome-Stats, fetched by the service worker (host
// permission: the site sends no CORS header). Same JSON-LD as on its pages, read with a regex (no DOMParser here).
async function chromeStatsDate(id) {
  const link = `https://chrome-stats.com/d/${id}`;
  try {
    const html = await (await fetch(link)).text();
    for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)) {
      try {
        const app = [JSON.parse(m[1])].flat().find(o => o["@type"] === "SoftwareApplication" && o.url === link);
        if (app) return formatDate(String(app.datePublished || ""));
      } catch (e) {}
    }
  } catch (e) {}
  return "";
}

// Runs in the page (must be self-contained)
async function readChromeStatsInfo() {
  const link = `https://chrome-stats.com${location.pathname.replace(/\/$/, "")}`;
  // JSON-LD SoftwareApplication {"url": "https://chrome-stats.com/d/<id>", "datePublished": "2026-10-24"}, matched on
  // its url since the head can stay from the first page after in-page navigation (then the page is fetched again)
  const appOf = doc => {
    for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const app = [JSON.parse(s.textContent)].flat().find(o => o["@type"] === "SoftwareApplication" && o.url === link);
        if (app) return app;
      } catch (e) {}
    }
    return null;
  };
  let app = appOf(document);
  if (!app) {
    try { app = appOf(new DOMParser().parseFromString(await (await fetch(link)).text(), "text/html")); } catch (e) {}
  }
  if (!app) return null;
  return { date: String(app.datePublished || "").match(/^\d{4}-\d{2}-\d{2}/)?.[0] || "", link };
}

// Runs in the page (must be self-contained)
async function readAppStoreInfo(link = location.href) {
  const m = new URL(link).pathname.match(/^\/(?:([a-z]{2})\/)?app\/(?:[^/]+\/)?id(\d+)/);
  if (!m) return null;
  const [path, country = "us", id] = m;
  // A Wayback capture is read in its raw form ("/web/<timestamp>id_/<link>"): the replayed page's script removes its data
  const archived = link !== location.href;
  let doc = document;
  if (archived) {
    try {
      const raw = location.href.replace(/^(https:\/\/web\.archive\.org\/web\/\d+)[a-z_]*\//, "$1id_/");
      doc = new DOMParser().parseFromString(await (await fetch(raw)).text(), "text/html");
    } catch (e) {}
  }
  // The page's data: data[0].data is the app's page, its lockup matched on the app's ID since it stays from the first
  // page after in-page navigation (then the app page is fetched again)
  const pageOf = doc => {
    try {
      const page = JSON.parse(doc.getElementById("serialized-server-data").textContent).data[0].data;
      return page.lockup.adamId === id ? page : null;
    } catch (e) { return null; }
  };
  let page = pageOf(doc);
  if (!page && !archived) {
    try { page = pageOf(new DOMParser().parseFromString(await (await fetch(path)).text(), "text/html")); } catch (e) {}
  }
  const lockup = page?.lockup;
  // Pages before the 2025 redesign (Wayback captures) cache the media API instead: the app's attributes, with its
  // deviceFamilies ("iphone", "ipad", "ipod", "mac", "tvos", "watch", "realityDevice") and release dates
  let legacy = null;
  if (!lockup) {
    try {
      const cache = JSON.parse(doc.getElementById("shoebox-media-api-cache-apps").textContent);
      legacy = Object.values(cache).flatMap(json => JSON.parse(json).d || []).find(app => app.id === id)?.attributes;
    } catch (e) {}
  }
  // Platforms of the app ("phone", "pad", "mac", "tv", "watch", "vision"); an iPhone/iPad app that also runs on
  // Apple silicon Macs or on Apple Vision Pro gets that platform in parentheses, "(macOS)", as it isn't native there
  const config = lockup?.buttonAction?.purchaseConfiguration || {};
  const FAMILIES = { iphone: "phone", ipad: "pad", mac: "mac", tvos: "tv", watch: "watch", realityDevice: "vision" };
  const native = new Set(lockup ? config.appPlatforms || [] : (legacy?.deviceFamilies || []).map(f => FAMILIES[f]));
  if (Object.values(legacy?.platformAttributes || {}).some(p => p.isAppleWatchSupported)) native.add("watch");
  const compatible = new Set([(lockup || legacy)?.isIOSBinaryMacOSCompatible && "mac",
    config.supportsVisionOSCompatibleIOSBinary && "vision"]);
  const NAMES = { mac: "macOS", phone: "iOS", pad: "iPadOS", tv: "tvOS", watch: "watchOS", vision: "visionOS" };
  const platforms = Object.keys(NAMES).filter(p => native.has(p) || compatible.has(p))
    .map(p => native.has(p) ? NAMES[p] : `(${NAMES[p]})`);
  // The page shows no release date: the public lookup API has it ("2026-10-26T07:00:00Z", midnight in California)
  // and allows requests from apps.apple.com; else (an app removed from the Store, or a capture: another origin) the
  // oldest entry of the page's version history ("1.0", "Thu Oct 08 2020 … GMT+0000"), or the old layout's cache
  let date = "";
  try {
    const iso = (await (await fetch(`https://itunes.apple.com/lookup?id=${id}&country=${country}`)).json()).results[0]?.releaseDate || "";
    date = iso;
  } catch (e) {}
  const versions = page?.shelfMapping?.mostRecentVersion?.seeAllAction?.pageData?.shelves?.[0]?.items || [];
  const first = Math.min(...versions.map(v => Date.parse(v.secondarySubtitle)).filter(Boolean));
  date ||= (isFinite(first) ? new Date(first).toISOString() : "")
    || Object.values(legacy?.platformAttributes || {}).map(p => p.releaseDate).filter(Boolean).sort()[0] || "";
  return { platforms, date, link: `https://apps.apple.com${path}` };
}


// Runs in the page (must be self-contained)
function readRedditInfo() {
  const id = location.pathname.match(/\/comments\/([a-z0-9]+)/i)?.[1];
  const sub = location.pathname.match(/^\/r\/([A-Za-z0-9_]+)/)?.[1];
  let created, link;
  if (id) {
    // New Reddit: <shreddit-post id="t3_ID" created-timestamp="2024-05-10T12:34:56.789000+0000" permalink="/r/…/comments/ID/slug/">
    // Old Reddit: <div class="thing" data-fullname="t3_ID" data-timestamp="1715344496789" data-permalink="…">
    // Matched on the post ID so a post left over from in-page navigation is never used.
    const post = document.querySelector(`shreddit-post[id="t3_${id}"]`);
    const thing = document.querySelector(`.thing[data-fullname="t3_${id}"]`);
    created = post?.getAttribute("created-timestamp")
      || (thing?.dataset.timestamp && Number(thing.dataset.timestamp));
    if (!created) {
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        const m = s.textContent.match(/"datePublished"\s*:\s*"([^"]+)"/);
        if (m) { created = m[1]; break; }
      }
    }
    // Post link without the comment part, query or fragment
    const permalink = post?.getAttribute("permalink") || thing?.dataset.permalink
      || location.pathname.match(/^(\/r\/[^/]+)?\/comments\/[a-z0-9]+(\/[^/]+)?/i)[0];
    const path = permalink.match(/^(\/r\/[^/]+)?\/comments\/[a-z0-9]+(\/[^/]+)?/i)?.[0] || permalink;
    link = `https://www.reddit.com${path.replace(/\/?$/, "/")}`;
  } else if (sub) {
    // Subreddit creation ("Created Jan 25, 2008"). New Reddit: <faceplate-timeago ts="2008-01-25T03:43:06.921000+0000">
    // in the header's community details, matched on the name (in-page navigation); old Reddit: the sidebar's
    // "a community for <time datetime="2008-01-25T03:43:06+00:00">17 years</time>"
    created = document.querySelector(`shreddit-subreddit-header[name="${sub}" i] [slot="community-details"] faceplate-timeago[ts]`)?.getAttribute("ts")
      || document.querySelector(".side .titlebox .age time[datetime]")?.getAttribute("datetime");
    link = `https://www.reddit.com/r/${sub}/`;
  } else return null;

  // An exact time (ISO or ms), dated in PT by the service worker
  const d = new Date(typeof created === "string"
    ? created.replace(/\.(\d{3})\d*/, ".$1").replace(/([+-]\d{2})(\d{2})$/, "$1:$2")
    : created);
  const date = created && !isNaN(d) ? d.toISOString() : "";

  return { date, link };
}

// Runs in the page (must be self-contained)
// NIDCD health page: publication month, the last line of the paragraph before the PDF note ("May 2015",
// "NIH Pub. No. 23-DC-4235\nFebruary 2023"; its <time> is the "Last Updated Date"), else that update; always the
// title (the user's format), without " | NIDCD"
function readNidcdInfo() {
  const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october",
    "november", "december"];
  const m = document.querySelector("#pdf")?.previousElementSibling?.innerText.trim().match(/([A-Za-z]+) (\d{4})$/);
  const month = m && MONTHS.indexOf(m[1].toLowerCase()) + 1;
  const date = month ? `${m[2]}-${String(month).padStart(2, "0")}-xx`
    : document.querySelector("time[datetime]")?.getAttribute("datetime") || "";
  return { date, title: document.title.replace(/\s+\|\s+NIDCD$/, ""), link: location.origin + location.pathname };
}

// Runs in the page (must be self-contained)
// ResearchGate figure: the month of the publication it comes from ("Jun 2024"), in the card whose headline links to
// that publication (its number ends the figure's link), not in the "Similar publications" cards that follow, which
// have the same layout; "" when that card has no month
function readResearchGateFigure(id) {
  const headline = document.querySelector(`[itemprop="headline"] a[href*="publication/${id}"]`);
  const card = headline?.closest('[class*="publication-item__stack-item"]')?.parentElement;
  const date = card?.querySelector('[class*="publication-item__meta-data-item"]')?.textContent || "";
  return { date, title: document.querySelector('h1[itemprop="caption"]')?.textContent || "" };
}

// Runs in the page (must be self-contained)
function readSonyNewsInfo() {
  const pad = n => String(n).padStart(2, "0");
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  // "September 29, 1998", "Sept. 29, 1998" or "1998年9月29日"
  const parse = text => {
    let m = text.match(/\b([A-Z][a-z]{2,8})\.?\s+(\d{1,2}),\s*(\d{4})\b/);
    const month = m && months.indexOf(m[1].slice(0, 3).toLowerCase());
    if (m && month >= 0) return `${m[3]}-${pad(month + 1)}-${pad(m[2])}`;
    m = text.match(/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/);
    return m ? `${m[1]}-${pad(m[2])}-${pad(m[3])}` : "";
  };

  // Press releases have no date metadata: the date is the right-aligned line under the title
  // (<p class="mod_text right">September 29, 1998</p>); fall back to <time> and metadata
  let date = "";
  for (const el of document.querySelectorAll("p.mod_text.right")) {
    if ((date = parse(el.textContent))) break;
  }
  if (!date) date = document.querySelector("time[datetime]")?.getAttribute("datetime") || "";
  if (!date) date = document.querySelector('meta[property="article:published_time"]')?.content || "";

  // The release's own heading (h1.mod_title-h1; the page's first h1 is the section, "News Releases"), else og:title
  // or <title> without " - Sony Group Portal"
  const title = (document.querySelector("h1.mod_title-h1")?.textContent
    || document.querySelector('meta[property="og:title"]')?.content
    || document.title.replace(/\s+-\s+Sony[^-]*$/, "")).trim();
  return { date, title, link: location.origin + location.pathname.replace(/index\.html?$/, "") };
}

// Runs in the page (must be self-contained)
function readAmazonProductInfo() {
  const asin = location.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:[/?]|$)/)?.[1];
  if (!asin) return null;

  // "Date First Available" row of the product details (table row or bullet), in the site's language:
  // "January 17, 2023", "17 Jan. 2023", "17 janvier 2023", "17. Januar 2023", "17 enero 2023"…
  const label = /Date First Available|Date de mise en ligne|Im Angebot von|Fecha de disponibilidad|Disponibile su Amazon/i;
  const months = { jan: 1, ene: 1, gen: 1, feb: 2, fév: 2, fev: 2, mar: 3, mär: 3, apr: 4, avr: 4, abr: 4,
    may: 5, mai: 5, mag: 5, jun: 6, jui: 6, giu: 6, jul: 7, lug: 7, aug: 8, aoû: 8, aou: 8, ago: 8,
    sep: 9, set: 9, oct: 10, okt: 10, ott: 10, nov: 11, dec: 12, déc: 12, dez: 12, dic: 12 };
  const month = word => {
    const w = word.toLowerCase();
    if (w.startsWith("juil")) return 7;                  // French juin / juillet
    return months[w.slice(0, 3)];
  };
  const pad = n => String(n).padStart(2, "0");
  const parse = text => {
    let m = text.match(/([A-Za-zÀ-ÿ]{3,})\.?\s+(\d{1,2}),\s*(\d{4})/);      // January 17, 2023
    if (m && month(m[1])) return `${m[3]}-${pad(month(m[1]))}-${pad(m[2])}`;
    m = text.match(/(\d{1,2})\.?\s+(?:de\s+)?([A-Za-zÀ-ÿ]{3,})\.?\s+(?:de\s+)?(\d{4})/); // 17 Jan. 2023, 17. Januar 2023, 17 de enero de 2023
    if (m && month(m[2])) return `${m[3]}-${pad(month(m[2]))}-${pad(m[1])}`;
    return "";
  };
  let date = "";
  for (const row of document.querySelectorAll("#prodDetails tr, #productDetails_detailBullets_sections1 tr, #detailBullets_feature_div li, #productDetails_feature_div tr")) {
    const text = row.textContent.replace(/[\u200e\u200f]/g, "");
    if (label.test(text) && (date = parse(text.replace(label, "")))) break;
  }
  // Without it, the oldest review shown on the page ("Reviewed in the United States on February 9, 2026"):
  // the product was on sale by then at the latest
  if (!date) {
    const reviews = [...document.querySelectorAll('[data-hook="review-date"]')].map(el => parse(el.textContent)).filter(Boolean);
    date = reviews.sort()[0] || "";
  }

  // Link with the product name, always with the page's own ASIN (Amazon ignores the name): the canonical link's name;
  // when the canonical link is a variant's parent, the page's own name if it has one ("/-/en/Connected-16A-…/dp/<ASIN>"),
  // else the parent's ("/-/en/dp/B0D5D4LZDN" -> "/-/en/TONGOU-SY1-WIFI-Smart-Switch/dp/B0D5D4LZDN")
  const canonical = document.querySelector('link[rel="canonical"]')?.href.match(/^https:\/\/[^/]+(.*?)\/(?:dp|gp\/product)\/([A-Z0-9]{10})/);
  const own = location.pathname.match(new RegExp(`^(.*?)/(?:dp|gp/product)/${asin}`))?.[1] || "";
  const named = own.replace(/^\/-\/[\w-]+/, "") !== "";
  // amazon.com links on amzn.com, Amazon's short host, which keeps the path (the user's choice; the other sites have none)
  const origin = location.hostname === "www.amazon.com" ? "https://amzn.com" : location.origin;
  const link = `${origin}${canonical && (canonical[2] === asin || !named) ? canonical[1] : own}/dp/${asin}`;
  // Price of the buy box, from its hidden form fields (amount "39.99", currency "EUR"); some sites have several
  // offers, the first one is the one shown. Only in the site's own currency: a visitor's currency preference
  // (Amazon Currency Converter, EUR on amazon.co.uk from France) converts it, and the page then has no original price
  const currency = { "www.amazon.com": "USD", "www.amazon.ca": "CAD", "www.amazon.co.uk": "GBP" }[location.hostname] || "EUR";
  const field = name => document.querySelector(`input[name="items[0.base][${name}]"]`)?.value;
  const price = field("asin") === asin && field("customerVisiblePrice][currencyCode") === currency
    && Number(field("customerVisiblePrice][amount")) || 0;
  return { date, link: link.replace(/\/?$/, "/"), price, currency };
}

// Runs in the page (must be self-contained)
function readHackerNewsItemInfo() {
  const id = new URL(location.href).searchParams.get("id");
  if (!id) return null;
  // The item's age ("2 days ago") carries its UTC time: <span class="age" title="2026-10-10T00:37:07[ 1791592627]">
  const age = document.querySelector(".fatitem .age[title]") || document.querySelector(".age[title]");
  const [iso, unix] = (age?.getAttribute("title") || "").split(" ");
  const d = unix ? new Date(Number(unix) * 1000) : new Date(iso ? `${iso}Z` : NaN);
  // An exact time, dated in PT by the service worker
  const date = isNaN(d) ? "" : d.toISOString();
  // Story title (comments have none)
  const title = document.querySelector(".fatitem .titleline > a")?.textContent.trim() || "";
  return { date, title, link: `https://news.ycombinator.com/item?id=${id}` };
}

// Runs in the page (must be self-contained)
function readPubMedInfo() {
  const pmid = location.pathname.match(/^\/(\d+)\/?$/)?.[1];
  if (!pmid) return null;
  // No date metadata: the heading shows "Epub 2020 Dec 10." (online, first) and the issue date
  // "2020 Dec 31;383(27):2603-2615."; a date can lack the day or month ("2026 Jan", "2026")
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parse = text => {
    const m = (text || "").match(/(\d{4})(?:\s+([A-Z][a-z]{2}))?(?:\s+(\d{1,2}))?/);
    if (!m) return "";
    const month = months.indexOf(m[2]) + 1;
    return `${m[1]}-${month ? String(month).padStart(2, "0") : "xx"}-${month && m[3] ? m[3].padStart(2, "0") : "xx"}`;
  };
  // The article's heading comes first in the page, before the similar articles
  const epub = document.querySelector(".secondary-date")?.textContent.match(/Epub\s+([^.]+)/)?.[1];
  const date = parse(epub) || parse(document.querySelector(".article-citation .cit")?.textContent.split(";")[0]);
  const title = (document.querySelector('meta[name="citation_title"]')?.content
    || document.querySelector("h1.heading-title")?.textContent || "").trim().replace(/\.$/, "");
  return { date, title, link: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` };
}

// Runs in the page (must be self-contained)
function readSoundCloudTrackInfo() {
  const link = `https://soundcloud.com${location.pathname.match(/^\/[^/]+\/[^/]+/)[0]}`;
  // window.__sc_hydration (in a page script) holds {hydratable: "sound", data: {kind: "track",
  // permalink_url, display_date: "2012-08-28T01:07:49Z"}}; matched on the link, since the data
  // stays from the first page after in-page navigation
  let iso = "", isTrack = false;
  const script = [...document.scripts].map(s => s.textContent).find(t => t.includes("__sc_hydration"));
  try {
    const sound = JSON.parse(script.match(/__sc_hydration\s*=\s*(\[[^]*?\]);/)[1])
      .find(h => h.hydratable === "sound")?.data;
    if (sound?.permalink_url === link) { isTrack = sound.kind === "track"; iso = sound.display_date || sound.created_at || ""; }
  } catch (e) {}
  // Else the upload time in the track page's header (lists of tracks have no such header)
  if (!iso) {
    const time = document.querySelector(".fullHero__uploadTime time[datetime]");
    if (time) { isTrack = true; iso = time.getAttribute("datetime"); }
  }
  if (!isTrack) return null;
  const d = new Date(iso);
  // An exact time, dated in PT by the service worker
  const date = iso && !isNaN(d) ? d.toISOString() : "";
  return { date, link };
}

// Runs in the page (must be self-contained)
function readPouetProdInfo() {
  const id = new URL(location.href).searchParams.get("which");
  if (!id) return null;
  // JSON-LD MediaObject: {"name": "Wake Up! 16b", "author": "Desire", "uploadDate": "2026-05-17T02:36:13+02:00"}
  let ld = {};
  for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
    try { const d = JSON.parse(s.textContent); if (d.name) { ld = d; break; } } catch (e) {}
  }
  // Date the prod was added to Pouët (as in the JSON-LD, else "added on the 2026-05-17 02:36:13"),
  // else the release month ("release date : may 2026")
  let date = ld.uploadDate
    || document.body.innerText.match(/added on the (\d{4}-\d{2}-\d{2})/)?.[1] || "";
  if (!date) {
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const m = document.body.innerText.match(/release date\s*:\s*(?:([a-z]{3})[a-z]*\s+)?(\d{4})/i);
    const month = m?.[1] ? months.indexOf(m[1].toLowerCase()) + 1 : 0;
    if (m) date = `${m[2]}-${month ? String(month).padStart(2, "0") : "xx"}-xx`;
  }
  // "Wake Up! 16b by Desire" when there is no JSON-LD; several groups are joined by " & "
  const ogTitle = document.querySelector('meta[property="og:title"]')?.content || "";
  const name = ld.name || ogTitle.replace(/\s+by\s+.*$/, "");
  const author = ld.author || ogTitle.match(/\s+by\s+(.*)$/)?.[1] || "";
  return { date, name: name.trim(), groups: author.split(/\s+&\s+/).map(g => g.trim()).filter(Boolean),
    link: `https://www.pouet.net/prod.php?which=${id}` };
}

// Runs in the page (must be self-contained)
function readSunoSongInfo() {
  const id = location.pathname.match(/^\/song\/([0-9a-f-]{36})/)[1];
  const share = new URL(location.href).searchParams.get("sh");
  // The song data is in the page's scripts: take the "created_at" next to this song's ID
  // (so data left over from in-page navigation is never used)
  const text = [...document.scripts].map(s => s.textContent).join("\n").replace(/\\"/g, '"');
  let created = "";
  for (const m of text.matchAll(/"created_at":"([^"]+)"/g)) {
    if (text.slice(Math.max(0, m.index - 3000), m.index + 3000).includes(`"id":"${id}"`)) { created = m[1]; break; }
  }
  const d = new Date(created);
  // An exact time, dated in PT by the service worker
  const date = created && !isNaN(d) ? d.toISOString() : "";
  const meta = sel => document.querySelector(sel)?.content || "";
  // "The future speaks to us by toutankamo (@toutankamo). Listen and make your own on Suno."
  const handle = meta('meta[name="description"]').match(/\(@([^)]+)\)/)?.[1] || "";
  const title = meta('meta[property="og:title"]').trim();
  return { date, handle, title, link: share ? `https://suno.com/s/${share}` : `https://suno.com/song/${id}` };
}

// Runs in the page's MAIN world (must be self-contained)
async function readShadertoyInfo() {
  const id = location.pathname.match(/^\/view\/(\w+)/)[1];
  const utcDate = unix => new Date(Number(unix) * 1000).toISOString();
  // As shown under the shader: "Uploaded by <user> in 2026-10-24"
  let date = document.querySelector("#shaderAuthorDate")?.textContent.match(/\d{4}-\d{2}-\d{2}/)?.[0] || "";
  let title = document.querySelector("#shaderTitle")?.textContent.trim() || "";
  // Else the page's shader object, else the site's API (date = Unix time)
  const known = window.gShaderToy?.mInfo;
  if (known?.id === id) {
    date ||= known.date ? utcDate(known.date) : "";
    title ||= known.name || "";
  }
  if (!date || !title) {
    try {
      const res = await fetch("/shadertoy", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "s=" + encodeURIComponent(JSON.stringify({ shaders: [id] })) + "&nt=1&nl=1&np=1" });
      const info = (await res.json())?.[0]?.info;
      date ||= info?.date ? utcDate(info.date) : "";
      title ||= info?.name || "";
    } catch (e) {}
  }
  return { date, title, link: `https://www.shadertoy.com/view/${id}` };
}

// Runs in the page (must be self-contained)
// The page shows no date; its same-site record API has the creation time in ms
async function readICloudShortcutInfo() {
  const id = location.pathname.match(/^\/shortcuts\/([0-9a-f]{32})/)[1];
  let record = {};
  try { record = await (await fetch(`/shortcuts/api/records/${id}`)).json(); } catch (e) {}
  return { created: record.created?.timestamp, name: record.fields?.name?.value || "", link: `https://www.icloud.com/shortcuts/${id}` };
}

// Runs in the page (must be self-contained)
// PromptBase keeps the prompt in its Angular state (script#ng-state): Item.created, in ms, is when it was added to the
// store, the page's "Added 3 hours ago" (ItemDetails.created is its submission, weeks before: 2026-11-17 for
// 25d-cute-bomberman-game-builder, added 2026-12-09); the page is fetched when the state holds another prompt
// (in-page navigation)
async function readPromptBaseItem(slug) {
  const item = doc => {
    try { return JSON.parse(doc.getElementById("ng-state").textContent).Item; } catch (e) { return null; }
  };
  const here = item(document);
  if (here?.slug === slug) return here;
  try {
    const fetched = item(new DOMParser().parseFromString(await (await fetch(`/prompt/${slug}`)).text(), "text/html"));
    return fetched?.slug === slug ? fetched : null;
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// A group post's data in the page scripts: "post_id":"<id>","creation_time":<Unix seconds>, after its
// "owning_profile":{"__typename":"User","name":"Vincent Bounce"…}; a comment's: "legacy_fbid":"<comment>",
// "body":{…},"created_time":<Unix seconds>,"author":{"__typename":"User","name":"Noel Cdz"…}, before the next comment.
// The page is fetched when the loaded one doesn't hold it (in-page navigation)
async function readFacebookGroupPost(id, comment) {
  const name = /"__typename":"\w+","name":("(?:[^"\\]|\\.)*")/.source;
  const read = html => {
    if (comment) {
      for (const m of html.matchAll(new RegExp(`"legacy_fbid":"${comment}"`, "g"))) {
        const data = html.slice(m.index, m.index + 20000).split('"legacy_fbid"')[1]
          .match(new RegExp(`"created_time":(\\d+),"author":\\{${name}`));
        if (data) return { time: +data[1], author: JSON.parse(data[2]) };
      }
      return null;
    }
    const at = html.search(new RegExp(`"post_id":"${id}","creation_time":\\d+`));
    if (at < 0) return null;
    const names = [...html.slice(Math.max(0, at - 3000), at).matchAll(new RegExp(`"owning_profile":\\{${name}`, "g"))];
    return { time: +html.slice(at).match(/"creation_time":(\d+)/)[1], author: names.length ? JSON.parse(names.at(-1)[1]) : "" };
  };
  try {
    return read([...document.scripts].map(s => s.textContent).join("\n"))
      || read(await (await fetch(location.href.split("#")[0], { headers: { Accept: "text/html" } })).text());
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Facebook page or profile creation date, "March 10, 2020" in the page's language: the "creation_date" field of
// Page transparency, which only the signed-out layout has: in the loaded page's data when it is that tab signed out,
// else that tab fetched without cookies (~1-4 s, 15 MB: the full page data only comes with an Accept: text/html request)
async function readFacebookPageCreated(page) {
  const createdIn = html => html.match(/"text":"([^"]{4,40})"\},"field_type":"creation_date"/)?.[1];
  let created = createdIn(document.documentElement.innerHTML);
  let lang = document.documentElement.lang;
  if (!created) {
    const transparency = page.startsWith("profile.php") ? `/${page}&sk=about_profile_transparency` : `/${page}/about_profile_transparency`;
    try {
      const html = await (await fetch(transparency, { headers: { Accept: "text/html" }, credentials: "omit" })).text();
      created = createdIn(html);
      lang = html.match(/<html[^>]* lang="([^"]+)"/)?.[1] || lang;
    } catch (e) {}
  }
  return { created: created || "", lang };
}

// Runs in the page (must be self-contained)
// Google Groups thread: its page data (AF_initDataCallback blocks naming the thread) gives each message's sent time as
// [seconds, nanoseconds] ([1708121897,243000000]; 9 digits before 2001, Usenet archives), the oldest being the first message; the page is fetched (~0.7 s), as
// in-page navigation keeps the first thread's data
async function readGoogleGroupsThread(thread) {
  try {
    const html = await (await fetch(`/${thread}`)).text();
    const id = thread.match(/[\w-]+$/)[0];
    const times = [...html.matchAll(/AF_initDataCallback\(([\s\S]*?)\);<\/script>/g)].map(m => m[1])
      .filter(block => block.includes(`"${id}"`)).flatMap(block => [...block.matchAll(/\[(\d{9,10}),\d{1,9}\]/g)].map(m => Number(m[1])));
    // Subject from <title> (Google's Trusted Types forbid DOMParser on the page), its character references decoded
    const subject = (html.match(/<title>([^<]*)<\/title>/)?.[1] || "").replace(/ - Google Groups$/, "")
      .replace(/&#(x?)([\da-f]+);/gi, (m, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
      .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    return { first: times.length ? Math.min(...times) : 0, subject };
  } catch (e) { return { first: 0, subject: "" }; }
}

// Runs in the page (must be self-contained)
// patch.gg project: its Next.js data holds the project's repository, "clone_url":"https://git.patch.gg/<user>/<project>.git"
// followed by its "created_at" (ISO, UTC); the loaded page's when it has this project (in-page navigation keeps the first
// page's data), else the project page fetched
async function readPatchProjectCreated(user, project) {
  const createdIn = text => {
    const at = text.replace(/\\"/g, '"').indexOf(`"clone_url":"https://git.patch.gg/${user}/${project}.git"`);
    return at < 0 ? "" : text.replace(/\\"/g, '"').slice(at, at + 1000).match(/"created_at":"([^"]+)"/)?.[1] || "";
  };
  let created = createdIn([...document.scripts].map(s => s.textContent).join("\n"));
  if (!created) {
    try { created = createdIn(await (await fetch(`/${user}/${project}`)).text()); } catch (e) {}
  }
  return created;
}

// Runs in the page (must be self-contained)
// Medium publication: firstPublishedAt (ms) of its oldest post, from the same-site GraphQL API its archive pages use
// (sorted by publication date, ascending); null when the slug is no publication
async function readMediumFirstPost(slug) {
  try {
    const query = "query($ref: PublicationRef!) { publicationByRef(ref: $ref) { publicationPostsConnection(first: 1, after: \"\","
      + " orderBy: { publishedAt: ASC }, filter: { published: true }) { edges { node { firstPublishedAt } } } } }";
    const res = await fetch("/_/graphql", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { ref: { slug, domain: null } } }) });
    const publication = (await res.json()).data?.publicationByRef;
    return publication ? publication.publicationPostsConnection.edges[0]?.node.firstPublishedAt || 0 : null;
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// The page is a Cloudflare-guarded app shell: "firstPublish" of the GraphQL API (CORS allows www.printables.com)
async function readPrintablesModelInfo() {
  const [, id, slug] = location.pathname.match(/\/model\/(\d+)(-[^/?#]*)?/);
  let print = {};
  try {
    const res = await fetch("https://api.printables.com/graphql/", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "query($id: ID!) { print(id: $id) { slug name firstPublish user { handle } } }", variables: { id } }) });
    print = (await res.json())?.data?.print || {};
  } catch (e) {}
  return { published: print.firstPublish, name: print.name, user: print.user?.handle, link: `https://www.printables.com/model/${id}${print.slug ? `-${print.slug}` : slug || ""}` };
}

// Runs in the page (must be self-contained)
// No date metadata: the <relative-time datetime="2026-10-29T16:25:44Z"> of the "<user> released this" line
// ("tagged this" for a bare tag; the other relative-times are signature dates), else the REST API (CORS allowed)
async function readGitHubReleaseInfo() {
  const [, owner, repo, tag] = location.pathname.match(/^\/([^/]+)\/([^/]+)\/releases\/tag\/([^/]+)/);
  let published = [...document.querySelectorAll("relative-time[datetime]")]
    .find(t => /\b(released|tagged) this\b/.test(t.parentElement.textContent))?.getAttribute("datetime") || "";
  if (!published) {
    try { published = (await (await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/tags/${tag}`)).json()).published_at || ""; } catch (e) {}
  }
  return { published, link: `https://github.com/${owner}/${repo}/releases/tag/${tag}` };
}

// Runs in the page (must be self-contained)
// Steam's store API on the same site gives the release date in English ("18 Apr, 2011"; "Coming soon" text for
// unreleased games) and the platforms; link = canonical (https://store.steampowered.com/app/620/Portal_2/)
async function readSteamAppInfo() {
  const id = location.pathname.match(/^\/app\/(\d+)/)[1];
  let data = {};
  try { data = (await (await fetch(`/api/appdetails?appids=${id}&l=english`)).json())[id].data || {}; } catch (e) {}
  const canonical = document.querySelector('link[rel="canonical"]')?.href || "";
  return { date: data.release_date?.date || "", platforms: data.platforms || {},
    link: canonical.includes(`/app/${id}/`) ? canonical : `https://store.steampowered.com/app/${id}/` };
}

// Runs in the page (must be self-contained)
// Meta Quest Store: "release_info":{"display_date":"21 May 2019"} (in the page's language) follows the app's
// "id":"<id>" in the data of the loaded page. That data comes only with a full page load (a fetched page is an empty
// shell, 210 KB): after in-page navigation the date is "?" until the page is reloaded.
function readMetaQuestAppInfo() {
  const [, slug = "", id] = location.pathname.match(/\/experiences\/([^/]+\/)?(\d+)/);
  const html = document.documentElement.innerHTML;
  const date = [...html.matchAll(/"release_info":\{"display_date":"([^"]+)"\}/g)]
    .find(m => html.slice(Math.max(0, m.index - 3000), m.index).includes(`"id":"${id}"`))?.[1];
  return { date: date || "", lang: document.documentElement.lang || "en", link: `https://www.meta.com/experiences/${slug}${id}/` };
}

// Runs in the page (must be self-contained)
// Desmos: the graph link answers JSON when asked ("Accept: application/json"): "title", "created" (ISO, UTC)
async function readDesmosGraph(hash) {
  try {
    return await (await fetch(location.pathname.replace(/[^/]*$/, hash), { headers: { Accept: "application/json" } })).json();
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Wolfram Demonstrations: the page is a React shell; its data is shingle.json on wolframcloud.com (CORS allows the
// demonstrations site): "PublishedDate" ("2019-09-13T00:00:00", a date: the citation's "Published:"), "Title"
async function readWolframDemo(id) {
  try {
    return await (await fetch(`https://www.wolframcloud.com/obj/resourcesystem/published/DemonstrationRepository/json/demonstrations/${id}/shingle.json`)).json();
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Visual Studio Marketplace: the page data (script.jiContent) has "ReleaseDateString" ("Wed, 12 Feb 2020 06:26:22 GMT")
// and "ItemType" (0 Azure DevOps, 3 VS Code, 4 Visual Studio); the page shows only "Last updated" as "2/6/2024"
function readVsMarketplaceItem() {
  let data = {};
  try { data = JSON.parse(document.querySelector("script.jiContent").textContent); } catch (e) {}
  const time = Date.parse(data.ReleaseDateString);
  return { released: time ? new Date(time).toISOString() : "", type: data.ItemType };
}

// Runs in the page (must be self-contained)
// GrabCAD: the model page is an Angular shell; its data comes from /community/api/v1/models/<slug> ("created_at", "name")
async function readGrabcadModel(slug) {
  try { return await (await fetch(`/community/api/v1/models/${slug}`)).json(); } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Sketchfab: name, author's username and publication time of the public API (CORS allows sketchfab.com; "publishedAt"
// "2020-09-22T23:54:53.867395" has no zone: UTC, the API's)
async function readSketchfabModel(id) {
  try {
    const model = await (await fetch(`https://api.sketchfab.com/v3/models/${id}`)).json();
    return { name: model.name, user: model.user.username, link: model.viewerUrl.replace(/\/$/, ""),
      date: model.publishedAt ? `${model.publishedAt}Z` : "" };
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// OpenGame: the page's JSON-LD VideoGame ("datePublished" with its offset, "name", "author.url"
// "https://opengame.io/@ball-zee"), matched on its url, as in-page navigation keeps the first game's; else the game
// page fetched
async function readOpenGame(link) {
  const game = doc => [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(s => {
    try { return [JSON.parse(s.textContent)].flat(); } catch (e) { return []; }
  }).find(item => item?.url === link);
  try {
    return game(document) || game(new DOMParser().parseFromString(await (await fetch(link)).text(), "text/html")) || null;
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// p5.js Editor: the same-site API /editor/<user>/projects/<id> (CORS allows only editor.p5js.org): "createdAt" (ISO,
// UTC), "name", "user.username"; the page shows no date
async function readP5Sketch(user, id) {
  try { return await (await fetch(`/editor/${user}/projects/${id}`)).json(); } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Poly Pizza: the page's window.__SERVER_APP_STATE__ JSON, "initialData.model" ("UploadDate" ISO UTC, "Title",
// "Creator.Username"; the page shows only "Aug 16, 2019" in the reader's zone), checked on "PublicID", as in-page
// navigation keeps the first model's; else the model page fetched
async function readPolyPizzaModel(id) {
  const model = html => {
    const at = html.indexOf("window.__SERVER_APP_STATE__");
    if (at < 0) return null;
    const text = html.slice(html.indexOf("{", at), html.indexOf("</script>", at) >>> 0);
    try {
      const found = JSON.parse(text.slice(0, text.lastIndexOf("}") + 1)).initialData?.model;
      return found?.PublicID === id ? found : null;
    } catch (e) { return null; }
  };
  try {
    return model([...document.scripts].map(s => s.textContent).find(t => t.includes("__SERVER_APP_STATE__")) || "")
      || model(await (await fetch(`/m/${id}`)).text());
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// Roblox: the public API (CORS allows only www.roblox.com) gives the game ("universe") of a place, then its "created"
// (ISO, UTC), "name" and "canonicalUrlPath"
async function readRobloxGame(placeId) {
  try {
    const { universeId } = await (await fetch(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`)).json();
    return (await (await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`)).json()).data[0];
  } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// 3D Warehouse: the page shows only "Modified Date" (a server-side re-render); the same-site API has "createTime"
// ("2010-01-31 22:22:36.000", UTC), "creator.displayName" and "title"
async function readWarehouseModel(id) {
  try { return await (await fetch(`/warehouse/v1.0/entities/${id}`)).json(); } catch (e) { return null; }
}

// Runs in the page (must be self-contained)
// F-Droid: "added" (ms, a UTC midnight: a date) of the app in the repository index (/repo/index-v2.json, 74 MB, every
// app, sorted by id: "de.schildbach.wallet": {"metadata": {"added": 1330300800000, …), the pages showing only their
// last versions' dates. Read by 16 KB ranges: eight probes a round, each giving the first app id after its offset,
// narrow the span holding the app, then its last chunks are read (~6 rounds, ~50 requests, ~2.5 s: the server
// answers each range slowly; smaller ranges miss the long entries and never narrow)
async function readFdroidAdded(id) {
  const size = 16384, target = `"${id}": {"metadata": {"added": `;
  const read = async start => {
    const res = await fetch("/repo/index-v2.json", { headers: { Range: `bytes=${start}-${start + size - 1}` } });
    return { text: await res.text(), total: Number(res.headers.get("Content-Range")?.split("/")[1]) };
  };
  try {
    let lo = 0, hi = (await read(0)).total;
    for (let round = 0; round < 12 && hi > lo; round++) {
      const last = hi - lo <= 8 * size;
      // (the last chunks overlap, so that the app's entry is never cut between two)
      const step = last ? size - 256 : Math.floor((hi - lo) / 9);
      const offsets = Array.from({ length: last ? Math.ceil((hi - lo) / step) + 1 : 8 }, (_, i) => lo + (i + (last ? 0 : 1)) * step);
      const chunks = await Promise.all(offsets.map(read));
      for (const { text } of chunks) {
        const at = text.indexOf(target), added = at < 0 ? null : text.slice(at + target.length).match(/^(\d+),/);
        if (added) return new Date(Number(added[1])).toISOString();
      }
      if (last) return "";
      // First app id of each chunk (none inside a long entry): the span is between the last one before the app and
      // the first one after it
      chunks.forEach(({ text }, i) => {
        const first = text.match(/"([^"]+)": \{"metadata": \{"added": /)?.[1];
        if (first && first < id) lo = offsets[i];
        if (first && first > id && offsets[i] < hi) hi = offsets[i];
      });
    }
  } catch (e) {}
  return "";
}

// Runs in the page (must be self-contained)
// Flathub: "added_at" (Unix seconds) of the same-site search API's hit for the app id (the API refuses the service
// worker's POST); it is the creation of the app's flathub/<id> repository when there is one. Dated in PT.
async function readFlathubAppInfo() {
  const id = location.pathname.match(/\/apps\/([A-Za-z0-9._-]+)/)[1];
  let added = 0;
  try {
    const res = await fetch("/api/v2/search", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: id, filters: [] }) });
    added = (await res.json()).hits.find(h => h.app_id === id)?.added_at || 0;
  } catch (e) {}
  return { added, link: `https://flathub.org/apps/${id}` };
}

// Runs in the page (must be self-contained)
// Microsoft Store: "releaseDateUtc" in the product data of the page, once, with "productId":"<id>" (either case; the loaded page's
// when it is that product, else the product page fetched)
async function readMicrosoftStoreInfo() {
  const id = location.pathname.match(/^\/detail\/((?:xp)?[a-z0-9]{12})/i)[1].toLowerCase();
  const ofThisProduct = html => new RegExp(`"productId":"${id}"`, "i").test(html) ? html : "";
  let html = ofThisProduct(document.documentElement.innerHTML);
  if (!html) {
    try { html = ofThisProduct(await (await fetch(`/detail/${id}`)).text()); } catch (e) {}
  }
  // App type: a Win32 installer (.exe, .msi) the Store downloads ("installer":{"type":"WPM"}: VLC), else a package
  // whose capabilities in the public catalog (CORS allowed from apps.microsoft.com) have runFullTrust (Win32 in MSIX:
  // Firefox) or not (UWP: Remote Desktop)
  let kind = "";
  if (/"installer":\{"type":"WPM"/.test(html)) kind = "Win32";
  else {
    try {
      const catalog = await (await fetch(`https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=${id.toUpperCase()}&market=US&languages=en-US`)).text();
      if (/"PackageFormat"/.test(catalog)) kind = /"runFullTrust"/.test(catalog) ? "Win32" : "UWP";
    } catch (e) {}
  }
  return { released: html.match(/"releaseDateUtc":"([^"]+)"/)?.[1] || "", kind, link: `https://apps.microsoft.com/detail/${id}` };
}

// Runs in the page (must be self-contained)
async function readPyPIProjectInfo() {
  const name = location.pathname.match(/^\/project\/([^/]+)/)[1];
  let date = "";
  // The JSON API (same site) lists every release with its upload time; keep the oldest
  try {
    const data = await (await fetch(`/pypi/${name}/json`)).json();
    date = Object.values(data.releases).flat().map(f => f.upload_time_iso_8601 || f.upload_time).filter(Boolean).sort()[0] || "";
  } catch (e) {}
  // Else the oldest date of the page's release history
  if (!date) {
    date = [...document.querySelectorAll(".release-timeline time[datetime], #history time[datetime]")]
      .map(t => t.getAttribute("datetime")).sort()[0] || "";
  }
  // upload_time is UTC without its zone
  return { date: /^\d{4}-\d{2}-\d{2}T[\d:.]+$/.test(date) ? `${date}Z` : date, link: `https://pypi.org/project/${name}/` };
}

// Runs in the page (must be self-contained)
// French medicines database: "Date de l'autorisation : 04/06/1992" (day first) and the name, the page's first h3
function readMedicineInfo() {
  const m = document.body.innerText.match(/Date de l.autorisation\s*:\s*(\d{2})\/(\d{2})\/(\d{4})/);
  return { date: m ? `${m[3]}-${m[2]}-${m[1]}` : "", name: document.querySelector("h3")?.textContent || "" };
}

// Runs in the page (must be self-contained)
function readHibpBreachInfo() {
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  // "2 Dec 2026" or "November 2026" after its label; no day: "2026-11-xx"
  const dateAfter = label => {
    const m = document.body.innerText.match(new RegExp(`${label}:\\s*(?:(\\d{1,2})\\s+)?([A-Za-z]{3})[a-z]*\\.?\\s+(\\d{4})`, "i"));
    const month = m ? months.indexOf(m[2].toLowerCase()) + 1 : 0;
    return month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[1] ? m[1].padStart(2, "0") : "xx"}` : "";
  };
  const name = location.pathname.match(/^\/Breach\/([^/]+)/i)[1];
  return { occurred: dateAfter("Breach Occurred"), added: dateAfter("Added to HIBP"), link: `https://haveibeenpwned.com/Breach/${name}` };
}

// Runs in the page (must be self-contained)
// LinkedIn company "About" list: <dt>Founded</dt><dd>2024</dd> (signed out: the company page; signed in: its /about/
// tab). The label is in the page's language, but Founded is the only entry that is a bare year (any: L'Usine Nouvelle
// 1891, `?` until 2.100.1, which took only 19xx and 20xx), so that dd is it.
// Signed in on another tab, the /about/ tab is fetched: its list, else "foundedOn":{"year":2000} of its page data
async function readLinkedInFoundedYear(about) {
  const yearIn = doc => [...doc.querySelectorAll("dd")].map(dd => dd.textContent.trim()).find(t => /^\d{4}$/.test(t));
  let year = yearIn(document);
  if (!year) {
    try {
      const html = await (await fetch(about)).text();
      year = yearIn(new DOMParser().parseFromString(html, "text/html"))
        || html.replace(/&quot;/g, '"').match(/"foundedOn":\{[^}]*"year":(\d{4})/)?.[1];
    } catch (e) {}
  }
  return year || "";
}

// Runs in the page (must be self-contained)
// Crunchbase: "founded_on":{"value":"2015-12-11","precision":"day"} ("month", "year": "2017-01-01" then means 2017)
// in the page data; the loaded page's when its canonical link is that organization (in-page navigation keeps the
// first page's), else the organization page fetched
async function readCrunchbaseInfo() {
  const path = location.pathname.match(/^\/organization\/[^/]+/)[0];
  const foundedIn = html => html.match(/"founded_on":\{"value":"(\d{4}-\d\d-\d\d)","precision":"(day|month|year)"\}/);
  let m = document.querySelector('link[rel="canonical"]')?.href === location.origin + path && foundedIn(document.documentElement.innerHTML);
  if (!m) {
    try { m = foundedIn(await (await fetch(path)).text()); } catch (e) {}
  }
  return { founded: m ? m[1] : "", precision: m ? m[2] : "", link: `https://www.crunchbase.com${path}` };
}

// Runs in the page (must be self-contained)
function readYCCompanyInfo() {
  const year = document.body.innerText.match(/Founded:\s*(\d{4})/)?.[1] || "";
  const slug = location.pathname.match(/^\/companies\/([^/]+)/)[1];
  return { year, link: `https://www.ycombinator.com/companies/${slug}` };
}

// Runs in the page (must be self-contained)
function readScienceDirectTopicInfo() {
  const text = document.body.innerText;
  // "AI generated definition based on: Polymers for 3D Printing, 2022", else the oldest excerpt ("From: <book>, 2019")
  let year = text.match(/definition based on:[^\n]*?(\d{4})\s*$/im)?.[1];
  if (!year) year = [...text.matchAll(/^From:[^\n]*?,\s*(\d{4})\s*$/gim)].map(m => m[1]).sort()[0];
  return { year: year || "", link: location.origin + location.pathname };
}
