# botarena

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/wizzmewon/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/wizzmewon/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

BotArena is a complete, offline browser app where autonomous bot strategies duel over sealed-bid delivery orders. Watch a duel order by order, replay a loss move by move from its seed, run a round-robin leaderboard of the built-in bots, and compare two versions of your own bot on identical tasks. Every duel is deterministic: same seed + same two bots always produce exactly the same duel log, fingerprinted by the short hash shown in the arena and replay screens.

## The discipline: sealed-bid delivery orders

- A duel is exactly 30 delivery orders, played twice with the seats swapped (60 orders total).
- Each order needs 1–5 capacity units and pays at most 8–28 points (its price ceiling).
- Each bot starts each leg with 24 capacity units. Cost is 3 points per capacity unit.
- On every order both bots see the order size, the price ceiling and their own remaining capacity, then submit one hidden integer bid, or pass.
- A bid is valid only if it is above the bot's cost, not above the price ceiling, and the bot has enough capacity left.
- The lowest valid bid wins; equal bids go to the fixed seat priority (seat 0).
- The winner spends the capacity and earns its own bid minus its cost.
- Higher total score over both legs wins the duel; equal totals are a draw.

Capacity is the real constraint: 24 units cannot cover 30 orders, so selectivity — which orders to contest, and at what margin — is where duels are won.

## Built-in bots

Five deterministic reference bots ship with the app, each in two tunings (v1/v2) for the version comparison screen:

- **Sprint** — bids just above cost to win volume.
- **Marge** — bids for margin, most of the way to the ceiling, skipping thin orders early.
- **Taktik** — adapts to remaining capacity and orders left: contests only orders whose margin per capacity unit clears a bar that falls as the leg runs out.
- **Zufall-fix** — seeded pseudo-random bids, deterministic per seed.
- **Sparfuchs** — only bids when the margin on offer is fat.

## Screens

1. **Arena / live duel** — choose bot A, bot B and a seed; play, pause, step forward and back through every order with both bids, the winner, capacity left and running score visible.
2. **Replay** — open any finished duel from its seed and step through every order, with the reason each order was won or lost, plus the seed and duel-log hash.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat orders), wins/draws/losses, league points (3 per win, 1 per draw) and average score.
4. **Version comparison** — run bot version X and version Y against the same three opponents on the same seeds; see the score difference and every order whose result changed.
5. **Developer** — the bot interface, a paste-your-own-bot box, and JSON export/import of a full duel log.

## The bot interface

A bot is a JavaScript function (or module) that receives the visible state and returns one integer bid, or `null` to pass:

```js
// state = {
//   order: { size, ceiling },   // capacity units needed, max price
//   capacity,                   // your remaining capacity (starts 24)
//   ordersLeft,                 // orders remaining incl. this one
//   score, opponentScore,       // running totals this duel
//   seat,                       // 0 or 1 (seat 0 wins ties)
//   leg,                        // 0 or 1 (seats swap in leg 1)
//   history                     // revealed orders so far this leg
// }
function myBot(state) {
  const cost = 3 * state.order.size;
  if (state.capacity < state.order.size) return null;
  return Math.min(state.order.ceiling, cost + 2);
}
```

## How to add a bot

- **In the app:** open the Developer screen, paste a function body that receives `state` and returns a bid or `null`, name it, and it joins the bot pickers everywhere.
- **In the source:** add an entry to the `BOTS` array in `game/index.html` — `{ id, name, desc, create(seed, version) }` where `create` returns your bid function. Use the seeded `mulberry32(hashSeed(...))` stream if your bot needs randomness, so duels stay replayable.

## Determinism

The order sequence is generated from the seed with a seeded PRNG (mulberry32), and every built-in bot is a pure function of the visible state plus its own seeded stream. The duel-log hash (cyrb53 over the log entries) is shown in the arena and replay: two runs with the same hash are the same duel.

## Run it

```sh
# just open the app — no build step, no network requests:
open game/index.html        # or double-click it; desktop Chrome recommended

# entrypoint check (writes game/, screenshots/, dossier.json to ./out):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=r0sx9jgq&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
