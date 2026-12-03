# Rule Court: a Daily Game for Reddit

Yesterday's top comment becomes today's law, and the game enforces it.

App: https://developers.reddit.com/apps/rule-court · Play today's court: https://www.reddit.com/r/rule_court_dev/ (private test subreddit with dr-admin-approve installed, so Reddit admins can join; the newest post is today's court)

Try it now, no sign-in: https://ryugi62.github.io/reddit-rule-court/play/index.html (practice court: same build, sample laws, nothing is posted)

<img src="docs/entry/inline512-start.png" width="240" alt="First screen: the day, five laws in force with the newest on top, a sample exhibit stamped BANNED, and the Take the bench button">

Each day you rule on 12 exhibits in 60 seconds, Ban or Allow, under up to five laws the community wrote. Each exhibit is a manila evidence tag with a colored, numbered shape; your verdict lands on it as a BANNED or ALLOWED stamp. Your comment is a bill; the most upvoted bill becomes a law at the daily turn. On quiet days, house laws fill the gaps.

## What is new here
A 2025 study of about 80,000 Reddit reactions to Wordle ([arXiv 2506.05415](https://arxiv.org/abs/2506.05415)) found only a weak signal for which puzzles get people talking. Talking about a puzzle is not the same as changing it, so in Rule Court the comment is the input to tomorrow's game.

That idea is not new on Reddit. Daily Dungeon (Best Tabletop Game, 1st) lets the top comment pick the next story action. At least six other Reddit hackathon entries let a comment, a vote or a winner change the next day: Hustlers, Crown N Chaos, Commune Critter, The Daily Zomble, ThreadRunner and The Daily Law. What we did not find on their Devpost pages is the combination Rule Court is built on: players write the law themselves in a small grammar. Up to five laws stack, a newer law overrides an older one where they clash, each expires after five days, and every player applies the whole stack by hand to the same 12 exhibits. We read their Devpost pages only; we have not played these games.

A game that waits for comments also has to survive quiet days. One earlier winner's subreddit had no comments on 99 of its latest 100 posts (counted November 25, 2026). When nobody comments, house laws fill in: one law on day 1 of each week, rising to four by day 7, after the community's laws, never above them. Over 60 empty days in a row, every docket still has both Ban and Allow verdicts (tests-ts/unit19.test.ts). House laws only fill empty seats, and each community law pushes one out: over a week with one community law in force, house laws are 12 of the 19 law-days; with three, 2 of 23; with four or more, none (tests-ts/unit20.test.ts).

The table uses only what each game's Devpost page says (read November 25, 2026). A dash means the page does not say.

| Game | Award | What the crowd changes | Streak | Comments | Subscribe prompt |
|---|---|---|---|---|---|
| [BridgeDit!](https://devpost.com/software/bridgedit-cosy-bridge-building) | Best Daily Game, Reddit Daily Games | Players build new levels | – | – | – |
| [Hexaword](https://devpost.com/software/hexaword) | Best App, Daily Challenge, Fun and Games | – | – | – | – |
| [Daily Dungeon](https://devpost.com/software/daily-dungeon) | Best Tabletop Game, 1st, Games and Puzzles | Top comment picks the next story action | – | Yes | – |
| [Reddictionary](https://devpost.com/software/reddictionary) | Best Use of Retention Mechanics, Games with a Hook | Upvoted comments become dictionary entries | – | Yes | – |
| [ModDesk 98](https://devpost.com/software/moderator-please) | Honorable Mention, Reddit Daily Games | Players create challenges; its rulebook judges posts | – | – | – |
| [Hustlers](https://devpost.com/software/hustlers-on-the-rise) | None | The winning Rule of Engagement becomes the next day's modifier | – | – | – |
| [Crown N Chaos](https://devpost.com/software/crown-chaos) | None | The top user becomes King and sets a rule everyone must follow | – | – | – |
| Rule Court | None | Top bill becomes a law the game enforces | Yes (in tests; not yet observed on Reddit) | Yes, files your bill | No |

## How to play
1. Open today's post. Read the laws in force, newest on top; house laws sit at the bottom.
2. Rule on 12 exhibits in 60 seconds: Ban or Allow. If two laws clash, the newer one wins. If no law covers an exhibit, allow it.
3. Write a bill, such as `Ban even red circles` or `Allow yellow stars`. Filing it posts it as a comment (see Known limits for whose name it shows).
4. Upvote the bills you want. At the daily turn the top bill becomes law for 5 days, then it expires.

Everyone gets the same docket on the same day. Comments that are not bills are ignored, so chat freely.

<img src="docs/entry/inline512-play.png" width="240" alt="Ruling: the stamp shows the verdict on the previous exhibit"> <img src="docs/entry/inline512-result.png" width="240" alt="Closing screen: 7 of 12 stamped Judge, and tomorrow's leading bills">

<img src="docs/entry/inline512-bill.png" width="240" alt="Writing a bill: four rows of word buttons and File this bill">

A ruling, the closing screen, and writing a bill (the first screen is at the top). Captured from the practice court in a desktop browser at 390 × 512 px; the same build runs in the test subreddit r/rule_court_dev (v0.0.10, Dec 3). Captures at 343 and 320 px wide are in docs/entry/inline343x512-*.png and inline320x512-*.png. On the ruling screen the stamp is the verdict on the previous exhibit.

## Bill grammar
`Ban|Allow` + optional `even|odd` + optional color (`red blue green yellow`) + optional shape (`circles squares triangles stars`). Name at least one target.

## Reddit features used
Comments file bills, upvotes choose the law, and a scheduled post opens each day's court. Daily streaks are kept per Reddit user.

| Reddit feature | Where it sits in the loop |
|---|---|
| Comments | Each bill is a comment on the day's post |
| Upvotes | The top bill becomes law at the daily turn |
| Scheduled post | Opens one court a day |
| Streak | Counted per Reddit user and shown on the closing screen |

Goal, not a result: 500 players × 20% who comment = 100 comments a day. No live players yet.

## Run
`npm install`, `npm test`, `npm run build`, `npm run validate-config`

## Fits the feed
Inline Devvit posts are at most 512 px tall, so every screen fits 512 px without scrolling at 390, 343 and 320 px wide. `python3 scripts/measure_viewport.py` checks this, including the longest live text, and fails if anything overflows or a button is under 44 px.

## Install on a subreddit
For moderators. After the app is published: `devvit install <your-subreddit> rule-court`. The app posts one court a day (scheduler cron `0 0 * * *`) and needs no settings. To stop it: `devvit uninstall <your-subreddit> rule-court`.

## Data and deletion
What the app keeps in its Redis store, and for how long:

| Data | Why | How long |
|---|---|---|
| Laws in force: bill text, comment ID (no author name) | Show and enforce today's laws | Until the law expires (5 days), or at once if the comment is deleted on Reddit |
| Retired laws: bill text, comment ID | The precedent list | Text is replaced with `[deleted]` when the comment is deleted on Reddit |
| Your streak, keyed by your Reddit user ID | Daily streak | Expires 3 days after your last play |
| Counts per day (plays, correct answers, comments) | Court accuracy and the closing screen | No user data in them |

When a comment or post is deleted on Reddit, the app's CommentDelete and PostDelete triggers remove its text from the store. The app never reads comment author names. Devvit has no account deletion trigger for apps, so user IDs are never kept longer than 3 days. Bills are ordinary Reddit comments: you can delete yours on Reddit at any time. Nothing is sent outside Reddit.

## Report a problem
Report a bad bill with Reddit's Report button on the comment; a comment moderators remove can no longer become law. To report a problem with the app, message the subreddit's moderators.

## Known limits
Installed and running in the test subreddit r/rule_court_dev (v0.0.14, Dec 3); the first community-written law takes effect at the Day 3 turn. Opened without its server, the client shows a practice court with sample laws and says so. Until Reddit approves the app, a filed bill is posted from the app account, not yours.
