# Dated Link Copier

Chrome extension that copies a dated link to the page you're on, in one click.

## Output

Click the toolbar icon. It shows ✓ when the line was copied, ✗ otherwise. The icon is greyed out where there is nothing to copy: YouTube pages other than videos (home, channels, search…), Google Play pages other than apps, Reddit, X and LinkedIn pages other than posts, Amazon pages other than products, new tab, `chrome://` pages and local files.

**Dates:** when the source gives an exact time (a timestamp, an ID that encodes one, a date with its time and time zone), the line shows the day it was in Pacific Time (PT, the time zone of California, where the app stores and YouTube date their releases), so a link gives the same date to everyone, wherever they copy it (blockchain transactions are in UTC, their explorers' standard). When the source only writes a date, without a time zone, it is copied as written. A date the page doesn't have is replaced with the month it was read, in parentheses: `(2026-11)`.

### Video and music

**YouTube videos:** publish date, channels, title, `[video ID]` and short link

Source: [www.youtube.com/watch?v=0PT5c1z3LL8](https://www.youtube.com/watch?v=0PT5c1z3LL8)
```
2025-02-06 @Katie Couric - Microplastics are accumulating in human brains at an alarming rate https://youtu.be/0PT5c1z3LL8 YT[0PT5c1z3LL8]
```

- `YYYY-MM-DD` publish date, as shown by YouTube
- One `@` per channel, so collaborations list every channel: `@RMC @Les Grandes Gueules`
- A title ending with ` | <channel>` (or ` - `, ` – `, ` · `) drops that repeated channel name: `Atlas on a Roll ｜ Classical Motor Controls and Whole-Body RL` ([NL65Awuv8gU](https://www.youtube.com/watch?v=NL65Awuv8gU))
- ` - ` inside the channel names and the title is replaced with `, `
- Characters forbidden in file names (`\ / : * ? " > < |`) are replaced with full-width look-alikes (`＼／：＊？＂＞＜｜`), so the line can be used as a file name

**YouTube channels:** date joined and channel link

Source: [www.youtube.com/@mkbhd](https://www.youtube.com/@mkbhd)
```
2008-03-21 https://www.youtube.com/@mkbhd
```

**SoundCloud tracks:** publish date and link

Source: [soundcloud.com/dubstep/bullet-train-by-stephen-swartz](https://soundcloud.com/dubstep/bullet-train-by-stephen-swartz)
```
2012-08-27 https://soundcloud.com/dubstep/bullet-train-by-stephen-swartz
```

**Suno songs:** creation date, artist and title like YouTube, and the share link

Source: [suno.com/s/VMQ54WCwvvaYSw3b](https://suno.com/s/VMQ54WCwvvaYSw3b)
```
2026-10-25 @toutankamo - The future speaks to us https://suno.com/s/VMQ54WCwvvaYSw3b
```

**Pouët productions:** date added to Pouët, groups and name like YouTube

Source: [www.pouet.net/prod.php?which=106210](https://www.pouet.net/prod.php?which=106210)
```
2026-05-16 @Desire - Wake Up! 16b https://www.pouet.net/prod.php?which=106210
```

**Shadertoy shaders:** upload date and shader name (the link only has the ID)

Source: [www.shadertoy.com/view/73ySRh](https://www.shadertoy.com/view/73ySRh)
```
2026-10-24 Vor∞noi https://www.shadertoy.com/view/73ySRh
```

### App stores and add-ons

**Google Play apps:** release date and store link

Source: [play.google.com/store/apps/details?id=fr.laposte.lapostemobile](https://play.google.com/store/apps/details?id=fr.laposte.lapostemobile)
```
Android 2012-12-14 https://play.google.com/store/apps/details?id=fr.laposte.lapostemobile
```

A Wayback capture of an app page gives the same line, with the capture link:

Source: [web.archive.org/web/20250830144254/https://play.google.com/store/apps/details?id=com.lego.retail.mindstorms&hl=en_US](https://web.archive.org/web/20250830144254/https://play.google.com/store/apps/details?id=com.lego.retail.mindstorms&hl=en_US)
```
Android 2020-10-07 https://web.archive.org/web/20250830144254/https://play.google.com/store/apps/details?id=com.lego.retail.mindstorms&hl=en_US
```

**App Store apps:** compatible platforms, first release date and link (an iPhone/iPad app that also runs on Apple silicon Macs or Apple Vision Pro, without being native there, shows `(macOS)` / `(visionOS)`)

Sources: [apps.apple.com/us/app/claude-duet-by-anthropic/id6803276000](https://apps.apple.com/us/app/claude-duet-by-anthropic/id6803276000) · [apps.apple.com/us/app/carrot-weather-alerts-radar/id961390574](https://apps.apple.com/us/app/carrot-weather-alerts-radar/id961390574) · [apps.apple.com/us/app/golly/id553184760](https://apps.apple.com/us/app/golly/id553184760)
```
iOS-iPadOS 2026-10-26 https://apps.apple.com/us/app/claude-duet-by-anthropic/id6803276000
(macOS)-iOS-iPadOS-watchOS-visionOS 2015-03-19 https://apps.apple.com/us/app/carrot-weather-alerts-radar/id961390574
(macOS)-iPadOS 2012-08-27 https://apps.apple.com/us/app/golly/id553184760
```

A Wayback capture of an app page gives the same line, with the capture link (removed apps live on there):

Source: [web.archive.org/web/20240329184808/https://apps.apple.com/us/app/xkcd-open-source/id995811425](https://web.archive.org/web/20240329184808/https://apps.apple.com/us/app/xkcd-open-source/id995811425)
```
iOS-iPadOS 2015-05-30 https://web.archive.org/web/20240329184808/https://apps.apple.com/us/app/xkcd-open-source/id995811425
```

**Chrome Web Store extensions:** release date (from Chrome-Stats, as the Store shows only the last update) and link

Source: [chromewebstore.google.com/detail/copy-clean-link/oegijnfjkadehneapgaejnnappgdpgng](https://chromewebstore.google.com/detail/copy-clean-link/oegijnfjkadehneapgaejnnappgdpgng)
```
Chrome ext 2021-05-31 https://chromewebstore.google.com/detail/copy-clean-link/oegijnfjkadehneapgaejnnappgdpgng
```

**Edge, Firefox add-ons; Steam, Meta Quest, Microsoft Store, Flathub apps:** platform (with the app type, UWP or Win32, on the Microsoft Store), release date and link

Sources: [microsoftedge.microsoft.com/addons/detail/ublock-origin/odfafepnkmbhccpbejgmiehpchacaeak](https://microsoftedge.microsoft.com/addons/detail/ublock-origin/odfafepnkmbhccpbejgmiehpchacaeak) · [addons.mozilla.org/firefox/addon/ublock-origin/](https://addons.mozilla.org/firefox/addon/ublock-origin/) · [store.steampowered.com/app/620/Portal_2/](https://store.steampowered.com/app/620/Portal_2/) · [www.meta.com/experiences/beat-saber/2448060205267927/](https://www.meta.com/experiences/beat-saber/2448060205267927/) · [apps.microsoft.com/detail/9wzdncrfj3tj](https://apps.microsoft.com/detail/9wzdncrfj3tj) · [apps.microsoft.com/detail/9wzdncrfj3ps](https://apps.microsoft.com/detail/9wzdncrfj3ps) · [flathub.org/apps/com.spotify.Client](https://flathub.org/apps/com.spotify.Client)
```
Edge ext 2022-02-10 https://microsoftedge.microsoft.com/addons/detail/ublock-origin/odfafepnkmbhccpbejgmiehpchacaeak
Firefox ext 2015-04-25 https://addons.mozilla.org/firefox/addon/ublock-origin/
Windows-Linux 2011-04-19 https://store.steampowered.com/app/620/Portal_2/
Meta Quest 2019-05-21 https://www.meta.com/experiences/beat-saber/2448060205267927/
Windows (Win32) 2010-10-18 https://apps.microsoft.com/detail/9wzdncrfj3tj
Windows (UWP) 2012-05-10 https://apps.microsoft.com/detail/9wzdncrfj3ps
Linux 2017-06-18 https://flathub.org/apps/com.spotify.Client
```

**Chrome-Stats pages:** release date and link of the Android app or browser extension, without the page title

Source: [chrome-stats.com/d/com.anthropic.aibo](https://chrome-stats.com/d/com.anthropic.aibo)
```
2026-10-24 https://chrome-stats.com/d/com.anthropic.aibo
```

### Social networks

**X (Twitter) posts:** post date and link, read from the post ID (works without signing in; `?` for posts older than November 2010)

Source: [x.com/RobertDaleSmith/status/2108787905225245094](https://x.com/RobertDaleSmith/status/2108787905225245094)
```
2026-10-09 https://x.com/RobertDaleSmith/status/2108787905225245094 𝕏[RobertDaleSmith／2108787905225245094]
```

**X (Twitter) profiles:** month the account joined X ("Joined October 2021", in any page language) and profile link

Source: [x.com/iamlaurael](https://x.com/iamlaurael)
```
2021-10-xx https://x.com/iamlaurael
```

**TikTok videos, Instagram and Threads posts, Bluesky posts:** post date and link, read from the post ID like on X (works signed in or out); on Instagram, whose links rarely name the creator, `@user` before the link

Sources: [www.tiktok.com/@scout2015/video/6718335390845095173](https://www.tiktok.com/@scout2015/video/6718335390845095173) · [www.instagram.com/reel/DfFSUCaB3Ty/](https://www.instagram.com/reel/DfFSUCaB3Ty/) · [www.threads.com/@zuck/post/DeZtp-TkQHh](https://www.threads.com/@zuck/post/DeZtp-TkQHh) · [bsky.app/profile/jay.bsky.team/post/3juk2oypfkc2g](https://bsky.app/profile/jay.bsky.team/post/3juk2oypfkc2g)
```
2019-07-27 https://www.tiktok.com/@scout2015/video/6718335390845095173
2026-10-29 @instagram https://www.instagram.com/reel/DfFSUCaB3Ty/
2026-10-12 https://www.threads.com/@zuck/post/DeZtp-TkQHh
2023-04-29 https://bsky.app/profile/jay.bsky.team/post/3juk2oypfkc2g
```

**Mastodon posts (any server):** post date and link, read from the post ID

Source: [mastodon.social/@Gargron/117525141761759792](https://mastodon.social/@Gargron/117525141761759792)
```
2026-10-29 https://mastodon.social/@Gargron/117525141761759792
```

**Instagram profiles:** month joined ("About this account", signed in only; else the month read) and profile link

Source: [www.instagram.com/relayfinancial/](https://www.instagram.com/relayfinancial/)
```
2022-04-xx https://instagr.am/relayfinancial
```

**Facebook pages and profiles:** creation date (Page transparency) and link, from any tab

Source: [www.facebook.com/relayfinancial](https://www.facebook.com/relayfinancial)
```
2020-03-10 https://fb.com/relayfinancial
```

**Facebook group posts and comments:** date, author and link (a comment's link gives the comment's)

```
2026-12-09 @Vincent Bounce https://www.facebook.com/groups/NouvellesMachoires/posts/2433447673856915/
2026-12-09 @Noel Cdz https://www.facebook.com/groups/NouvellesMachoires/posts/2433447673856915/?comment_id=2433559863845696
```

**LinkedIn posts:** post date and link, read from the post ID like on X (works signed in or out)

Source: [www.linkedin.com/posts/nasrin-haghani-15020078_south-korean-scientists-reactivated-inner-share-7460201952430276608-TXVo/](https://www.linkedin.com/posts/nasrin-haghani-15020078_south-korean-scientists-reactivated-inner-share-7460201952430276608-TXVo/)
```
2026-05-12 https://www.linkedin.com/posts/nasrin-haghani-15020078_south-korean-scientists-reactivated-inner-share-7460201952430276608-TXVo/
```

**LinkedIn company pages:** founding year and the About tab link, from any tab

Source: [www.linkedin.com/company/interencheres](https://www.linkedin.com/company/interencheres)
```
2000-xx-xx https://www.linkedin.com/company/interencheres/about/
```

**Reddit posts:** post date and link (old and new Reddit; comment links are copied as the post link)

```
YYYY-MM-DD https://www.reddit.com/r/<subreddit>/comments/<id>/<title>/
```

**Reddit subreddits:** date the subreddit was created ("Created Jan 25, 2008") and its link (old and new Reddit, also on the sort tabs)

Source: [www.reddit.com/r/apple/](https://www.reddit.com/r/apple/)
```
2008-01-25 https://www.reddit.com/r/apple/
```

**Medium publications:** date of the first post and publication link, from any tab (About, archive…)

Source: [medium.com/doctolib/about](https://medium.com/doctolib/about)
```
2018-01-25 https://medium.com/doctolib/
```

### Forums and communities

**Forum threads:** date of the initial post and the thread link, also from a later page or a link to a reply (the first page is then read); the title when the link lacks it, like on any page

phpBB 3, from [forums.debian.net/viewtopic.php?t=168444&start=20](https://forums.debian.net/viewtopic.php?t=168444&start=20)
```
2026-10-08 Adobe Suite & Photoshop For Linux.. or wait Artcraft Suite & Photocraft.. Developers and Rust people look at this please, Debian User Forums https://forums.debian.net/viewtopic.php?t=168444
```
XenForo, from [xenforo.com/community/threads/xenforo-vs-vbulletin-6.236977/page-4](https://xenforo.com/community/threads/xenforo-vs-vbulletin-6.236977/page-4)
```
2026-04-11 https://xenforo.com/community/threads/xenforo-vs-vbulletin-6.236977/
```
vBulletin 3, from [www.cruisersforum.com/forums/f124/what-is-best-deck-product-302690-2.html](https://www.cruisersforum.com/forums/f124/what-is-best-deck-product-302690-2.html)
```
2026-10-30 https://www.cruisersforum.com/forums/f124/what-is-best-deck-product-302690.html
```
vBulletin 6, from [forum.vbulletin.com/forum/vbulletin-announcements/vbulletin-announcements_aa/4513020-vbulletin-6-2-4-is-available-for-download](https://forum.vbulletin.com/forum/vbulletin-announcements/vbulletin-announcements_aa/4513020-vbulletin-6-2-4-is-available-for-download)
```
2026-10-22 https://forum.vbulletin.com/forum/vbulletin-announcements/vbulletin-announcements_aa/4513020-vbulletin-6-2-4-is-available-for-download
```
Invision, from [invisioncommunity.com/forums/topic/488183-4726-is-now-available/](https://invisioncommunity.com/forums/topic/488183-4726-is-now-available/)
```
2026-11-09 https://invisioncommunity.com/forums/topic/488183-4726-is-now-available/
```
MyBB, from [community.mybb.com/thread-223638-page-2.html](https://community.mybb.com/thread-223638-page-2.html)
```
2019-06-27 SCEditor Issues and Resolutions [1.8.21 upgrade] https://community.mybb.com/thread-223638.html
```
SMF 1.1, from [forums.tigsource.com/index.php?topic=33260.20](https://forums.tigsource.com/index.php?topic=33260.20)
```
2013-05-05 Doodal, doodling with portals https://forums.tigsource.com/index.php?topic=33260.0
```
SMF 2.1, from [www.simplemachines.org/community/index.php?topic=593921.0](https://www.simplemachines.org/community/index.php?topic=593921.0)
```
2026-03-08 SMF 2.1.7 Released https://www.simplemachines.org/community/index.php?topic=593921.0
```
FluxBB, from [bbs.archlinux.org/viewtopic.php?pid=782509#p782509](https://bbs.archlinux.org/viewtopic.php?pid=782509#p782509)
```
2010-06-27 slow／unresponsive keyboard in tty (with nVidia) ／ Applications & Desktop Environments ／ Arch Linux Forums https://bbs.archlinux.org/viewtopic.php?id=100000
```
ProBoards, from [support.proboards.com/thread/663410/using-v5-calendar](https://support.proboards.com/thread/663410/using-v5-calendar)
```
2013-03-25 https://support.proboards.com/thread/663410/using-v5-calendar
```
Discuz!, from [www.52pojie.cn/thread-147931-1-1.html](https://www.52pojie.cn/thread-147931-1-1.html)
```
2012-05-09 【吾爱破解论坛导航帖】, [让你快速融入吾爱破解大家庭], 吾爱破解, 52pojie.cn https://www.52pojie.cn/thread-147931-1-1.html
```
Discourse, from [meta.discourse.org/t/pdf-support-in-discourse-ai-rag/352829](https://meta.discourse.org/t/pdf-support-in-discourse-ai-rag/352829)
```
2025-02-17 PDF support in Discourse AI (RAG), Documentation ／ Site Management https://meta.discourse.org/t/pdf-support-in-discourse-ai-rag/352829
```
NodeBB, from [community.nodebb.org/topic/19186/minor-issues-in-safari-w-admin-panel-shortcuts/7](https://community.nodebb.org/topic/19186/minor-issues-in-safari-w-admin-panel-shortcuts/7)
```
2026-01-20 https://community.nodebb.org/topic/19186/minor-issues-in-safari-w-admin-panel-shortcuts
```
Flarum, from [discuss.flarum.org/d/40274-no-password-no-password-leak-would-you-run-flarum-without-passwords/5](https://discuss.flarum.org/d/40274-no-password-no-password-leak-would-you-run-flarum-without-passwords/5)
```
2026-11-03 https://discuss.flarum.org/d/40274-no-password-no-password-leak-would-you-run-flarum-without-passwords
```
Vanilla, from [success.vanillaforums.com/discussion/4232/a-new-support-communication-channel](https://success.vanillaforums.com/discussion/4232/a-new-support-communication-channel)
```
2026-05-01 https://success.vanillaforums.com/discussion/4232/a-new-support-communication-channel
```

**Stack Exchange questions:** date the question was asked and its canonical link (with the current title)

Source: [stackoverflow.com/questions/11227809/why-is-processing-a-sorted-array-faster-than-processing-an-unsorted-array](https://stackoverflow.com/questions/11227809/why-is-processing-a-sorted-array-faster-than-processing-an-unsorted-array)
```
2012-06-27 https://stackoverflow.com/questions/11227809/why-is-conditional-processing-of-a-sorted-array-faster-than-of-an-unsorted-array
```

**Lemmy posts (any server):** publication date from the server's API (the pages carry none), with the title; a comment's link gives its post

Source: [lemmy.world/post/54180129](https://lemmy.world/post/54180129)
```
2026-11-08 Nvidia CEO Jensen Huang admits affair, board to launch investigation https://lemmy.world/post/54180129
```

**Google Groups threads:** date of the first message, with the subject (the link only has the thread ID), also from a message's link

Source: [groups.google.com/g/comp.lang.python/c/oOThDCtK0R0](https://groups.google.com/g/comp.lang.python/c/oOThDCtK0R0)
```
2024-02-16 Can one output something other than 'nan' for not a number values？ https://groups.google.com/g/comp.lang.python/c/oOThDCtK0R0
```

**Hacker News:** post or comment date and link, with the story title (the link doesn't carry it)

Source: [news.ycombinator.com/item?id=50028275](https://news.ycombinator.com/item?id=50028275)
```
2026-10-09 REA Reverse – Engineer Anything https://news.ycombinator.com/item?id=50028275
```

### Code and packages

**GitHub and GitLab repositories, issues, pull or merge requests, commits:** creation date (a GitHub repository: its first commit when older, as for git/git, created on GitHub in 2008; with the title when the link lacks it) and link; a GitHub repository then gets its `GitHub[owner／repo]` tag, like YouTube's `YT[ID]`

Sources: [github.com/git/git](https://github.com/git/git) · [github.com/microsoft/vscode/issues/100](https://github.com/microsoft/vscode/issues/100) · [github.com/git/git/commit/e83c5163316f89bfbde7d9ab23ca2e25604af290](https://github.com/git/git/commit/e83c5163316f89bfbde7d9ab23ca2e25604af290)
```
2005-04-07 https://github.com/git/git GitHub[git／git]
2015-11-18 GitHub link on page is broken https://github.com/microsoft/vscode/issues/100
2005-04-07 Initial revision of ＂git＂, the information manager from hell https://github.com/git/git/commit/e83c5163316f89bfbde7d9ab23ca2e25604af290
```

**Visual Studio Marketplace:** first release, with the product the extension is for

Source: [marketplace.visualstudio.com/items?itemName=rvest.vs-code-prettier-eslint](https://marketplace.visualstudio.com/items?itemName=rvest.vs-code-prettier-eslint)
```
VS Code ext 2020-02-11 https://marketplace.visualstudio.com/items?itemName=rvest.vs-code-prettier-eslint
```

**GitHub users and organizations:** date the account was created

Source: [github.com/leanprover](https://github.com/leanprover)
```
2014-04-08 https://github.com/leanprover
```

**GitHub releases:** publication date and link

Source: [github.com/VincentBounce/Dated-Link-Copier/releases/tag/v2.32.0](https://github.com/VincentBounce/Dated-Link-Copier/releases/tag/v2.32.0)
```
2026-10-29 https://github.com/VincentBounce/Dated-Link-Copier/releases/tag/v2.32.0
```

**npm packages:** date of the first release and link

Source: [www.npmjs.com/package/left-pad](https://www.npmjs.com/package/left-pad)
```
2014-03-14 https://www.npmjs.com/package/left-pad
```

**PyPI projects:** date of the first release and link

Source: [pypi.org/project/textual-paint/](https://pypi.org/project/textual-paint/)
```
2023-07-24 https://pypi.org/project/textual-paint/
```

### Science and reference

**arXiv papers:** (abstract page, PDF, HTML version, ar5iv): date of the first version, with the title (its math in Unicode: `a³b²`), and the link of the abstract page or PDF (HTML versions give the PDF link)

Sources: [arxiv.org/pdf/2101.10743](https://arxiv.org/pdf/2101.10743) · [arxiv.org/pdf/1903.02712](https://arxiv.org/pdf/1903.02712)
```
2021-01-26 The Rest of the Tilings of the Sphere by Regular Polygons https://arxiv.org/pdf/2101.10743
2019-03-06 Tilings of the Sphere by Congruent Pentagons II： Edge Combination a³b² https://arxiv.org/pdf/1903.02712
```

**three.js examples:** the day the example was added (its file's first commit on GitHub)

```
2022-09-23 https://threejs.org/examples/#webgl_animation_skinning_ik
```

**twigl shaders** (shared links `?ss=`): date the link was made, read from its key (a Firebase ID that holds its creation time)

```
2023-03-04 https://twigl.app/?ss=-NPivuXkgj-je0DIXAPx
```

**OEIS sequences:** the date its author wrote (`1964-xx-xx` for a year alone), else the date it entered the database, with the name

Sources: [oeis.org/A032799](https://oeis.org/A032799) · [oeis.org/A000045](https://oeis.org/A000045)
```
1998-05-15 Numbers k such that k equals the sum of its digits raised to the consecutive powers (1,2,3,...) https://oeis.org/A032799
1964-xx-xx Fibonacci numbers： F(n) = F(n-1) + F(n-2) with F(0) = 0 and F(1) = 1 https://oeis.org/A000045
```

**PubMed:** online (Epub) date, else the issue date (`2026-01-xx` when the day or month is missing), with the title

Source: [pubmed.ncbi.nlm.nih.gov/41648159/](https://pubmed.ncbi.nlm.nih.gov/41648159/)
```
2026-01-14 Intranasal Human NSC-Derived EVs Therapy Can Restrain Inflammatory Microglial Transcriptome, and NLRP3 and cGAS-STING Signaling, in Aged Hippocampus https://pubmed.ncbi.nlm.nih.gov/41648159/
```

**PMC articles:** (generic reader): publication date of the article tags, also as "2024 Oct 3", else a partial one (`2011-xx-xx`)

Source: [pmc.ncbi.nlm.nih.gov/articles/PMC11479185/](https://pmc.ncbi.nlm.nih.gov/articles/PMC11479185/)
```
2024-10-03 WiFi-Based Human Identification with Machine Learning： A Comprehensive Survey https://pmc.ncbi.nlm.nih.gov/articles/PMC11479185/
```

**ResearchGate figures:** month of the publication the figure comes from, with the caption when the link doesn't have it

Source: [www.researchgate.net/figure/…_fig3_381203002](https://www.researchgate.net/figure/World-heat-map-illustrating-sea-surface-temperature-distribution-for-the-year-2023_fig3_381203002)
```
2024-06-xx https://www.researchgate.net/figure/World-heat-map-illustrating-sea-surface-temperature-distribution-for-the-year-2023_fig3_381203002
```

**NIDCD health pages:** publication month, with the title

Source: [www.nidcd.nih.gov/health/how-do-we-hear](https://www.nidcd.nih.gov/health/how-do-we-hear)
```
2015-05-xx How Do We Hear？ https://www.nidcd.nih.gov/health/how-do-we-hear
```

**ScienceDirect Topics:** these pages compile excerpts and have no date of their own, so the year of the source their definition is based on is used (else the oldest excerpt)

Source: [www.sciencedirect.com/topics/engineering/photon-polymerization](https://www.sciencedirect.com/topics/engineering/photon-polymerization)
```
2022-xx-xx https://www.sciencedirect.com/topics/engineering/photon-polymerization
```

**Wikipedia articles:** creation date (first revision) and link

Source: [en.wikipedia.org/wiki/Mastodon_(social_network)](https://en.wikipedia.org/wiki/Mastodon_(social_network))
```
2017-01-11 https://en.wikipedia.org/wiki/Mastodon_(social_network)
```

**Other wikis (MediaWiki: LifeWiki, Arch Wiki, Minecraft Wiki, Fandom…):** creation date (first revision) and article link, also from the page's history or info page

Sources: [wiki.archlinux.org/index.php?title=Systemd&action=info](https://wiki.archlinux.org/index.php?title=Systemd&action=info) · [minecraft.wiki/w/Creeper](https://minecraft.wiki/w/Creeper)
```
2010-09-17 https://wiki.archlinux.org/title/Systemd
2009-09-01 https://minecraft.wiki/w/Creeper
```

### Shopping and companies

**Amazon products:** "Date First Available" from the product details, else the date of the oldest review shown (amazon.com, .ca, .co.uk, .fr, .de, .es, .it), the product link without search parameters (a variant without a name in its link gets its parent product's name), then the month read and the price shown in the site's own currency (the currency's symbol, else its code: `AED39.99`; no price when Amazon converts it to the visitor's currency, as it then doesn't show the original)

Sources: [www.amazon.fr/-/en/HyperX-Pulsefire-Haste-Core-Wireless/dp/B0D2BJTX1L/](https://www.amazon.fr/-/en/HyperX-Pulsefire-Haste-Core-Wireless/dp/B0D2BJTX1L/) · [www.amazon.com/Apple-MacBook-Laptop-12%E2%80%91core-19%E2%80%91core/dp/B0BSHF7WHW/](https://www.amazon.com/Apple-MacBook-Laptop-12%E2%80%91core-19%E2%80%91core/dp/B0BSHF7WHW/)
```
2025-06-02 https://www.amazon.fr/-/en/HyperX-Pulsefire-Haste-Core-Wireless/dp/B0D2BJTX1L/ (2026-11) €39.99
2023-01-17 https://amzn.com/Apple-MacBook-Laptop-12%E2%80%91core-19%E2%80%91core/dp/B0BSHF7WHW/
```

**Crunchbase organizations:** founding date, as precise as Crunchbase knows it, and link

Sources: [www.crunchbase.com/organization/openai](https://www.crunchbase.com/organization/openai) · [www.crunchbase.com/organization/arcads](https://www.crunchbase.com/organization/arcads)
```
2015-12-11 https://www.crunchbase.com/organization/openai
2024-xx-xx https://www.crunchbase.com/organization/arcads
```

**Y Combinator companies:** founding year ("Founded: 2023") and link

Source: [www.ycombinator.com/companies/nanocorp](https://www.ycombinator.com/companies/nanocorp)
```
2023-xx-xx https://www.ycombinator.com/companies/nanocorp
```

**Sony news and press releases:** release date and link (English and Japanese pages)

Source: [www.sony.com/en/SonyInfo/News/Press/199809/98-101/](https://www.sony.com/en/SonyInfo/News/Press/199809/98-101/)
```
1998-09-29 Sony Announces New Personal LCD Monitor PC Glasstron https://www.sony.com/en/SonyInfo/News/Press/199809/98-101/
```

### Blockchains

**Transactions:** the day of their block, in UTC, and the link (a Bitcoin transaction still waiting for its block: the day it was broadcast)

Sources: [blockchain.com](https://www.blockchain.com/explorer/transactions/btc/5560f90095a43b2d598d8b5fed87dbadc0d8e498e51efc3d8bf08872f9bad71c) · [etherscan.io](https://etherscan.io/tx/0xf43f4a35246806434d55648e4fd1a80c217cbcfe09c40731af67af33f90a0f34) · [bscscan.com](https://bscscan.com/tx/0xce2416a9c4eb56ef67762d610c71e93aae004a8d81fdc5c3e4a081f1cd6857cf) · [hyperevmscan.io](https://hyperevmscan.io/tx/0xef46196fba418b720e1c63261251dc5dd1d6b5dbb9c6910ec60ecabe743e0edf) · [solscan.io](https://solscan.io/tx/3DQCyZ32NwG8MLmJwWWxtQqZDUT9EVxWNGBfsP652D66PKefakNQnCHYX3gDEhU21r4zwunM3Kpk1WhqbeDH4hhU)
```
2026-12-23 https://www.blockchain.com/explorer/transactions/btc/5560f90095a43b2d598d8b5fed87dbadc0d8e498e51efc3d8bf08872f9bad71c
2026-12-23 https://etherscan.io/tx/0xf43f4a35246806434d55648e4fd1a80c217cbcfe09c40731af67af33f90a0f34
2026-12-23 https://bscscan.com/tx/0xce2416a9c4eb56ef67762d610c71e93aae004a8d81fdc5c3e4a081f1cd6857cf
2026-12-23 https://hyperevmscan.io/tx/0xef46196fba418b720e1c63261251dc5dd1d6b5dbb9c6910ec60ecabe743e0edf
2026-12-23 https://solscan.io/tx/3DQCyZ32NwG8MLmJwWWxtQqZDUT9EVxWNGBfsP652D66PKefakNQnCHYX3gDEhU21r4zwunM3Kpk1WhqbeDH4hhU
```

- Bitcoin (blockchain.com, mempool.space, blockstream.info), Solana (solscan.io, explorer.solana.com), Tron (tronscan.org)
- Ethereum (etherscan.io, blockchain.com), BNB Chain (bscscan.com), HyperEVM (hyperevmscan.io), Base (basescan.org), Arbitrum (arbiscan.io), Optimism (optimistic.etherscan.io), Polygon (polygonscan.com), Avalanche (snowtrace.io, snowscan.xyz), Gnosis (gnosisscan.io), Linea (lineascan.build), Scroll (scrollscan.com), Mantle (mantlescan.xyz), Sonic (sonicscan.org)

### Archives and other sites

**Wayback Machine captures:** the archived link's own line when it is dated from the link alone (X, LinkedIn… posts, GitHub, Wikipedia…), else the archived page's date and the capture link, else the month of the link's first capture in parentheses (the page existed then)

Sources: [web.archive.org/web/20170319021736/http://dood.al/pinktrombone/](https://web.archive.org/web/20170319021736/http://dood.al/pinktrombone/) · [web.archive.org/web/20241231005116/blog.google/technology/ai/google-gemini-ai/](https://web.archive.org/web/20241231005116/https://blog.google/technology/ai/google-gemini-ai/)
```
(2017-03) https://web.archive.org/web/20170319021736/http://dood.al/pinktrombone/
2023-12-06 Introducing Gemini： our largest and most capable AI model https://web.archive.org/web/20241231005116/https://blog.google/technology/ai/google-gemini-ai/
```

**Claude artifacts (published):** date of the current version (the page has no creation date) and the artifact's title, also when the artifact is opened inside the claude.ai app

Source: [claude.ai/artifact/DCyB4bdC8dpwG6JTozTGeK](https://claude.ai/artifact/DCyB4bdC8dpwG6JTozTGeK)
```
2026-11-14 Interactive Fractal Tilings https://claude.ai/artifact/DCyB4bdC8dpwG6JTozTGeK
```

**itch.io games:** date published (the "More information" table), else the last update

Source: [coolcream.itch.io/cross-plane](https://coolcream.itch.io/cross-plane)
```
2026-12-25 https://coolcream.itch.io/cross-plane
```

**Pages without a date of their own:** the day written in the link, else when the page's file was last put online (its Last-Modified), to the day on GitHub Pages, to the month elsewhere

Sources: [play.tesana.ai/game-20261217-1645730e/](https://play.tesana.ai/game-20261217-1645730e/) · [mrdoob.github.io/three-quake/](https://mrdoob.github.io/three-quake/) · [oskarstalberg.com/Townscaper/](https://oskarstalberg.com/Townscaper/)
```
2026-12-17 https://play.tesana.ai/game-20261217-1645730e/
2026-08-14 https://mrdoob.github.io/three-quake/
2021-12-xx https://oskarstalberg.com/Townscaper/
```

**F-Droid apps:** date added to F-Droid (the pages only show their last versions' dates)

Source: [f-droid.org/packages/de.schildbach.wallet/](https://f-droid.org/packages/de.schildbach.wallet/)
```
Android 2012-02-27 https://f-droid.org/packages/de.schildbach.wallet/
```

**Desmos graphs:** creation date of the graph's link (each save makes a new one) and its title

Source: [www.desmos.com/calculator/cq17lqjgb7](https://www.desmos.com/calculator/cq17lqjgb7)
```
2026-09-10 automata on a trefoil knot https://www.desmos.com/calculator/cq17lqjgb7
```

**GrabCAD models:** upload date, as the page's "Uploaded:" shows it; title only when its words are not in the link

Source: [grabcad.com/library/klein-bottle-24](https://grabcad.com/library/klein-bottle-24)
```
2022-07-08 https://grabcad.com/library/klein-bottle-24
```

**Wolfram Demonstrations:** publication date (the citation's "Published:"); title only when its words are not in the link

Source: [demonstrations.wolfram.com/TheKleinBottle](https://demonstrations.wolfram.com/TheKleinBottle/)
```
2019-09-13 https://demonstrations.wolfram.com/TheKleinBottle/
```

**3D Warehouse models:** upload date, author and title, like Sketchfab

Source: [3dwarehouse.sketchup.com/model/6f28815071193438faa1eaf488f2666a/Klein-Bottle](https://3dwarehouse.sketchup.com/model/6f28815071193438faa1eaf488f2666a/Klein-Bottle?hl=en)
```
2010-01-31 @Jim H. - Klein Bottle https://3dwarehouse.sketchup.com/model/6f28815071193438faa1eaf488f2666a/Klein-Bottle
```

**Poly Pizza models:** upload date, creator and title, like Sketchfab

Source: [poly.pizza/m/aIpJchqtRTg](https://poly.pizza/m/aIpJchqtRTg)
```
2019-08-15 @Scott Marshall - SM, EIffel Tower https://poly.pizza/m/aIpJchqtRTg
```

**Roblox games:** creation date

Source: [roblox.com/games/18661006281](https://www.roblox.com/games/18661006281/Marble-Speedrun)
```
2024-07-26 https://www.roblox.com/games/18661006281/Marble-Speedrun
```

**PromptBase prompts:** the day it was added to the store, seller and title, like Sketchfab

```
2026-12-09 @victorkhouri - 25d Cute Bomberman Game Builder https://promptbase.com/prompt/25d-cute-bomberman-game-builder
```

**p5.js Editor sketches:** creation date, author and name, like Sketchfab

Source: [editor.p5js.org/KMoerman/sketches/pQRr_U8MJ](https://editor.p5js.org/KMoerman/sketches/pQRr_U8MJ)
```
2026-12-04 @KMoerman - Rotating Torus https://editor.p5js.org/KMoerman/sketches/pQRr_U8MJ
```

**OpenGame games:** date, author's handle and name, like Sketchfab

Source: [opengame.io/g/5j3ym6meih](https://opengame.io/g/5j3ym6meih)
```
2026-11-30 @ball-zee - A Journey https://opengame.io/g/5j3ym6meih
```

**Dwitter dweets:** date, author and the author's comment, like Sketchfab; DweetView links give the dweet's link

Source: [www.dwitter.net/d/34154](https://www.dwitter.net/d/34154)
```
2025-07-24 @KilledByAPixel - When the chips are down. 🃏 https://www.dwitter.net/d/34154
```

**French medicines database (Base de données publique des médicaments):** marketing authorization date and the medicine's name

Source: [base-donnees-publique.medicaments.gouv.fr/medicament/68269288/extrait](https://base-donnees-publique.medicaments.gouv.fr/medicament/68269288/extrait)
```
1992-06-04 TARDYFERON 80 mg, comprimé pelliculé https://base-donnees-publique.medicaments.gouv.fr/medicament/68269288/extrait
```

**Sketchfab models:** publication date, author's username and model name, like YouTube

Source: [sketchfab.com/3d-models/globe-59af1994b3224c0893729fec19eb4438](https://sketchfab.com/3d-models/globe-59af1994b3224c0893729fec19eb4438)
```
2020-09-22 @glowbox3d - Globe https://sketchfab.com/3d-models/globe-59af1994b3224c0893729fec19eb4438
```

**patch.gg projects:** creation date of the project and its link

Source: [patch.gg/blendi/coloured-pencil](https://patch.gg/blendi/coloured-pencil)
```
2026-11-12 https://patch.gg/blendi/coloured-pencil
```

**Printables models:** first publication date (not the last republication) and model link

Source: [www.printables.com/model/99861-klein-bottle](https://www.printables.com/model/99861-klein-bottle)
```
2021-12-21 @muckmed_193993 - Klein Bottle https://www.printables.com/model/99861-klein-bottle
```

**iCloud shared shortcuts:** creation date and shortcut name (the link only has the ID)

Source: [www.icloud.com/shortcuts/ab1ded25b53442968da40a1dd677b2a1](https://www.icloud.com/shortcuts/ab1ded25b53442968da40a1dd677b2a1)
```
2025-12-15 Remove Tracking From URL https://www.icloud.com/shortcuts/ab1ded25b53442968da40a1dd677b2a1
```

**Have I Been Pwned breaches:** month the breach occurred, then the day it was added to HIBP in parentheses

Source: [haveibeenpwned.com/Breach/ARTE](https://haveibeenpwned.com/Breach/ARTE)
```
2026-11-xx (2026-12-02) https://haveibeenpwned.com/Breach/ARTE
```

**Apple user guides:** no date on the page, so the month they were read, in parentheses (the format of every date read), and the link without the locale

Source: [support.apple.com/en-us/guide/watch/apd521a8a902/watchos](https://support.apple.com/en-us/guide/watch/apd521a8a902/watchos)
```
(2026-11) https://support.apple.com/guide/watch/restart-applewatch-apd521a8a902/watchos
```

**Any other page (news articles, blogs…):** publish date from the page metadata, else a date shown on the page (`<time>`, "Publié le 14.11.2021", "Posted by Terry on May 14, 2013"…), and link

Sources: [www.leparisien.fr/seine-saint-denis-93/soupconnee-davoir-ecrit-son-devoir-avec-une-ia-une-etudiante-exclue-de-luniversite-sorbonne-paris-nord-4NEZKAEZDJGRDA4BPS5GTNIVNM.php](https://www.leparisien.fr/seine-saint-denis-93/soupconnee-davoir-ecrit-son-devoir-avec-une-ia-une-etudiante-exclue-de-luniversite-sorbonne-paris-nord-4NEZKAEZDJGRDA4BPS5GTNIVNM.php) · [www.freeindiegam.es/2013/05/doodal-pishtaco/](https://www.freeindiegam.es/2013/05/doodal-pishtaco/)
```
2026-09-30 https://www.leparisien.fr/seine-saint-denis-93/soupconnee-davoir-ecrit-son-devoir-avec-une-ia-une-etudiante-exclue-de-luniversite-sorbonne-paris-nord-4NEZKAEZDJGRDA4BPS5GTNIVNM.php
2013-05-14 https://www.freeindiegam.es/2013/05/doodal-pishtaco/
```

When the link doesn't carry the title (fewer than half of the title's words appear in it), the title is added, made file name safe like on YouTube. Scientific journals' `citation_*` and Dublin Core dates are read too:

Source: [www.nature.com/articles/s41598-025-97652-6](https://www.nature.com/articles/s41598-025-97652-6)
```
2025-06-03 AI tutoring outperforms in-class active learning： an RCT introducing a novel research-based design in an authentic educational setting https://www.nature.com/articles/s41598-025-97652-6
```

On YouTube, Google Play, Reddit, Hacker News, PubMed, arXiv, Amazon, SoundCloud, Pouët, Suno, Shadertoy, iCloud shortcuts, Medium publications, Printables, GitHub releases, Crunchbase, PyPI, Have I Been Pwned, Y Combinator companies, ScienceDirect Topics, Sony news and NIDCD, `?` replaces a date that can't be found. On other pages without a publish date, the last update shown (`2024-01-26 https://sites.google.com/view/flowlenia/`, a Google Sites page), else the month the page was read, in parentheses: `(2026-10) https://www.tuya.com/product/app-management/all-in-one-app`.

## Install

1. Download the zip from the [latest release](../../releases/latest) and unzip it
2. Open `chrome://extensions` and turn on **Developer mode**
3. Click **Load unpacked** and select the unzipped folder

## Clean Link shortcut (iPhone, iPad, Mac)

[`shortcut/Clean Link.shortcut`](shortcut/Clean%20Link.shortcut) cleans the links in the clipboard, without the date: run it and the clipboard holds the clean text. Add it from iCloud: https://www.icloud.com/shortcuts/454decdd52a6409792a0d28ecc2e84fc

```
https://x.com/Parlons_Cyber/status/2115345322289570046?a=kGeGtTmLpX3NrwK3rv0&s=20  →  https://x.com/Parlons_Cyber/status/2115345322289570046
https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc&t=83                           →  https://youtu.be/dQw4w9WgXcQ?t=83
https://www.amazon.fr/Some-Product/dp/B0ABCDEFGH/ref=sr_1_1?crid=X                →  https://www.amazon.fr/dp/B0ABCDEFGH
https://example.com/?utm_source=nl&id=5&srsltid=AfmBOo&page=2#section             →  https://example.com/?id=5&page=2#section
https://fr.wikipedia.org/wiki/%C3%89cole_normale_sup%C3%A9rieure_(Paris)          →  https://fr.wikipedia.org/wiki/École_normale_supérieure_(Paris)
```

X posts, YouTube videos (start time kept), Google Play apps, Amazon products, Reddit and LinkedIn posts get the link built from their ID; other links lose the extension's tracking parameters and keep everything else. The script is [`shortcut/clean-link.js`](shortcut/clean-link.js); `python3 tools/make_shortcut.py` builds and signs the shortcut with the extension's own tracking list and link decoding.

## Versions

| Version | Date | Built with | Changes |
|---|---|---|---|
| 2.105.0 | 2026-12-31 | Claude Code (Claude Opus 5.6) | Roblox games: creation date (`2024-07-26 https://www.roblox.com/games/18661006281/Marble-Speedrun`) |
| 2.104.0 | 2026-12-25 | Claude Code (Claude Opus 5.6) | Pages without a date: the day written in the link (`2026-12-17 https://play.tesana.ai/game-20261217-1645730e/`), else the month their file was last put online, on any site (`2021-12-xx https://oskarstalberg.com/Townscaper/`), to the day on GitHub Pages, own domains too; no more false dates on Vercel, whose Last-Modified is its cache's; itch.io games: date published, else updated |
| 2.103.0 | 2026-12-23 | Claude Code (Claude Opus 5.6) | ResearchGate figures: the month of their publication (`2024-06-xx https://www.researchgate.net/figure/World-heat-map-illustrating-sea-surface-temperature-distribution-for-the-year-2023_fig3_381203002`) |
| 2.102.0 | 2026-12-23 | Claude Code (Claude Opus 5.6) | Blockchain transactions, dated by their block in UTC: Bitcoin, Ethereum, BNB Chain, Solana, Tron, HyperEVM, Base, Arbitrum, Optimism, Polygon, Avalanche, Gnosis, Linea, Scroll, Mantle, Sonic (`2015-08-07 https://etherscan.io/tx/0x5c504ed432cb51138bcf09aa5e8a410dd4a1e204ef84bfed1be16dfba1b22060`) |
| 2.101.0 | 2026-12-12 | Claude Code (Claude Opus 5.5) | Poly Pizza models: upload date, creator and title (`2019-08-15 @Scott Marshall - SM, EIffel Tower https://poly.pizza/m/aIpJchqtRTg`, the date read before) |
| 2.100.1 | 2026-12-12 | Claude Code (Claude Opus 5.5) | LinkedIn company pages: founding years before 1900 (`1891-xx-xx https://www.linkedin.com/company/l-usine-nouvelle/about/`, `?` before) |
| 2.100.0 | 2026-12-09 | Claude Code (Claude Opus 5.5) | PromptBase prompts: date added, seller and title (`2026-12-09 @victorkhouri - 25d Cute Bomberman Game Builder https://promptbase.com/prompt/25d-cute-bomberman-game-builder`) |
| 2.99.0 | 2026-12-09 | Claude Code (Claude Opus 5.5) | three.js examples: the first commit of the example's file (`2022-09-23 https://threejs.org/examples/#webgl_animation_skinning_ik`) |
| 2.98.0 | 2026-12-09 | Claude Code (Claude Opus 5.5) | twigl shaders: the date read from the shared link's key (`2023-03-04 https://twigl.app/?ss=-NPivuXkgj-je0DIXAPx`) |
| 2.97.0 | 2026-12-09 | Claude Code (Claude Opus 5.5) | Facebook group comments: the comment's date and author, link with its `comment_id` (`2026-12-09 @Noel Cdz https://www.facebook.com/groups/NouvellesMachoires/posts/2433447673856915/?comment_id=2433559863845696`) |
| 2.96.0 | 2026-12-09 | Claude Code (Claude Opus 5.5) | Facebook group posts: date and author (`2026-12-09 @Vincent Bounce https://www.facebook.com/groups/NouvellesMachoires/posts/2433447673856915/`) |
| 2.95.0 | 2026-12-08 | Claude Code (Claude Opus 5.5) | OEIS sequences: the author's date and the name (`1998-05-15 Numbers k such that … https://oeis.org/A032799`) |
| 2.94.0 | 2026-12-07 | Claude Code (Claude Opus 5.5) | GitHub repositories: `GitHub[owner／repo]` tag after the link, like YouTube's `YT[ID]` (`2026-09-10 https://github.com/KilledByAPixel/SP13KTRA GitHub[KilledByAPixel／SP13KTRA]`) |
| 2.93.0 | 2026-12-04 | Claude Code (Claude Opus 5.5) | p5.js Editor sketches: creation date, author and name, like Sketchfab (`2026-12-04 @KMoerman - Rotating Torus https://editor.p5js.org/KMoerman/sketches/pQRr_U8MJ`) |
| 2.92.0 | 2026-12-02 | Claude Code (Claude Opus 5.5) | Have I Been Pwned breaches: month the breach occurred, then the day added to HIBP in parentheses (`2026-11-xx (2026-12-02) https://haveibeenpwned.com/Breach/ARTE`) |
| 2.91.1 | 2026-12-01 | Claude Code (Claude Opus 5.5) | patch.gg game pages (`patch.gg/games/<user>/<project>`) give their project's creation date (`2026-11-14 https://patch.gg/games/blendi/small-magic`; `? https://patch.gg/games/blendi` before) |
| 2.91.0 | 2026-12-01 | Claude Code (Claude Opus 5.5) | OpenGame games: date, author's handle and name, like Sketchfab (`2026-11-30 @ball-zee - A Journey https://opengame.io/g/5j3ym6meih`) |
| 2.90.0 | 2026-11-29 | Claude Code (Claude Opus 5.5) | DweetView links give their Dwitter dweet's line (`2026-11-26 @taupelink https://www.dwitter.net/d/36745` for `killedbyapixel.github.io/DweetView/?d=36745`); dweets are read from the API, without page access |
| 2.89.0 | 2026-11-25 | Claude Code (Claude Opus 5.5) | Dwitter dweets: date, author and the author's comment (`2025-07-24 @KilledByAPixel - When the chips are down. 🃏 https://www.dwitter.net/d/34154`) |
| 2.88.1 | 2026-11-25 | Claude Code (Claude Opus 5.5) | JSON-LD dates are read from the page's own items, not from the reviews they hold (fisherpaykel.com products gave the newest review's day: now `(2026-11)`, the date read) |
| 2.88.0 | 2026-11-24 | Claude Code (Claude Opus 5.5) | Visual Studio Marketplace: first release and product (`VS Code ext 2020-02-11 https://marketplace.visualstudio.com/items?itemName=rvest.vs-code-prettier-eslint`); the last update, read day first, came before |
| 2.87.0 | 2026-11-24 | Claude Code (Claude Opus 5.5) | YouTube videos: `YT[ID]` after the link (`… https://youtu.be/IyYsJNstc2Q YT[IyYsJNstc2Q]`); X posts: `𝕏[user／id]` after the link (`2026-11-23 https://x.com/matheorems/status/2125085909871899114 𝕏[matheorems／2125085909871899114]`) |
| 2.86.0 | 2026-11-23 | Claude Code (Claude Opus 5.5) | GitHub users and organizations: account creation date (`2014-04-08 https://github.com/leanprover`) |
| 2.85.0 | 2026-11-22 | Claude Code (Claude Opus 5.5) | Printables models: `@handle - name` like Sketchfab (`2021-12-21 @muckmed_193993 - Klein Bottle https://www.printables.com/model/99861-klein-bottle`) |
| 2.84.0 | 2026-11-22 | Claude Code (Claude Opus 5.5) | 3D Warehouse models: upload date, author and title (`2010-01-31 @Jim H. - Klein Bottle https://3dwarehouse.sketchup.com/model/6f28815071193438faa1eaf488f2666a/Klein-Bottle`); `hl` (interface language) removed from links, in the extension and the Clean Link shortcut |
| 2.83.0 | 2026-11-22 | Claude Code (Claude Opus 5.5) | French medicines database: marketing authorization date and name (`1992-06-04 TARDYFERON 80 mg, comprimé pelliculé https://base-donnees-publique.medicaments.gouv.fr/medicament/68269288/extrait`); the page's last update (2026-11-03) came before |
| 2.82.0 | 2026-11-22 | Claude Code (Claude Opus 5.5) | Wolfram Demonstrations: publication date (`2019-09-13 https://demonstrations.wolfram.com/TheKleinBottle/`) |
| 2.81.0 | 2026-11-22 | Claude Code (Claude Opus 5.5) | GrabCAD models: upload date (`2022-07-08 https://grabcad.com/library/klein-bottle-24`) |
| 2.80.0 | 2026-11-21 | Claude Code (Claude Opus 5.5) | Links: escaped apostrophes, letters, digits and `-._~` are written plainly (`https://en.wikipedia.org/wiki/Boy's_surface`), in the extension and the Clean Link shortcut |
| 2.79.0 | 2026-11-21 | Claude Code (Claude Opus 5.5) | Desmos graphs: creation date and title (`2026-09-10 automata on a trefoil knot https://www.desmos.com/calculator/cq17lqjgb7`) |
| 2.78.0 | 2026-11-20 | Claude Code (Claude Opus 5.5) | Sketchfab models: `YYYY-MM-DD @<user> - <name> <link>` from the public API (`2020-09-22 @glowbox3d - Globe https://sketchfab.com/3d-models/globe-…`) |
| 2.77.0 | 2026-11-19 | Claude Code (Claude Opus 5.5) | F-Droid apps: date added to F-Droid, read by ranges from the repository index (`Android 2012-02-27 https://f-droid.org/packages/de.schildbach.wallet/`) |
| 2.76.0 | 2026-11-19 | Claude Code (Claude Opus 5.5) | Google Play captures from 2019-2021: the release date written in the page data (`Android 2011-03-10 …/20200506190729/…?id=de.schildbach.wallet`) |
| 2.75.0 | 2026-11-19 | Claude Code (Claude Opus 5.5) | Google Play captures from before 2013: the oldest review date shown when older than the first capture (`Android 2011-08-11 …?id=de.schildbach.wallet`) |
| 2.74.0 | 2026-11-19 | Claude Code (Claude Opus 5.5) | Google Play captures without a release date: the month of the first capture, Android Market address included (`Android (2012-02) …?id=de.schildbach.wallet`); bitcointalk.org topics: the first post's date (`2011-03-11 Bitcoin Wallet for Android …topic=4384.0`) |
| 2.73.0 | 2026-11-17 | Claude Code (Claude Opus 5.5) | Apps on Vercel and GitHub Pages without a date: the last deployment, from the page's Last-Modified (`2026-11-14 Waldo Stripes Soft https://waldo-stripes-soft.vercel.app/`) |
| 2.72.0 | 2026-11-16 | Claude Code (Claude Opus 5.5) | Claude artifacts opened inside the claude.ai app (sidebar view): read from the app's same-origin artifact viewer frame |
| 2.71.1 | 2026-11-16 | Claude Code (Claude Opus 5.5) | Generic reader: the last-update times (Claude artifacts, Google Sites) no longer fail (a helper was used before its definition) |
| 2.71.0 | 2026-11-16 | Claude Code (Claude Opus 5.5) | Claude artifacts: date of the current version and the artifact's title (`2026-11-14 Interactive Fractal Tilings https://claude.ai/artifact/…`) |
| 2.70.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | YouTube videos: a trailing ` | <channel>` in the title is dropped (`… Whole-Body RL [NL65Awuv8gU]`) |
| 2.69.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | patch.gg projects: creation date (`2026-11-12 https://patch.gg/blendi/coloured-pencil`) |
| 2.68.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | One date rule everywhere: exact times are dated in Pacific Time, the same for everyone wherever they copy (they were in the viewer's time zone, UTC or PT depending on the site); dates written without a time zone are copied as written. Sony press releases: title from the release's heading again |
| 2.67.2 | 2026-11-13 | Claude Code (Claude Opus 5.5) | Google Play: the release date as the store shows it, California's, not UTC (`Android 2020-10-07 https://play.google.com/store/apps/details?id=com.lego.retail.mindstorms`, released 2020-10-08 05:47 UTC) |
| 2.67.1 | 2026-11-13 | Claude Code (Claude Opus 5.5) | App Store: recent Wayback captures read in their raw form, and the release date from the version history when Apple's lookup has none (`macOS-iOS-iPadOS 2020-10-08 https://web.archive.org/web/20260917050845/https://apps.apple.com/us/app/lego-mindstorms-inventor/id1515448947`) |
| 2.67.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | Google Play: Wayback captures of app pages give the release date too (`Android 2020-10-07 https://web.archive.org/web/20250830144254/https://play.google.com/store/apps/details?id=com.lego.retail.mindstorms&hl=en_US`) |
| 2.66.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | App Store: Wayback captures of app pages give the platforms and release date too, also from the pre-2025 page layout (`iOS-iPadOS 2015-05-30 https://web.archive.org/web/20240329184808/https://apps.apple.com/us/app/xkcd-open-source/id995811425`) |
| 2.65.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | Short links: Instagram profiles and `/p/` posts on instagr.am, amazon.com products on amzn.com (reels and the other Amazon sites have no short host that keeps the path) |
| 2.64.0 | 2026-11-13 | Claude Code (Claude Opus 5.5) | Facebook pages and profiles: short link on fb.com (`2020-03-10 https://fb.com/relayfinancial`) |
| 2.63.2 | 2026-11-10 | Claude Code (Claude Opus 5.5) | YouTube videos: `?` when the player has no date (YouTube's bot check), instead of an empty date |
| 2.63.1 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Quora questions removed: Cloudflare blocks the background read of the question's log, so the date read stays |
| 2.63.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Google Groups threads (first message's date and subject) and Quora questions (date asked, from the question's log) |
| 2.62.1 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Wikis: the article link is built from the wiki's settings, so LifeWiki's info page gives it too (`…&action=info` → `2009-05-14 https://conwaylife.com/wiki/OTCA_metapixel`) |
| 2.62.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Wikis: Fandom article links from history pages; Lemmy comment links give their post's date and link (`lemmy.ml/comment/28913983` → `2026-11-09 … https://lemmy.ml/post/55101879`) |
| 2.61.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Wikis on MediaWiki (LifeWiki, Arch Wiki, Minecraft Wiki…): creation date from the wiki's API and the article link, also from history and info pages (`2010-09-17 https://wiki.archlinux.org/title/Systemd`) |
| 2.60.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Forum threads: FluxBB, Discuz! and ProBoards (first post's date), first page of Vanilla, ProBoards, Discuz! and FluxBB threads from later pages or post links |
| 2.59.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Lemmy posts on any server: publication date from the server's API (`2026-11-09 … https://lemmy.world/post/54180129`); Flarum and Stack Exchange already gave theirs |
| 2.58.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Forum threads: vBulletin 3 and 4 (first post's date, first page from later pages), "Today" and "Yesterday" dates |
| 2.57.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Forum threads: on a later page, or a link to a later post, the first page is read: the initial post's date and the thread's link (`…/index.php?topic=33260.20` → `2013-05-05 Doodal, doodling with portals https://forums.tigsource.com/index.php?topic=33260.0`) |
| 2.56.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Forum threads: first post's date on MyBB and SMF (`2013-05-05 Doodal, doodling with portals https://forums.tigsource.com/index.php?topic=33260.0`); phpBB 3, XenForo, Invision, Discourse and NodeBB already gave it |
| 2.55.1 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Instagram profiles: link without the final slash (`https://www.instagram.com/relayfinancial`) |
| 2.55.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Instagram profiles: month joined from "About this account" when signed in (`2022-04-xx https://www.instagram.com/relayfinancial/`) |
| 2.54.1 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Facebook: the creation date also when signed in (Page transparency is read from the signed-out page) |
| 2.54.0 | 2026-11-10 | Claude Code (Claude Opus 5.5) | Facebook pages and profiles: creation date from Page transparency, no title (`2020-03-10 https://www.facebook.com/relayfinancial`) |
| 2.53.0 | 2026-11-09 | Claude Code (Claude Opus 5.5) | Medium publications: date of the first post (`2018-01-25 https://medium.com/doctolib/`) |
| 2.52.0 | 2026-11-08 | Claude Code (Claude Opus 5.5) | GitHub repositories: the first commit's date when older than the repository (`2026-10-21 https://github.com/MithrilMan/voice-workshop`, `2005-04-17 https://github.com/torvalds/linux`) |
| 2.51.0 | 2026-11-08 | Claude Code (Claude Opus 5.5) | LinkedIn company pages: the same line on every tab, with the About tab's link; signed in, the founding year is read from the About tab (`2000-xx-xx https://www.linkedin.com/company/interencheres/about/`) |
| 2.50.2 | 2026-11-08 | Claude Code (Claude Opus 5.5) | Instagram profiles: the date read and the profile link, without the page title (`(2026-11) https://www.instagram.com/interencheres/`) |
| 2.50.1 | 2026-11-08 | Claude Code (Claude Opus 5.5) | Pages that write "Posted by <author> on May 14, 2013" (WordPress themes): that date (`2013-05-14 https://www.freeindiegam.es/2013/05/doodal-pishtaco/`) |
| 2.50.0 | 2026-11-08 | Claude Code (Claude Opus 5.5) | Wayback Machine captures: the archived link's line, else the archived page's date, else the month of the first capture (`(2017-03) https://web.archive.org/web/20170319021736/http://dood.al/pinktrombone/`) |
| 2.49.0 | 2026-11-08 | Claude Code (Claude Opus 5.5) | YouTube videos: `[video ID]` before the link (`… [L8km_swzsq0] https://youtu.be/L8km_swzsq0`) |
| 2.48.0 | 2026-11-07 | Claude Code (Claude Opus 5.5) | Printables models: `date link` with the first publication date (`2021-12-21 https://www.printables.com/model/99861-klein-bottle`) |
| 2.47.1 | 2026-11-04 | Claude Code (Claude Opus 5.5) | Amazon: a variant without a name in its link gets its parent product's name (`/-/en/TONGOU-SY1-WIFI-Smart-Switch/dp/B0D5D4LZDN/`) |
| 2.47.0 | 2026-11-04 | Claude Code (Claude Opus 5.5) | Pages without date tags: the first text that is only a date (`<p>October 27, 2026</p>` on the Google Research blog) |
| 2.46.0 | 2026-11-03 | Claude Code (Claude Opus 5.5) | NIDCD health pages (publication month and title); article tags as "2024 Oct 3" (PMC), partial publication dates (`2011-xx-xx`) before update dates |
| 2.45.0 | 2026-11-03 | Claude Code (Claude Opus 5.5) | arXiv: ar5iv pages too, HTML versions give the PDF link, title math in Unicode (`a³b²`); date and title from the paper's DOI record (DataCite) |
| 2.44.0 | 2026-11-03 | Claude Code (Claude Opus 5.5) | arXiv papers: first version's date and the abstract page's title, also on the PDF; titles keep no line breaks |
| 2.43.1 | 2026-11-02 | Claude Code (Claude Opus 5.5) | Amazon: price only in the site's own currency, never a converted one |
| 2.43.0 | 2026-11-02 | Claude Code (Claude Opus 5.5) | Amazon: the price shown, after the month read (`(2026-11) €39.99`; currency code without a symbol: `AED39.99`) |
| 2.42.0 | 2026-11-01 | Claude Code (Claude Opus 5.5) | Pages without a publication date: modification metadata (`article:modified_time`, `og:updated_time`, `dateModified`) and "Last modified", "Dernière mise à jour", year-first dates ("Last updated 2026-10-29") before the month read |
| 2.41.0 | 2026-11-01 | Claude Code (Claude Opus 5.5) | Pages without a publication date: the last update shown ("Updated 11 January 2026", "Mis à jour le…") or a Google Sites page's last publication, before the month read |
| 2.40.0 | 2026-11-01 | Claude Code (Claude Opus 5.5) | Microsoft Store: app type, `Windows (UWP)` or `Windows (Win32)`; `XP…` product links (14 characters) no longer cut |
| 2.39.0 | 2026-10-31 | Claude Code (Claude Opus 5.5) | Pages without a date: the month read, `(YYYY-MM) link`, instead of ✗; titles made of short words only ("All in One App") are matched against the link too |
| 2.38.2 | 2026-10-31 | Claude Code (Claude Opus 5.5) | Amazon: a variant whose canonical link names another product keeps its own link, with the product name |
| 2.38.1 | 2026-10-31 | Claude Code (Claude Opus 5.5) | App Store: a non-native Mac or Vision Pro platform (iPhone/iPad app) in parentheses, `(macOS)-iPadOS` |
| 2.38.0 | 2026-10-30 | Claude Code (Claude Opus 5.5) | LinkedIn company pages: `YYYY-xx-xx link` with the founding year |
| 2.37.0 | 2026-10-30 | Claude Code (Claude Opus 5.5) | Crunchbase organizations: founding date to the day, month (`YYYY-MM-xx`) or year (`YYYY-xx-xx`) Crunchbase knows |
| 2.36.1 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Dates read (pages with no date of their own) are written `(YYYY-MM)` |
| 2.36.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Apple user guides: `YYYY-MM-xx link`, the month read, link without the locale |
| 2.35.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Edge and Firefox add-ons, Steam, Meta Quest, Microsoft Store and Flathub apps: `platform date link`; GitLab projects, issues, merge requests and commits like GitHub |
| 2.34.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | YouTube channels (date joined), Mastodon posts (from the ID), GitHub repositories, issues, pull requests and commits, Wikipedia articles, npm packages (public APIs) |
| 2.33.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | GitHub releases: `date link` with the publication date |
| 2.32.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Instagram posts: `date @user link`, the creator from the post page's `og:url` |
| 2.31.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | TikTok videos, Instagram and Threads posts, Bluesky posts: `date link`, dated by their ID |
| 2.30.2 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Clean Link shortcut: links copied on iOS (URL items) are cleaned instead of being replaced by their page's HTML |
| 2.30.1 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Clean Link shortcut: now changes the clipboard (the web page step got its URL in a form it ignored), without a trailing line break |
| 2.30.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Clean Link shortcut for iPhone, iPad and Mac: cleans the links in the clipboard with the extension's rules |
| 2.29.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Other pages without a canonical link: more tracking parameters removed (Matomo, Piwik, HubSpot, Google `gbraid`/`wbraid`/`gad_source`/`srsltid`, Microsoft, Instagram, TikTok, X, LinkedIn, Yandex, Mailchimp, Marketo…) |
| 2.28.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Links shown with their Unicode characters, as in the address bar (`clean-link-—-copy`, not `clean-link-%E2%80%94-copy`) |
| 2.27.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | Chrome Web Store extensions: `Chrome ext date link`, date from Chrome-Stats; the line is copied through an offscreen document (works on Store pages, which no extension may script) |
| 2.26.0 | 2026-10-29 | Claude Code (Claude Opus 5.5) | iCloud shared shortcuts: `date name link` with the creation date |
| 2.25.0 | 2026-10-28 | Claude Code (Claude Opus 5.5) | Other pages: also the date shown without label in the article's date element (ameli.fr: `<p class="date">12 août 2025</p>`) |
| 2.24.0 | 2026-10-28 | Claude Code (Claude Opus 5.5) | Google Play apps without a release date on Google Play: date from Chrome-Stats (new host permission: chrome-stats.com) before trying other regions |
| 2.23.0 | 2026-10-28 | Claude Code (Claude Opus 5.5) | Chrome-Stats pages: `date link`, no title |
| 2.22.0 | 2026-10-28 | Claude Code (Claude Opus 5.5) | App Store apps: `platforms date link`, first release date |
| 2.21.0 | 2026-10-27 | Claude Code (Claude Opus 5.5) | Reddit subreddits: `date link`, creation date |
| 2.20.0 | 2026-10-27 | Claude Code (Claude Opus 5.5) | X profiles: `YYYY-MM-xx link`, month joined |
| 2.19.0 | 2026-10-27 | Claude Code (Claude Opus 5.5) | SoundCloud tracks: `date link` |
| 2.18.0 | 2026-10-27 | Claude Code (Claude Opus 5.5) | Pouët productions: `date @group - name link` |
| 2.17.0 | 2026-10-26 | Claude Code (Claude Opus 5.5) | Suno songs: `date @artist - title link`, share link kept |
| 2.16.0 | 2026-10-25 | Claude Code (Claude Opus 5.5) | Shadertoy shaders: `date name link` |
| 2.15.0 | 2026-10-24 | Claude Code (Claude Opus 5.5) | PyPI projects: `date link` with the first release date |
| 2.14.0 | 2026-10-17 | Claude Code (Claude Opus 5.5) | Have I Been Pwned breach pages: `date link` with the date added to HIBP |
| 2.13.0 | 2026-10-17 | Claude Code (Claude Opus 5.5) | Y Combinator company pages: `2023-xx-xx link` with the founding year |
| 2.12.0 | 2026-10-16 | Claude Code (Claude Opus 5.5) | Pages without date metadata: date shown on the page (`<time>`, "Publié le…", "Published on…" in 5 languages) instead of ✗; site name after " \| " removed from titles |
| 2.11.0 | 2026-10-14 | Claude Code (Claude Opus 5.5) | PubMed articles: `date title link` (Epub date first) |
| 2.10.0 | 2026-10-13 | Claude Code (Claude Opus 5.5) | Hacker News posts and comments: `date title link` |
| 2.9.0 | 2026-10-13 | Claude Code (Claude Opus 5.5) | ScienceDirect Topics: `2022-xx-xx link`, year of the source the definition is based on |
| 2.8.1 | 2026-10-13 | Claude Code (Claude Opus 5.5) | Journals whose issue date is a month only (Nature Human Behaviour "2026/07") get their online date instead of ✗ |
| 2.8.0 | 2026-10-13 | Claude Code (Claude Opus 5.5) | Title added when the link doesn't carry it (Nature, Sony press releases…); journal `citation_*` / Dublin Core dates |
| 2.7.0 | 2026-10-12 | Claude Code (Claude Opus 5.5) | LinkedIn posts: `date link`, date read from the post ID (icon greyed out on other LinkedIn pages except Pulse articles) |
| 2.6.1 | 2026-10-12 | Claude Code (Claude Opus 5.5) | Amazon: products without a "Date First Available" get the date of the oldest review shown |
| 2.6.0 | 2026-10-12 | Claude Code (Claude Opus 5.5) | Amazon products: `date link` with the "Date First Available" (icon greyed out on other Amazon pages) |
| 2.5.0 | 2026-10-12 | Claude Code (Claude Opus 5.5) | X (Twitter) posts: `date link`, date read from the post ID (icon greyed out on other X pages) |
| 2.4.0 | 2026-10-09 | Claude Code (Claude Opus 5.5) | Sony news and press releases: `date link` |
| 2.3.0 | 2026-10-08 | Claude Code (Claude Opus 5.5) | Reddit posts: `date link` (icon greyed out on other Reddit pages) |
| 2.2.3 | 2026-10-08 | Claude Code (Claude Opus 5.5) | Google Play: release date found when signed in to Google; instant again (the US, French, British and Swiss pages are only fetched when the loaded page has no date) |
| 2.2.2 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Google Play: release date read from the US page first, then the French, British and Swiss ones |
| 2.2.1 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Google Play: release date found for apps whose page has none in some regions (e.g. France) |
| 2.2.0 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Pages without a publish date (other than YouTube and Google Play) are no longer copied as `? <link>`: the icon shows ✗ |
| 2.1.2 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Icon really greyed out on web pages with nothing to copy (Chrome kept disabled icons colored on sites reachable through activeTab) |
| 2.1.1 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Icon greyed out on YouTube pages other than videos and Google Play pages other than apps |
| 2.1.0 | 2026-10-07 | Claude Code (Claude Opus 5.5) | Icon (calendar + link), greyed out where there is nothing to copy; YouTube and Google Play pages other than videos and apps copied as regular pages |
| 2.0.0 | 2026-10-06 | Claude Code (Claude Opus 5.5) | Renamed Dated Link Copier; Google Play apps and any page with a publish date (Le Parisien…) |
| 1.1.0 | 2026-09-24 | Claude Code (Claude Opus 5.5) | Multiple channels for collaborations, file name safe characters |
| 1.0.0 | 2026-09-24 | Claude Code (Claude Opus 5.5) | First reliable version: injected on click, data read from the YouTube player, ✓/✗ badge |
| 0.3.0 | 2026-01-28 | Perplexity | Retries, date fallback, Shorts support |
| 0.2.0 | 2025-10-04 | Perplexity | First real copy: date, channel, title and short link |
| 0.1.0 | 2025-05-05 | Grok | Prototype |

Vibe coded: 0.1 with Grok, 0.2 and 0.3 with Perplexity, 1.0 and later with Claude Code (Claude Opus 5.5).

## License

[MIT](LICENSE)
