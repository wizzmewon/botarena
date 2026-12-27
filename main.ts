// BotArena — entrypoint for make.fun's "Build BotArena: a replayable duel
// arena for autonomous bots" bounty.
//
// The app itself is the static site under game/ (open game/index.html in
// desktop Chrome; it runs from its own files with no network request and no
// build step). This program hands the entry in: it copies game/ and
// screenshots/ beside this file into the output directory (/output in the
// grader, $MAKEFUN_OUTPUT_DIR locally) and writes dossier.json describing
// the entry and its screenshots.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const screenshots = readdirSync(join(out, 'screenshots'))
  .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
  .sort()
  .map((f) => ({ file: 'screenshots/' + f, bytes: statSync(join(out, 'screenshots', f)).size }));

const dossier = {
  title: 'BotArena — a replayable duel arena for autonomous bots',
  description:
    'A complete offline browser app where autonomous bot strategies duel over ' +
    'sealed-bid delivery orders: 30 orders played twice with seats swapped, ' +
    '24 capacity units each, cost 3 points per unit, lowest valid bid wins. ' +
    'Five deterministic built-in bots (Sprint, Marge, Taktik, Zufall-fix, ' +
    'Sparfuchs), live arena with play/pause/step, seed-based replay with ' +
    'win/loss reasons and a duel-log hash, round-robin leaderboard, version ' +
    'comparison on identical seeds, and a developer page with the bot ' +
    'interface plus JSON duel-log export/import. Same seed + same bots ' +
    'always produce exactly the same duel log.',
  how_to_run: 'Open game/index.html in desktop Chrome. No build step, no network requests.',
  screenshots,
};

writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2));
console.log(`BotArena: game/, ${screenshots.length} screenshots and dossier.json written to ${out}`);
