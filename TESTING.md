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
- Open all six readings in both languages, then repeat one to check the daily cap.
