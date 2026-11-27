# Scout — Gnome Tavern field notes (27 Nov 2026)

Field at last check: **41 builds, 193 hackers.** Small field; 16 projects win
upfront prizes, so a polished, working, well-documented entry has strong odds.

## What the field is building (public Onyx realms + DoraHacks)

The visible bar is high and skewed heavily toward **DeFi / tools / infra**:

- **hearthbounty** — bounty escrow with wUGNOT deposits, approvals, reputation,
  arbiter flow, and a thorough regression test suite (incl. a refund-theft
  regression test). The most "complete product" pattern in the field.
- **reaper (v0/v1)** — a noticeboard whose expired notes are a standing bounty;
  storage-economics reasoning, free-read ABI (`Reapable`, `Bounty`) so bots can
  decide from reads alone. Extremely well documented.
- **sinopia3** — an NFT art platform: core/market/reader realms, batch JSON read
  API for the frontend, SVG art. A multi-realm system.
- **statements** — classified financial statements over an on-chain chart of
  accounts; first-party realm-to-realm imports.

Pattern across the top: **serious engineering, heavy docs, read-first APIs**,
and almost all of it is finance/infra. Almost nothing is a *game*, and almost
nothing is built to be *fun to open*.

## The gap Tavern Quest attacks

1. **Playable, not just readable.** A judge can mint an adventurer and finish
   a quest in ~2 minutes from the gnoweb Actions tab. Most entries ask the
   judge to read code and imagine the use.
2. **User appeal + creativity are 40% of the score** (20% + 20%) and the field
   is optimising for the 40% technical slice. A themed game with lore,
   classes, alchemy and a tales log competes directly on the neglected 40%.
3. **Docs as a feature.** The top entries document like products. Our README,
   demo script, and live links match that bar instead of shipping a bare repo.
4. **Live reads for the frontend.** Like `reaper`, our read-only getters
   (`Stats`, `Leaderboard`, `ListQuests`) exist so the web app and any judge
   can see live state without a wallet or gas.

## Risks from the field

- The judges are the Gno.land team — they will read the realm code. Sloppy
  Gno, fake state, or a frontend with no on-chain backing will be spotted.
- `hearthbounty`-style entries prove the bar for *tests* is real. Our suite
  covers the full loop plus guards (see `realm/tavernquest/*_test.gno`).
- Prize note: aggregators still list the pool as $20k; the official DoraHacks
  page (and Gno.land's own announcement) say **$40k after a +$20k top-up**.
  Trust the official page; re-check before submitting.

## Differentiation checklist (what we must not lose)

- [x] Real stateful realm, live on Onyx testnet, not a mockup (deployed 27 Nov 2026, tx `kGBan2NQP5hH+Dl4F07vjHDMiX/X7dgEfr0gDS9nlfY=` at height 1452536; gnoweb 200; live smoke test passed: mint + quest 1 completed on testnet)
- [ ] Playable end-to-end loop in the demo video (script ready; video not recorded yet — film against the live deployment)
- [x] Frontend that reads live on-chain state (qeval/qrender) (verified live: `StatsJSON`/`QuestsJSON`/`AdventurerJSON` return live realm state)
- [x] README + demo script at the standard the top entries set
- [ ] Demo video published (script ready in `docs/DEMO.md`)
- [ ] DoraHacks submission (human-gated: sign-in + form)
