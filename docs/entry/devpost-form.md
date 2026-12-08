# Devpost submission text

Pasted into the Devpost form field by field. Only the story fields are checked by `tests-ts/unit17.test.ts`; the link fields are filled at submission from the real Devvit app.

## Project name
Rule Court

## Elevator pitch
Yesterday's top comment becomes today's law. Rule on 12 exhibits in 60 seconds under up to five community-written laws.

## About the project

Yesterday's top comment is today's law. Players write bills as comments, like `Ban even stars`. The most upvoted bill becomes law, and the next day every player has to enforce it: Ban or Allow 12 exhibits in 60 seconds. Up to five laws stack, the newer one wins, and each expires after five days. On Day 6 in r/rule_court_dev, `Ban even stars` was on top.

Try it now, no sign-in: https://ryugi62.github.io/reddit-rule-court/play/index.html (practice court: same build, sample laws, nothing is posted). Today's court runs in the test subreddit r/rule_court_dev.

### Inspiration
A 2025 study of about 80,000 Reddit reactions to Wordle (arXiv 2506.05415) found only a weak signal for which puzzles get people talking. Talking about a puzzle is not the same as changing it. We wanted the comment to be the input to tomorrow's game, not a reaction to today's.

### What it does
The first screen shows the day number, the laws in force with the newest on top, one sample exhibit already stamped by the newest law, and a single button: Take the bench.

Each day you rule on 12 exhibits in 60 seconds, Ban or Allow, under up to five laws the community wrote. Each exhibit is a manila evidence tag with a colored, numbered shape, and your verdict lands on it as a red BANNED or green ALLOWED stamp. If two laws clash, the newer one wins: it sits higher on the list. If no law covers an exhibit, allow it. A shrinking 60-second bar and a strip of 12 squares, green for right and pink for wrong, show how far you are.

Your comment is a bill, such as `Ban even red circles`. At the daily turn the most upvoted bill becomes law for 5 days, then it expires. Everyone gets the same docket on the same day.

The closing screen shows your score out of 12 stamped with a judge title (Clerk, Judge, Senior Judge, or Chief Justice for a perfect 12), your streak, which laws expire tonight and tomorrow's leading bills, with two buttons: Post my grid and Write a bill. In Write a bill you pick the words from four rows of buttons, and File this bill posts it as a comment on today's post, where it can be upvoted into tomorrow's law. Back returns to your result without filing.

Post my grid posts your 12-square result grid as a comment on today's post, once per day. Opening an older day's post shows the laws of that day and a Go to today's court button.

House laws only fill empty seats. They always sit below the community's laws, and each community law pushes one out. On a day with no comments, house laws fill in: one on day 1 of each week, four by day 7. Over a week with one community law in force, house laws are 12 of the 19 law-days; with three, 2 of 23; with four or more, none.

### How we built it
Devvit Web with a TypeScript client and server. The rules engine is plain TypeScript with no Reddit imports: it parses a bill, stacks up to five laws, lets the newer law win and expires each law after five days. Comments file bills, upvotes choose the law, a scheduled post opens each day's court, and streaks are kept per Reddit user in Redis.

### Challenges we ran into
Inline posts are at most 512 px tall, so every screen had to fit without scrolling at 390, 343 and 320 px wide. A script measures each screen, including the longest live text, and fails if anything overflows or a button is under 44 px.

Deleted comments had to stop counting. The CommentDelete and PostDelete triggers remove a deleted bill's text from the store, the app never reads comment author names, and streak keys expire 3 days after your last play.

### Accomplishments that we're proud of
The game is covered by 159 automated tests, from the rules engine to the 512 px screens, and some of them check that the numbers in the README and in this text match the code.

### What we learned
Letting a comment shape tomorrow is not new on Reddit: Daily Dungeon, Hustlers and Crown N Chaos already do it. What was left was letting players write the law themselves, stacking up to five, letting the newer one win, and making every player apply them by hand. We also learned that quiet days are the normal case: one earlier winner's subreddit had no comments on 99 of its latest 100 posts, which is why house laws exist.

### What's next
Open the court to more players than the test subreddit (r/rule_court_dev, live since Dec 3 with the admin-approve app installed), watch which bills people write, and tune the bill grammar to the bills they actually try.

## Built with
devvit, typescript, redis, hono, node.js

## Image gallery
Uploaded in this order, each captured from the practice court at 390 × 512 px: `inline512-start.png` (first screen), `inline512-play.png` (a ruling with its stamp), `inline512-result.png` (closing screen), `inline512-bill.png` (writing a bill).

## Fields filled at submission
- App listing: the app's page on developers.reddit.com, uploaded and left private (not published)
- Demo post: r/rule_court_dev (private, fewer than 200 members, dr-admin-approve installed so Reddit admins can join), today's daily post opened by the app's scheduler
- Video (optional): a public YouTube link, 59 seconds or less
