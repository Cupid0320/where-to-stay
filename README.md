<div align="center">

# 🚇 where-to-stay

Compare hotels by public transit time, guest reviews and price with a Claude Code and Codex skill.<br>
按行程选酒店，比较每家酒店到机场、车站和景点的交通时间、房价与住客评分。

**Which hotel would you pick for a 7:45 am bus from Shinjuku?**

In our five-night Tokyo example, staying in Asakusa saves **¥40,000** over Shinjuku.<br>
You leave **21 minutes earlier** for the Fuji bus, but get to your hotel **24 minutes faster** from Narita.

[**Try Tokyo in English**](https://cupid0320.github.io/where-to-stay/tokyo.html?lang=en) · [**中文体验：东京四家酒店怎么选**](https://cupid0320.github.io/where-to-stay/tokyo.html?lang=zh) · [Europe](https://cupid0320.github.io/where-to-stay/) · [Install](#install)

No sign-up. Drag the price slider and see which hotel wins.<br>
Sample rates and weekday afternoon travel times. Check morning departures before booking.

[View on skills.sh](https://skills.sh/cupid0320/where-to-stay/where-to-stay) · [How it scores](#how-it-scores) · Star this repo to save it for your next trip.

![where-to-stay demo: dragging the weight sliders re-ranks four Tokyo hotels, picking a hotel redraws its commute lines on the map, then the page switches to Chinese](assets/demo.gif)

</div>

---

## Try your own route mix

Change how often you visit each stop to compare total travel time. No install or account required.<br>
调整每个目的地的往返次数，看看住哪家酒店更省时间。无需安装。

| English | 中文 |
| --- | --- |
| [Tokyo](https://cupid0320.github.io/where-to-stay/stay-tokyo-en.html) | [东京](https://cupid0320.github.io/where-to-stay/stay-tokyo-zh.html) |
| [Barcelona](https://cupid0320.github.io/where-to-stay/stay-barcelona-en.html) | [巴塞罗那](https://cupid0320.github.io/where-to-stay/stay-barcelona-zh.html) |
| [Budapest](https://cupid0320.github.io/where-to-stay/stay-budapest-en.html) | [布达佩斯](https://cupid0320.github.io/where-to-stay/stay-budapest-zh.html) |
| [Vienna](https://cupid0320.github.io/where-to-stay/stay-vienna-en.html) | [维也纳](https://cupid0320.github.io/where-to-stay/stay-vienna-zh.html) |

## The problem

Every hotel says *"great location, close to everything."* Then you find out the "10 minutes to the centre" hotel needs two changes to reach the airport, the cheap one is a 62-minute ride from the fireworks you came for, and the station named after the beach is the one farthest from it.

You can work this out yourself: open Google Maps, type hotel → sight, note the minutes, repeat 40 times, put it in a spreadsheet, then cross-check Booking and Google reviews. **where-to-stay makes Claude do that for you** and hands back one page you can actually decide with.

## What you get

Tell Claude your trip and your shortlist (or let it propose one):

> *I'm in Barcelona 26–30 Sep. Arriving at BCN, coach to Tossa at 9am on Sunday, fireworks on Bogatell beach that night, Gaudí day on Monday. Compare Hotel Indigo Plaza España, ZT Golden, Exe Mitre and Hampton Fira.*

It researches, then builds a single HTML file with:

| | |
|---|---|
| 🏆 **Weighted ranking** | Transit · reviews · price, with sliders — care more about location? Drag it. |
| 🗺️ **Commute map** | Pick a hotel; coloured lines show the minutes to every stop on *your* itinerary. |
| ⏱️ **Door-to-door minutes** | Per hotel × destination, with the actual lines (`L3 → Diagonal, change to L5`) and a one-click Google Maps route. |
| ⭐ **What guests say** | Booking / Google / Tripadvisor scores, review counts, sub-scores, and one honest line of pros and cons. |
| 💶 **Time vs money** | *"Pay €228 more, save 2h04 on transit — €110 per hour saved."* Spots hotels that cost more **and** are slower. |
| ⏰ **When to leave** | "Sun: leave at **08:12** for the 9:00 coach." Computed per hotel from your fixed-time plans. |
| ⚠️ **Things that bite** | Checked for your dates: closed-on-Sunday markets, tickets that sell out, misleading station names. |
| ✏️ **Editable** | Type in the price you're seeing, fix a minute, add a hotel. Copy it back to Claude for round two. |

Multi-city trips become tabs. Every page has an **EN / 中文** switch. One self-contained file, no API keys, no account.

**Where it works:** any city with public transport — Tokyo, Seoul, London, Paris, New York, Bangkok, Lisbon, Hong Kong, Taipei, Mexico City… It's not built for mainland China (Google Maps has no transit routing there), and it will tell you so instead of guessing.

## Install

**Claude Code (plugin marketplace)**

```bash
/plugin marketplace add Cupid0320/where-to-stay
/plugin install where-to-stay@where-to-stay
```

**Any agent that reads skills** (Claude Code, Codex, Cursor, Gemini CLI… via [skills.sh](https://skills.sh))

```bash
npx skills add Cupid0320/where-to-stay
```

**Manual**

```bash
git clone https://github.com/Cupid0320/where-to-stay
cp -r where-to-stay/skills/where-to-stay ~/.claude/skills/
```

**Claude.ai / Claude Desktop:** download [`where-to-stay.zip`](https://github.com/Cupid0320/where-to-stay/releases/latest) and upload it under *Settings → Capabilities → Skills*.

Needs Node 18+ for the build step (Claude Code already has it). Web search makes it good; a browser tool (Claude in Chrome, Playwright MCP) makes it great — it can read Google Maps routes directly.

## Use it

Just talk about where to stay:

- *"Where should I stay in Tokyo for 5 nights? I'll do Asakusa, Shibuya, a day trip to Nikko, and fly out of Haneda."*
- *"Here are 4 Airbnbs in Lisbon, which one is best for getting around?"*
- *"Is the Hampton Fira in Barcelona a good location for the La Mercè fireworks?"*
- *"Find me somewhere in Seoul that's easy for both Hongdae and Gyeongbokgung."*

Already have a report? Click **"Copy this trip back to Claude"** at the bottom of the page, paste it, and say *"add these two hotels"* or *"I'm skipping Montserrat"*.

## How it scores

| Score | Rule |
|---|---|
| **Transit** | Each destination: 15 min → 100, 85 min → 0. Weighted by how much that stop matters (the airport you drag luggage to counts more than a maybe-museum). |
| **Reviews** | Booking/Google/Tripadvisor normalised; 7.2/10 → 0, 9.4/10 → 100, because hotel ratings cluster tightly. |
| **Price** | Cheapest per night = 100; others `100 × (cheapest / price)^1.6`. |
| **Overall** | Your slider weights. Default 50 / 30 / 20. |
| **Time vs money** | Σ minutes × number of times you make each trip, against the total price for your nights. Set *"my time is worth X/hour"* for a true-cost ranking. |

Minutes Claude couldn't look up are estimated from distance and shown as **≈ grey italics** — never passed off as real.

## Example

Two bilingual trips ship with the skill:

| File | Trip | Live |
|---|---|---|
| [`tokyo-2027.json`](skills/where-to-stay/examples/tokyo-2027.json) | Tokyo, 5 nights in cherry-blossom week: four hotels in Shinjuku, Asakusa, Ginza and Shibuya vs. Narita, a 07:45 Fuji bus, teamLab and a Haneda flight. All 36 hotel × stop times checked on Jorudan (weekday 14:00) and include walking at both ends; prices are samples. | [open](https://Cupid0320.github.io/where-to-stay/tokyo.html) |
| [`europe-2026.json`](skills/where-to-stay/examples/europe-2026.json) | A real trip, Barcelona → Budapest → Vienna, nine hotels, researched in August 2026. Prices converted from CNY to EUR. | [open](https://Cupid0320.github.io/where-to-stay/) |

Build any trip file yourself:

```bash
node skills/where-to-stay/scripts/build.mjs my-trip.json      # → my-trip.html
```

or drop a `trip.json` onto the [viewer](https://Cupid0320.github.io/where-to-stay/viewer.html).

## How it works

```
skills/where-to-stay/
├── SKILL.md                     # the workflow Claude follows
├── references/
│   ├── research-playbook.md     # how to get transit minutes & reviews that hold up
│   └── schema.md                # trip.json format
├── scripts/build.mjs            # validate + inject data into the template (no deps)
├── template/report.html         # the page: Leaflet map, scoring, editing, i18n
└── examples/                    # Tokyo + Barcelona/Budapest/Vienna, bilingual
```

Your edits live in the browser's `localStorage` as patches over Claude's data, so rebuilding the page keeps the prices you typed.

## FAQ

**Does it book anything?** No. It reads and compares. You book wherever you like.

**Are the minutes accurate?** As accurate as the source: with a browser tool Claude reads Google Maps transit directions; otherwise it uses journey planners and search results. Every row has a ↗ link to the exact Google Maps route so you can check in one click.

**Why public transit and not driving?** Because that's how most city trips work, and it's where "close" on a map lies the most. Walks under ~15 minutes are recorded as walks.

**Can I use it for Airbnbs / apartments / neighbourhoods?** Yes — anything with an address.

**Which cities?** Anywhere with public transport, except mainland China. Claude uses Google Maps where it has transit data and local planners elsewhere (Navitime for Japan, Naver/Kakao for Korea, Citymapper/TfL for London…).

**Can I ask in Chinese?** Yes. The page has an EN / 中文 switch and Claude writes the content in both languages.

## Contributing

Ideas that would make it better: more line-colour presets (Tokyo, London, Paris, NYC), a walking-only mode, cycling. Issues and PRs welcome.

If it saved you from a 62-minute hotel, **a ⭐ helps other travellers find it.**

## License

MIT
