# Compare hotels from an existing itinerary

Already planned a trip with [trip-planner](https://github.com/skywain/trip-planner-skill)? Keep your day plans and use the **plan.json** file to compare hotel locations. Use the current GitHub version of where-to-stay. Older release archives may lack this importer.

Ask your agent:

> Use where-to-stay with my local plan.json. Compare the listed hotels by time to each day's first stop and back from the last one. Include arrival and departure stations. Show which hotel saves the most travel time, and what that costs per night. Ask me before treating tentative times as reservations.

> 用 where-to-stay 读取我的 plan.json。保留原行程，比较每家酒店到每天第一站、从最后一站返回以及进出城的交通时间。告诉我多花多少钱能省多少时间。请先确认哪些时间是固定预约。

## Inspect the data locally

Run from the directory containing this skill's SKILL.md with Node 18 or newer:

```sh
node scripts/import-plan.mjs "/path/to/plan.json"
```

The command reads one local file and prints research inputs. It does not upload the plan, contact a booking service, or modify files. Dates, locations and hotel names may be private. Review the output before sharing it. If you use an online assistant, the assistant may process the file and search for hotels and routes.

- **days** preserves stop order, date, city, schedule and valid coordinates. Days without stops stay in the output.
- **stays** preserves each base, area, property name and quoted price band. Verify the rate for the actual dates, room and taxes.
- **transfers** keeps routes and times, omitting fares and booking links.

This is a handoff for research. The agent still needs to check door-to-door routes, reviews and prices before building the HTML report. Don't feed the extracted data straight to build.mjs.

Tested against the [upstream example](https://github.com/skywain/trip-planner-skill/blob/3f957770c6978180e3a626f5751dabb06c4657de/assets/plan.example.json), including its Kyoto-to-Osaka transfer day. The example uses placeholders. This importer is maintained independently of the upstream project.
