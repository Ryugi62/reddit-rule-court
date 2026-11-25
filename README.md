# Rule Court

A daily Reddit game. Yesterday's top comment becomes today's law, and the game enforces it.

## What is new here
Letting a community's top comment shape tomorrow has been done well before. Daily Dungeon used it to choose a hero's next action. Rule Court turns the comment into an exact rule that every player has to apply in play. Up to five laws stack, a newer one overrides an older one, and each expires after five days.

The table uses only what each game's Devpost page says (read November 25, 2026). A dash means the page does not say.

| Game | Award | What the crowd changes | Streak | Comments | Subscribe prompt |
|---|---|---|---|---|---|
| [BridgeDit!](https://devpost.com/software/bridgedit-cosy-bridge-building) | Best Daily Game, Reddit Daily Games | Players build new levels | – | – | – |
| [Hexaword](https://devpost.com/software/hexaword) | Best App, Daily Challenge, Fun and Games | – | – | – | – |
| [Daily Dungeon](https://devpost.com/software/daily-dungeon) | Best Tabletop Game, 1st, Games and Puzzles | Top comment picks the next story action | – | Yes | – |
| [Reddictionary](https://devpost.com/software/reddictionary) | Best Use of Retention Mechanics, Games with a Hook | Upvoted comments become dictionary entries | – | Yes | – |
| [ModDesk 98](https://devpost.com/software/moderator-please) | Honorable Mention, Reddit Daily Games | Players create challenges; its rulebook judges posts | – | – | – |
| Rule Court | None | Top bill becomes a law the game enforces | Yes | Yes, files your bill | No |

## How to play
1. Open today's post. Read the laws in force, newest on top.
2. Rule on 12 exhibits in 60 seconds: Ban or Allow. If two laws clash, the newer one wins. If no law covers an exhibit, allow it.
3. Write a bill, such as `Ban even red circles` or `Allow yellow stars`. Filing it posts a comment under your name.
4. Upvote the bills you want. At midnight UTC the top bill becomes law for 5 days, then it expires.

Everyone gets the same docket on the same day. Comments that are not bills are ignored, so chat freely.

## Bill grammar
`Ban|Allow` + optional `even|odd` + optional color (`red blue green yellow`) + optional shape (`circles squares triangles stars`). Name at least one target.

## Reddit features used
Comments file bills, upvotes choose the law, and a scheduled post opens each day's court. Daily streaks are kept per Reddit user.

| Reddit feature | Where it sits in the loop |
|---|---|
| Comments | Each bill is a comment under the player's name |
| Upvotes | The top bill becomes law at midnight UTC |
| Scheduled post | Opens one court a day |
| Streak | Counted per Reddit user and shown on the closing screen |

Goal, not a result: 500 players × 20% who comment = 100 comments a day. No live players yet.

## Run
`npm install`, `npm test`, `npm run build`, `npm run validate-config`

## Fits the feed
Inline Devvit posts are at most 512 px tall, so every screen fits 512 px without scrolling at 390, 343 and 320 px wide. `python3 scripts/measure_viewport.py` checks this, including the longest live text, and fails if anything overflows or a button is under 44 px.

## Known limits
Not yet run inside Devvit. Opened without its server, the client shows a practice court with sample laws and says so.
