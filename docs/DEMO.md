# Demo video script — Tavern Quest (target: 2:30–3:00)

Record the screen at 1280x720. No facecam needed; narrate clearly in English.
Every shot below must show the *real* deployment, not a mockup.

## 0:00–0:20 — Hook (frontend)
- Open the Tavern Quest web page. "This is Tavern Quest — a fantasy tavern
  game that lives entirely on-chain on Gno.land."
- Point at the live stats: adventurers, quests completed, gold tipped — "these
  numbers are read live from the testnet, not hard-coded."

## 0:20–0:50 — The realm (gnoweb)
- Open the gnoweb realm page. Scroll the quest board (6 quests), the
  leaderboard, the tavern tales.
- Open the Source tab briefly: "the whole game is one Gno realm — state,
  quests, brewing, tipping."

## 0:50–1:30 — Play the loop (Adena + gnoweb Actions)
- Connect Adena (Onyx testnet). Mint an adventurer: name "Mira", class Ranger.
- Accept quest #1, Rat Cellar Cleanup. Complete it — show the tale, the gold
  and XP landing, the Ember Pepper in the pouch.
- Show the character sheet updating (HP down, XP up).

## 1:30–2:10 — Brewing & tipping
- Complete a second quest to collect Honey, then brew Ember Mead
  (Ember Pepper + Honey) in the Actions tab.
- Drink it, complete another quest, show the doubled gold payout.
- Tip another adventurer a few gold; show the leaderboard move.

## 2:10–2:40 — Code & tests (terminal)
- `gno test ./...` — all tests pass. Scroll the test list briefly.
- `git log --oneline` — original work, written for this hackathon.

## 2:40–3:00 — Close
- Back to the frontend. "Tavern Quest: mint an adventurer, take a quest,
  brew a potion. Built on Gno.land for the Gnome Tavern Hackathon."
- End card: realm URL, repo URL, DoraHacks hackathon name.

## B-roll / stills to capture as well
- Frontend hero, quest board, leaderboard (for the DoraHacks cover image).
- gnoweb realm page and Actions tab.
- Terminal `gno test` output (all passing).
