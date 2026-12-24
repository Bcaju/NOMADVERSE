# NOMADVERSE browser checks

Serve the repository as static files and open index.html. Use a fresh browser profile
for zero XP. Check at 320 and 1440 CSS pixels in both languages.

1. Switch languages, search by either translated title and combine the search with
   category and favorite filters. All should reset all three filters.
2. Open Games. Match six pairs in Memory. A mismatch should turn back over after
   750 ms. Restart during a mismatch and verify that the new board stays covered.
3. Start Snake with the right arrow. Without steering, the snake should eat one dot
   and hit the wall. Restart, use the on-screen arrows, then close mid-round.
   No further points should arrive after closing.
4. In Tic-Tac-Toe, number squares 1–9 in reading order. Play 1,4,2,5,3 for an X win.
   Restart and play 1,2,3,5,4,6,8,7,9 for a draw.
5. Check Guess the Number rejects 101. Complete the quiz and verify 2 XP per
   correct answer. Each completed board game, won number game or Snake round
   with food earns 10 XP.
6. Open all three readings through Library. Check previous/next and finish.
   Repeating a reading on the same local date should award no extra points.
7. Complete the daily task for a 25 XP bonus. Reload and verify the task stays
   complete. Check the next local date rotates the task. Every 100 XP advances
   one level. Progress is local to the browser profile.
8. Check keyboard focus, Escape, touch targets, reduced motion and horizontal overflow.

## Explorer update

- Serve the site over HTTPS or localhost. After "Ready offline" appears, reload
  with the network disabled and open a game and a reading. Restore connectivity.
  Check installation in a supporting browser. Increment the cache version in
  sw.js whenever changing cached assets for a release.
- Save a nickname and avatar. Switch language, sound and theme. Reload and check
  all preferences. Finish activities on three consecutive local dates for the streak
  medal. Check a skipped day resets the streak but keeps the medal.
- In Games try Summit (3+3 makes 6, no move adds a tile unless the grid changes),
  Sliding puzzle (only adjacent tiles move), Steppe race (12 gates) and Word
  scramble (one use per letter). Close and restart during a race.
- In Quiz pick a category and difficulty or General knowledge for the original quiz.
  Check five answers per round, retry and score. In Travel compare the province
  selector and highlighted point. Locations and the outline are illustrative.
- Open all ten readings in both languages, then repeat one to check the daily cap.

## NOMADVERSE 2.0

Run `node --test tests/*.test.js` with a current Node.js version. The tests use
built-in modules. For browser checks use an isolated browser profile and a static
server on localhost or HTTPS.

1. Open Games and check all 16 illustrations in Mongolian and English. At mobile
   widths also open Games, Books and Profile from the lower bar. Toggle full
   screen, restart and close. Browsers without native fullscreen should still
   expand the game to the viewport. Check reduced motion disables stars and the
   level animation.
2. Play chess on one device. Try f2–f3, e7–e5, g2–g4, d8–h4 for checkmate.
   Checkers uses English rules with required captures. A chain must continue
   with the same piece until no capture remains or the piece is crowned.
3. Check both five-question rounds (flags and riddles), roll four shagai up to
   three times, type the full sample, and solve the crossword in each language.
   Check Sudoku rejects repeated digits, retains the clues and accepts a solution.
4. In History & Culture, open the timeline, Naadam, two tales and script practice.
   Check the vertical writing after an offline reload. In Travel, select all 21
   provinces and confirm each shows a centre and a sight.
5. Bookmark page two, reload, continue from Library, and finish. The continue
   shortcut should disappear, and the bookmark should still open page two.
6. Claim the gift twice across a reload. Expect five coins once. Each rewarded
   finish earns two coins. The fifth distinct activity in a local Monday–Sunday
   week adds 30. Buy a theme and avatar, then equip them again at no extra cost.
7. In Scores & stats check seven days of activity, scores by game, and the XP
   animation when crossing 100 XP. Hidden-tab time should not count.
8. Download a backup from Profile. Try an invalid file and cancel a valid restore
   before confirming one in the isolated profile. Compare nickname, coins, XP,
   scores, saved pages and preferences after reload. Backups contain personal
   progress in plain JSON. Keep them private.

## NOMADVERSE 3.0

Use a fresh profile, then repeat with a 2.0 backup. The 3.0 backup includes
the camp, pets, stamps, journey, purchases and badges in the same local ledger.
Run the built-in tests with `node --test tests/*.test.js`.

1. Open all 26 games from the searchable menu. Enter a name in either language,
   try a missing name, then press Enter on a match. Exercise touch and keyboard
   navigation at 320, 390, 768 and 1440 CSS pixels.
2. Aim for the gold zone in Archery and Horse race. Train the horse and check the
   goal is wider. In Fishing, try pulling early, on the bite and too late.
   Restart or close mid-round to check that old timers stop.
3. In Block garden clear four lines, walk to the exit in Maze, and find the gem
   in seven tries using distances. Repeat five rounds in Memory trail. Check
   Math sprint stops accepting answers after 30 seconds.
4. Download a drawing, and play five keys in Music studio. Replay and clear
   the sequence. Background music starts only by choice, pauses in the studio
   and resumes on exit. Check both recordings after an offline reload.
5. Preview all seasons and day/night. Change the character, name and care for a
   pet, buy livestock, place and remove a decoration. Feed the herd on three
   separate dates. Verify persistence across reload and backup/restore.
6. Complete a province challenge twice and check the stamp is paid only once.
   Collect 21 stamps for Grand Nomad. Check the 50 badges and export the PNG.
7. Spin the free wheel once per local day. Complete the day's journey task and
   verify only one stage is available per date. Missing days keeps your place.
   The regular journey reward is 5 coins, with 100 on the final day.
