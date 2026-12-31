/**
 * Pull request helper: reminds contributors to record where facts came from.
 *
 * If a pull request adds or changes fact-bearing content (editions, events,
 * speakers, sessions, resources, press) without touching SOURCES.md, this prints
 * a GitHub warning annotation. It never fails the build: some content edits
 * (a typo, a reordered list) need no new source, and a reviewer decides.
 *
 * Usage: node scripts/check-sources.mjs <base-ref>     e.g. origin/main
 */
import { execFileSync } from 'node:child_process';

const base = process.argv[2] ?? 'origin/main';
const FACT_DIRS = ['editions', 'events', 'speakers', 'sessions', 'resources', 'press'].map(
  (dir) => `src/content/${dir}/`,
);

let changed;
try {
  changed = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
} catch {
  console.log(`Could not compare with ${base}; skipping the sources reminder.`);
  process.exit(0);
}

const factFiles = changed.filter((file) => FACT_DIRS.some((dir) => file.startsWith(dir)));
const sourcesTouched = changed.includes('SOURCES.md');

if (factFiles.length === 0) {
  console.log('No fact-bearing content changed.');
} else if (sourcesTouched) {
  console.log(`${factFiles.length} content file(s) changed and SOURCES.md was updated.`);
} else {
  const list = factFiles.slice(0, 10).join(', ');
  console.log(
    `::warning title=SOURCES.md not updated::This pull request changes ${factFiles.length} content file(s) (${list}) but not SOURCES.md. If any fact was added or changed, record where it came from.`,
  );
}
