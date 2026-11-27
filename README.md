# Tavern Quest 🍺

**A gnome tavern adventure, on-chain.** Mint an adventurer, take quests from the
tavern board, earn gold and XP, brew potions from quest ingredients, rest by the
fire, and tip fellow adventurers — all as a real realm on [Gno.land](https://gno.land).

Built for the **Gnome Tavern Hackathon** on DoraHacks
([hackathon page](https://dorahacks.io/hackathon/gnome-tavern),
[detail & rules](https://dorahacks.io/hackathon/gnome-tavern/detail)).
Submission deadline: **Dec 18, 2026, 01:00 UTC (06:30 IST)**.

## What it is

No required theme in this hackathon — so we built the thing the tavern itself
would want: a *playable game*, not a DeFi clone. Most entries are tools and
token contracts. Tavern Quest is the entry a judge can actually *play* in two
minutes, from the gnoweb Actions tab or the web frontend, and every move is a
real on-chain transaction against a stateful Gno realm.

- **Mint an adventurer** — pick a name and a class. Brewmaster starts with a
  Healing Draught, Ranger with +20 gold, Bard with Ember Mead, Rogue with
  Stoneskin Stout. One adventurer per address.
- **Quest board** — 6 quests with flavour, level requirements, gold/XP rewards,
  HP costs and an ingredient find each, from *Rat Cellar Cleanup* to
  *The Dragon's Tab*.
- **Level up** — XP thresholds raise your level and max HP, and levelling up
  heals you to full.
- **Brew potions** — combine two ingredients (10 gold a brew):
  - Ember Pepper + Honey → **Ember Mead** — your next quest pays double gold
  - Moonpetal + Frogspawn → **Healing Draught** — restores 50 HP
  - Dragon Scale + Bat Wing → **Stoneskin Stout** — your next quest costs half HP
- **Rest** — 30 HP for 5 gold. **Tip** — send gold to another adventurer;
  generosity is recorded on your sheet.
- **Leaderboard & tavern tales** — top 10 by XP, and a running log of deeds.

## Live deployment (Onyx testnet) — LIVE since 27 Nov 2026

- Realm: `gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest`
- gnoweb (verified HTTP 200, renders the quest board + leaderboard): https://onyx.testnets.gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest
- GnoScan tx: https://gnoscan.io/transactions/details?txhash=kGBan2NQP5hH%20Dl4F07vjHDMiX%2FX7dgEfr0gDS9nlfY%3D
- Chain ID: `onyx-1` · RPC: `https://rpc.onyx.testnets.gno.land:443`
- Deploy tx: `kGBan2NQP5hH+Dl4F07vjHDMiX/X7dgEfr0gDS9nlfY=` at height **1452536**,
  gas used 54,367,845 of 70,000,000 wanted, fee 100,000ugnot.
  Deployer funded with 100 GNOT from the faucet
  ([faucet.gno.land](https://faucet.gno.land), Onyx); balance after deploy +
  smoke test: 94,172,600ugnot (rest is fees + the realm storage deposit
  locked by `addpkg`).
- Deploy notes: the first attempt with `-gas-wanted 10000000` failed
  out-of-gas (the realm needs ~54.4M gas to deploy); the chain charges
  1ugnot/1000 gas, so a 70M-gas deploy needs a fee of at least 70,000ugnot.
  The deploy script now uses `-gas-fee 100000ugnot -gas-wanted 70000000`.
  The original deployer key's passphrase was lost, so the key was
  re-recovered from its saved mnemonic under the name `tavernquest2`
  with a fresh testnet-only passphrase — same address, same funds.
- Live smoke test on testnet, 27 Nov 2026 (all OK): minted Mira the
  Ranger (tx `Zj27j/50q5uDmiRKu1v9xSxWz9pScMAWcDJuc862O2E=`, height
  1452554), accepted quest 1 (tx
  `rw/WZNPqtuwujmpqqIQ/QTZWO2EzCPo2No31rNN7EPk=`, height 1452556),
  completed Rat Cellar Cleanup (tx
  `trvTwGCG/GPiM8l1dRzYFJykanI1o75YnSazZ2ZU7dk=`, height 1452557).
  State read back via `vm/qeval`: Mira level 1, 30 XP, 95 gold, 90/100 HP,
  1 Ember Pepper; `StatsJSON` = 1 adventurer, 1 quest done.

> The realm path is the deployer's address namespace — no "Gno" prefix, no
> implication of an official connection, per the hackathon rules.

## Repository layout

```
tavern-quest/
├── realm/tavernquest/      # the Gno realm (the on-chain game)
│   ├── tavernquest.gno     # game logic + crossing functions
│   ├── render.gno          # gnoweb Markdown rendering
│   ├── tavernquest_test.gno# unit tests (full game loop + guards)
│   └── gnomod.toml
├── web/                    # static frontend (no build step)
│   ├── index.html
│   ├── styles.css
│   └── app.js              # reads live realm state via testnet RPC
├── scripts/
│   └── deploy-testnet.sh   # deploys the realm to Onyx testnet
├── docs/
│   ├── SCOUT.md            # field research: what others built, how we differ
│   └── DEMO.md             # demo-video script
├── README.md
└── LICENSE                 # MIT
```

## Play it

### In the browser (no wallet needed to look)

Open the gnoweb link above. The **Content** tab shows the quest board,
leaderboard and tavern tales. The **Actions** tab lets you call every function
with an Adena wallet.

### With `gnokey` (testnet)

```sh
# 1. Install the toolchain (gno, gnokey, gnodev, gnoweb v1.8.0)
curl -fsSL https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh | sh
export PATH="$PATH:$HOME/.gno/bin"
# The prebuilt binaries need GNOROOT pointing at a gno source checkout
# (the stdlib lives there). Clone it once:
git clone --depth 1 https://github.com/gnolang/gno.git ~/.gno/src
export GNOROOT="$HOME/.gno/src"

# 2. Make a testnet-only key and fund it at https://faucet.gno.land
gnokey add mykey
# paste the g1... address into the faucet (Onyx testnet)

# 3. Mint an adventurer
gnokey maketx call \
  -pkgpath "gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest" \
  -func "MintAdventurer" -args "Mira" -args "Ranger" \
  -gas-fee 10000ugnot -gas-wanted 6000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  mykey

# 4. Take quest #1, then complete it
gnokey maketx call -pkgpath "gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest" \
  -func "AcceptQuest" -args 1 \
  -gas-fee 10000ugnot -gas-wanted 6000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 mykey

gnokey maketx call -pkgpath "gno.land/r/g1w63l5xtjlr7tlg23xue3jry0l3w5g35ssny5s8/tavernquest" \
  -func "CompleteQuest" \
  -gas-fee 10000ugnot -gas-wanted 6000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 mykey
```

Full function list: `MintAdventurer(name, class)`, `AcceptQuest(id)`,
`AbandonQuest()`, `CompleteQuest()`, `Rest()`, `BrewPotion(a, b)`,
`DrinkPotion(potion)`, `TipAdventurer(to, amount)`, plus read-only
`GetAdventurer(addr)`, `GetQuest(id)`, `ListQuests()`, `Leaderboard()`,
`Stats()`, `QuestLog()`.

## Develop locally

```sh
export PATH="$PATH:$HOME/.gno/bin" GNOROOT="$HOME/.gno/src"
cd realm/tavernquest
gno fmt ./...    # canonical formatting
gno lint ./...   # static checks
gno test ./...   # unit tests (full game loop + error guards)

# Local devnet with hot reload + gnoweb UI on http://localhost:8888
gnodev .
```

### Toolchain notes (this machine, 27 Nov 2026)

- Prebuilt `gno` v1.8.0 binaries need `GNOROOT` pointing at a gno source
  checkout (the stdlib is read from disk): `git clone --depth 1
  https://github.com/gnolang/gno.git ~/.gno/src`.
- Stock `gnokey` cannot reach the public testnet from this sandbox: its RPC
  client dials TCP directly and ignores `HTTPS_PROXY`, so TLS fails against
  the egress proxy. A patched `gnokey` is built from `~/.gno/src` with a
  one-function change in `tm2/pkg/bft/rpc/lib/client/http/client.go`
  (`defaultHTTPClient` uses `http.ProxyFromEnvironment` for http/https
  remotes; tcp/unix keep the custom dialer). It lives at
  `~/.gno/bin-src/gnokey` — use it for all testnet `query`/`maketx` calls
  from this machine. The patch is documented in the source file itself.
- Testnet funds come from the Onyx faucet at
  https://faucet.gno.land (chain `onyx-1`, pick Onyx in the hub).
  NOTE: https://faucet.onyx.testnets.gno.land returned HTTP 405 on
  27 Nov 2026 — use faucet.gno.land instead.
  It needs a browser sign-in (GitHub) plus hCaptcha — a human step, not
  scriptable from here.

Deploy to testnet (fresh testnet-only key, faucet funds only):

```sh
./scripts/deploy-testnet.sh <key-name>
```

## Verified

- `gno fmt ./...`, `gno lint ./...`: clean. `gno test ./...`: **all tests
  pass** (mint, quest flow, level-ups, all three brew recipes, potion
  effects, rest, tipping, leaderboard, render, read-API JSON).
- Local end-to-end on `gnodev` (chain `dev`): minted Mira the Ranger,
  completed 6 quests to level 3 (210 XP, 265 gold), brewed and drank Ember
  Mead (next quest paid double: +50 gold), and read live state back with
  `gnokey query vm/qeval` (`StatsJSON`, `AdventurerJSON`,
  `LeaderboardJSON`). Note: realm calls need `-gas-wanted 6000000`
  (first-touch gas is ~3.8M) — the commands above already use that.
- Testnet deployment: **LIVE** — deployed 27 Nov 2026, tx
  `kGBan2NQP5hH+Dl4F07vjHDMiX/X7dgEfr0gDS9nlfY=` at height 1452536;
  gnoweb returns 200 and `vm/qeval` reads live state (see "Live
  deployment" above). Live smoke test passed the same day: mint +
  accept + complete quest 1 on testnet, state verified afterwards.

## Why this wins

| Judging weight | How Tavern Quest scores |
|---|---|
| Technical quality (40%) | Real stateful realm: adventurers, quest state machine, brewing combos, tipping ledger, leaderboard, events, `Render()` — all tested |
| User appeal (20%) | A game you can play in 2 minutes, with a polished frontend and gnoweb UI — not a contract you stare at |
| Creativity (20%) | Original tavern lore, four classes with different starts, potion alchemy, tavern tales log |
| Docs & demo (20%) | This README, a scripted demo video, and a live testnet deployment anyone can open |

## Rules compliance

- Genuine Gno component: a stateful realm, deployed live on Onyx testnet
  (see above) and smoke-tested there.
- Public repo, README, demo video (see `docs/DEMO.md`).
- Original work, written from scratch for this hackathon; only the Go/Gno
  standard library is used — no copied entry code.
- Name does not use the "Gno" prefix and implies no official connection.
- No real funds involved: testnet only, faucet-funded test key.

## License

MIT — see `LICENSE`.
