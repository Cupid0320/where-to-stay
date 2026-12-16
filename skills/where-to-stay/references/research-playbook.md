# Research playbook

How to get numbers that hold up. Work through it per city; parallelise lookups.

## 0. Coverage

Any city with public transport, worldwide, **except mainland China**: Google Maps has no transit routing there, and the Western review sites have thin coverage. If the user asks about a mainland-China city, tell them the skill isn't built for it rather than producing made-up minutes. Hong Kong, Macau and Taiwan work.

## 1. Coordinates

- Search `"<place name>" <city> coordinates` or read them from a Google Maps / OpenStreetMap URL (`@lat,lng`).
- Four decimals is enough (~10 m).
- For a big site (a park, a palace), use the **entrance** people use, not the centroid.
- For airports, use the terminal the user flies from.

## 2. Transit minutes

**What to measure:** door to door on public transport, including the walk to the stop and the wait. Weekday, mid-afternoon, unless the trip is at a specific time (late-night returns, early departures) — then measure at that time and say so in the note.

**Best sources, in order:**

1. **Google Maps directions** with a browser tool:
   `https://www.google.com/maps/dir/?api=1&origin=<hotel address>&destination=<place query>&travelmode=transit`
   Read the fastest sensible option's total minutes and the lines. Ignore options that need a taxi.
2. **Local journey planners** — through search results or their pages. Examples: Navitime / Jorudan (Japan), Naver Map / KakaoMap (South Korea — but both refuse or return no route to automated browsers; if so, read times from search results such as Seoul Metro station-to-station times, add walking at both ends, and mark anything you could not confirm `"est": true`), Citymapper and TfL (London), RATP / IDF Mobilités (Paris), MTA (New York), MTR / Citymapper (Hong Kong), Google Maps works well across most of Europe, Southeast Asia, Taiwan, Australia and the Americas.
   - **Japan, with a browser tool:** Jorudan answers station-to-station queries by URL, no login: `https://www.jorudan.co.jp/norikae/cgi/nori.cgi?eki1=<from>&eok1=R-&eki2=<to>&eok2=R-&Dym=YYYYMM&Ddd=DD&Dhh=14&Dmn1=0&Dmn2=0&Cway=0&S=検索` (station names in Japanese, e.g. `新橋`, `浅草［つくばＥＸＰ］`, `羽田空港第３ターミナル`). The summary lines read `経路N … 1時間14分 乗換 1回 … 円`. Add walking from the hotel to the station and from the station to the sight yourself. Use a date within the published timetable (a few weeks ahead at most).
3. **Rome2Rio / blog route descriptions** — fine for long legs (airport, day trips) when 1 and 2 fail.

**If you cannot look it up:** leave `min` out. The page estimates from distance and marks it `≈`. If you do write your own estimate, set `"est": true`.

**Walkable legs:** if the walk is ≤ 15 min, record the walk (`"lines": [], "note": "600 m on foot"`). People walk those.

**Line codes:** record them exactly as the operator writes them (`L9S`, `M2`, `U4`, `JY`, `G`). Add official colours in `lineColors` — they make the page readable at a glance. A city's Wikipedia "metro" article lists them.

**Route note:** ≤ 8 words, says where to change. "L3 → Diagonal, change to L5". This is what the user reads when they're standing on the platform.

## 3. Reviews

- **Booking**: overall /10, review count, sub-scores (Location, Staff, Cleanliness, Comfort, Facilities, Value for money, Wi-Fi).
- **Google**: /5 and count. If the hotel's Google panel or the neighbourhood shows a "good for tourists/visitors" style rating, put it in `area`.
- **Tripadvisor**: /5 and count, when it exists.
- Read 10–20 **recent** reviews (last 12 months). Write `pros` and `cons` as the *recurring* themes, with specifics: "Aerobus stop at the door", "rooftop pool crowded in the evening". No generic praise.
- If a site blocks you, use what a search snippet shows and say which source you used. Never fill in a number you did not see.

## 4. Prices

- Prices change by the hour and depend on dates and room type — the user's own number is the best one. Ask for it, or leave it blank for them to type in the page.
- If you do look one up, write the date and room type into the hotel `area` or a note, and use `priceBasis: "night"`.

## 5. Things that bite (notes)

Search specifically for the travel dates:

- **Closures**: day-of-week closures (markets, museums on Mondays), public holidays, renovation.
- **Events**: festivals, marathons, football matches, strikes — anything that closes roads or fills trains. Check where they are; an event can be the reason one hotel wins.
- **Tickets**: timed-entry sights that sell out (and how far ahead), special airport fares that regular passes don't cover.
- **Transit quirks**: stations with misleading names, lines that look alike, night-bus fallbacks.

Each note: a headline that states the consequence, 1–2 short paragraphs, `tone: "warn"` for risks, `"good"` for useful shortcuts. Three to five notes per city is plenty.

## 6. Sanity checks before building

- A hotel 400 m from a sight should not show 35 minutes. A hotel 20 km away should not show 15.
- Same line from two hotels on that line → similar minutes.
- Airport minutes match the published airport-transfer times for that line.
- Every `events[].dest` and `legs` key exists in `destinations`.
