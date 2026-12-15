# trip.json schema

One file describes a whole trip, for any city in the world (except mainland China — see the research playbook).

**Bilingual text.** Any human-readable string may instead be `{"en": "...", "zh": "..."}`. The page shows an EN / 中文 switch and picks the matching value (falling back to English). Proper nouns can stay plain strings. Booking sub-score labels in English (`Location`, `Staff`, `Clean`, `Comfort`, `Facilities`, `Value`, `Wi-Fi`) are translated automatically.
 Every field not marked *required* is optional — the page degrades gracefully.

```jsonc
{
  "id": "japan-2027",              // storage key for the user's edits; keep stable across rebuilds
  "title": "Where to stay · Japan",// required
  "lang": "en",                    // "en" | "zh" — language the page opens in (the reader can switch)
  "currency": "¥",                 // default currency symbol for prices
  "checked": "Dec 2026",           // when you did the research (shown in footer)
  "sourceNote": "Transit from Google Maps, weekday 14:00. Reviews from Booking/Google.",
  "weights": { "transit": 50, "reviews": 30, "price": 20 },   // default slider positions

  "cities": [{                     // required, ≥1; several cities become tabs
    "id": "tyo",                   // required, unique
    "name": "Tokyo",               // tab label
    "nameEn": "Tokyo",             // used for Booking search links if `name` is not Latin
    "dates": "3–7 APR",            // tab sub-label
    "eyebrow": "Tokyo · 3–7 Apr 2027",
    "title": "Where to stay in Tokyo",   // overrides trip title on this tab
    "lede": { "en": "One-paragraph framing of what matters here.", "zh": "一段话说清这座城市选酒店的关键。" },
    "nights": 4,
    "days": [["Thu 3", "Arrive NRT"], ["Fri 4", "Asakusa + Skytree"]],  // or [{ "date": "...", "plan": "..." }]
    "mapRadiusKm": 8,              // destinations farther than this from the hotels are listed as "off-map"
    "timeValue": 0,                // default "my time is worth X / hour"

    "destinations": [{
      "id": "nrt",                 // required, unique in this city
      "name": "Narita Airport T1", // required
      "short": "Narita",           // map label
      "sub": "NRT",                // small caps line under the name
      "when": "arrive Thu · leave Mon",
      "weight": 1.5,               // 0–2; 0 = shown but not scored. default 1
      "lat": 35.7719, "lng": 140.3929,
      "query": "Narita International Airport Terminal 1"   // Google Maps destination text
    }],

    "legs": { "nrt": 2, "asakusa": 1 },   // trips actually made (round trip = 2) → time-vs-money section

    "events": [{                   // fixed-time plans → "leave the hotel at …"
      "dest": "nrt",               // destination id
      "type": "arrive",            // "arrive" = must be there at `at`; "return" = leaves there at `at`, back at hotel when?
      "at": "08:30",
      "buffer": 120,               // minutes added (check-in, queue, crowds)
      "alertOver": 60,             // highlight in orange if the ride is longer than this
      "label": "Mon: leave for the airport",
      "why": "10:30 flight · {min} min + 2 h"   // {min} is replaced with this hotel's minutes
    }],

    "lineColors": {                // official line colours; exact code, or prefix with *
      "G": "#F39700", "M": "#E60012", "JY": "#80C241", "H*": "#0072BC"
    },

    "hotels": [{
      "id": "hotel-gracery",       // required, unique; keep stable across rebuilds (user edits are keyed by it)
      "name": "Hotel Gracery Shinjuku",   // required
      "short": "Gracery",          // map + ranking label
      "address": "1-19-1 Kabukicho, Shinjuku, Tokyo",
      "area": "Kabukicho, Shinjuku",
      "station": "Seibu-Shinjuku, 3 min walk",
      "lines": ["JY", "M"],        // line chips next to the station
      "lat": 35.6955, "lng": 139.7016,
      "price": 21000,              // number; null if unknown
      "priceBasis": "night",       // "night" | "total" (for the whole stay)
      "currency": "¥",             // overrides trip currency
      "links": [{ "label": "Booking", "url": "https://…" }],   // default: Booking search + Google Maps

      "transit": {                 // keyed by destination id
        "nrt": { "min": 85, "lines": ["NEX"], "note": "Narita Express direct", "est": false }
      },

      "reviews": {
        "checked": "Dec 2026",
        "sources": [
          { "name": "Booking", "score": 8.6, "scale": 10, "count": "12,034", "url": "https://…" },
          { "name": "Google", "score": 4.3, "scale": 5, "count": "9,812" }
        ],
        "area": 3.8,               // Google's "good for visitors" style 0–5 rating, if shown
        "sub": { "Location": 9.4, "Clean": 8.9, "Value": 8.1 },   // Booking sub-scores, any labels
        "pros": "One line of what guests repeatedly praise. <b>bold</b> allowed.",
        "cons": "One line of what they repeatedly complain about."
      }
    }],

    "notes": [{                    // "things that bite" cards
      "tone": "warn",              // "warn" | "good" | "" (neutral)
      "title": "Short, specific headline",
      "chips": ["NEX"],            // optional line chips
      "body": ["Paragraph one. <b>bold</b> and <br> allowed.", "Paragraph two."]
    }]
  }]
}
```

## Rules the build script checks

- `cities[].id`, `destinations[].id`, `hotels[].id` present and unique.
- `legs` and `events` refer to existing destination ids.
- Warnings (not errors): missing coordinates, missing transit minutes for scored destinations, estimated minutes, missing price, missing reviews.

## How the page uses missing data

| Missing | What the page does |
|---|---|
| `transit[dest].min` | Estimates from straight-line distance (walk < 1.6 km, otherwise 10 min + ride), shows `≈` in grey italics, and the score label says "x/y filled". |
| `price` | Price cell is empty and editable; hotel is excluded from price score and time-vs-money until filled. |
| `reviews` | Card shows no review block; overall score uses transit and price only. |
| `lat/lng` | Not drawn on the map; no estimates for it. |
