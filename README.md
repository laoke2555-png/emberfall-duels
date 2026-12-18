# emberfall-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/laoke2555-png/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/laoke2555-png/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duels** — a complete card battler at a candle-lit table where the
embers never stop falling. Duel the three keepers of the emberfall table in
turn: the Bramble Sage, the Tide Oracle and the Ember Sovereign. Spend energy
to play creatures and spells from a 24-card deck across four suits — ember,
tide, thorn and star — trade on a 3-wide board, respect **Guard**, strike
first with **Swift**, fell giants with **Venom**, and after every won duel
draft one of three new cards into your deck before climbing to the next keeper.

- 28 original cards with hand-drawn inline-SVG art (no images, no fonts, no network)
- Full turn flow: energy curve, drawing, fatigue, freezing, buffs, board wipes, battlecries
- A keeper AI that plays for value, trades up, and goes for the hero when it can
- Title, battle, reward-draft, victory and defeat screens; WebAudio chimes; keyboard + mouse

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or simply open game/index.html in a desktop browser
```

Hand the entry in (copies `game/` and `screenshots/` to `/output` and writes
the judge's `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Controls

Click a glowing card to play it, click a ready creature then its target to
attack. Keys `1`–`7` pick a hand card, `Enter` ends the turn, `Esc` cancels,
`M` mutes.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
