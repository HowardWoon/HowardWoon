// Draws assets/live.svg from GitHub's PUBLIC API: public repos, stars, followers, the latest public activity and the
// languages of the public repos. Run daily by .github/workflows/live.yml (and by hand: `node tools/build-live.mjs`).
// It reads public endpoints only, so nothing private can ever appear here.
// If GitHub cannot be reached, the old live.svg is kept. The look is tools/style.mjs (retro neo-brutalism).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, PAD, T, apart, card, chip, ground, inside, measure, on, r, stampReadme, svg } from './style.mjs';

const USER = 'HowardWoon';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'live.svg');
/** languages take the palette's colours in turn */
const SWATCH = ['#4E6851', '#B83A2D', '#DCC9A9', '#35483A', '#C9B38E', '#8E2C22'].map((f) => [f, on(f)]);
const ROWS = ['#4E6851', '#B83A2D', '#C9B38E', '#35483A'].map((f) => [f, on(f)]);
const CONTRIB_OUT = join(dirname(OUT), 'contrib.svg');
const ACTIVITY_OUT = join(dirname(OUT), 'activity.svg');
const README = join(dirname(OUT), '..', 'README.md');

async function api(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${USER}-profile-live` };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com${path}`, { headers });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

const ago = (iso, now) => {
  const d = Math.max(0, Math.round((now - new Date(iso)) / 86400000));
  return d === 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : d < 60 ? 'a month ago' : `${Math.round(d / 30)} months ago`;
};

const describe = (e) => {
  const repo = e.repo.name.replace(`${USER}/`, '');
  switch (e.type) {
    case 'PushEvent': return `Pushed to ${repo}`;
    case 'CreateEvent': return e.payload.ref_type === 'repository' ? `Created ${repo}` : `New ${e.payload.ref_type} in ${repo}`;
    case 'ReleaseEvent': return `Released ${e.payload.release?.tag_name ?? ''} of ${repo}`;
    case 'PullRequestEvent': return `${e.payload.action === 'closed' ? 'Merged / closed' : 'Opened'} a pull request in ${repo}`;
    case 'PublicEvent': return `Made ${repo} public`;
    default: return null; // stars and forks of other people's work are not shown
  }
};

try {
  const now = new Date();
  const [user, repos, events] = await Promise.all([
    api(`/users/${USER}`),
    api(`/users/${USER}/repos?per_page=100&type=owner`),
    api(`/users/${USER}/events/public?per_page=60`),
  ]);
  const own = repos.filter((r) => !r.fork);
  const stars = own.reduce((n, r) => n + r.stargazers_count, 0);
  const langs = {};
  for (const r of own) if (r.language) langs[r.language] = (langs[r.language] ?? 0) + 1;
  const langList = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const total = langList.reduce((n, [, c]) => n + c, 0) || 1;
  // the latest activity, one line per repo
  const seen = new Set();
  const acts = [];
  for (const e of events) {
    const what = describe(e);
    if (!what || seen.has(e.repo.name) || e.repo.name === `${USER}/${USER}`) continue;
    seen.add(e.repo.name);
    acts.push({ what, when: ago(e.created_at, now), t: e.created_at });
    if (acts.length === 4) break;
  }
  // the activity feed only keeps 90 days: fill up with the most recently pushed public repos
  for (const r of [...own].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))) {
    if (acts.length >= 4) break;
    if (r.name === USER || seen.has(r.full_name)) continue;
    seen.add(r.full_name);
    acts.push({ what: `Pushed to ${r.name}`, when: ago(r.pushed_at, now), t: r.pushed_at });
  }

  acts.sort((a, b) => new Date(b.t) - new Date(a.t));

  const w = 840;
  const x0 = 18;
  const y0 = 14;
  const cw = 798;
  // plan the language key first: the card grows to hold every row of it, with PAD under the last row
  const lx = x0 + 22;
  const lw = 282;
  const key = [];
  {
    let kx = lx;
    let ky = y0 + 236;
    langList.forEach(([l, c], i) => {
      const [fill, ink] = SWATCH[i % SWATCH.length];
      const probe = chip(`${l} ${c}`, { x: 0, y: 0, size: 10, fill, ink });
      if (kx > lx && kx + probe.w > lx + lw) {
        kx = lx;
        ky += probe.h + 7;
      }
      key.push({ label: `${l} ${c}`, fill, ink, x: kx, y: ky, h: probe.h });
      kx += probe.w + 7;
    });
  }
  const keyBottom = key.length ? Math.max(...key.map((k) => k.y + k.h)) : y0 + 236;
  const ch = Math.max(318, keyBottom + PAD + 3 - y0);
  const h = y0 + ch + 8 + 14;
  let b = ground(w, h);
  b += `<g class="rise">${card(x0, y0, cw, ch, { sh: 8 })}`;
  b += `<path d="M${x0 + 3} ${y0 + 46} V${y0 + 16.5} Q${x0 + 3} ${y0 + 3} ${x0 + 16.5} ${y0 + 3} H${x0 + cw - 16.5} Q${x0 + cw - 3} ${y0 + 3} ${x0 + cw - 3} ${y0 + 16.5} V${y0 + 46} Z" fill="${C.ink}"/>`;
  b += `<circle class="pulse" cx="${x0 + 26}" cy="${y0 + 25}" r="7" fill="${C.mus}" stroke="${C.cream}" stroke-width="2" style="transform-origin:${x0 + 26}px ${y0 + 25}px"/>`;
  b += T('LIVE · FROM GITHUB', { x: x0 + 44, y: y0 + 30, size: 13, kind: 'm', fill: C.cream, ls: 1.4 });
  b += T(`UPDATED ${now.toISOString().slice(0, 10)} · REFRESHED DAILY`, { x: x0 + cw - 20, y: y0 + 30, size: 11, kind: 'm', fill: C.pink, ls: 1, anchor: 'end' });
  b += `</g>`;

  // three stickers
  const stats = [
    [String(user.public_repos).padStart(2, '0'), 'PUBLIC REPOS', C.mus],
    [String(stars).padStart(2, '0'), 'STARS', C.cream],
    [String(user.followers).padStart(2, '0'), 'FOLLOWERS', C.sage],
  ];
  stats.forEach(([v, l, fill], i) => {
    const x = x0 + 22 + i * 96;
    const y = y0 + 70;
    const rot = [-1.5, 1.2, -1][i];
    b += `<g class="drop" style="animation-delay:${(0.2 + i * 0.12).toFixed(2)}s;transform-origin:${x + 42}px ${y + 40}px"><g transform="rotate(${rot} ${x + 42} ${y + 40})">`;
    b += `<rect x="${x + 4}" y="${y + 4}" width="84" height="82" rx="12" fill="${C.ink}"/><rect x="${x + 1.5}" y="${y + 1.5}" width="81" height="79" rx="11" fill="${fill}" stroke="${C.ink}" stroke-width="3"/>`;
    b += T(v, { x: x + 42, y: y + 52, size: 42, kind: 'a', anchor: 'middle', fill: on(fill) });
    b += T(l, { x: x + 42, y: y + 70, size: 9, kind: 'm', anchor: 'middle', ls: 0.4, fit: 72, fill: on(fill) });
    b += `</g></g>`;
  });

  // languages: one bar, filling from the left, and a key under it
  b += T('LANGUAGES OF THE PUBLIC REPOS', { x: lx, y: y0 + 192, size: 10.5, kind: 'm', ls: 0.8, fit: lw });
  b += `<g class="grow" style="transform-origin:${lx}px 0">`;
  let x = lx;
  langList.forEach(([l, c], i) => {
    const sw = (lw * c) / total;
    b += `<rect x="${r(x)}" y="${y0 + 202}" width="${r(sw)}" height="22" fill="${SWATCH[i % SWATCH.length][0]}" stroke="${C.ink}" stroke-width="2.5"/>`;
    x += sw;
  });
  b += `</g>`;
  key.forEach((k, i) => (b += chip(k.label, { x: k.x, y: k.y, size: 10, fill: k.fill, ink: k.ink, cls: 'rise', style: `animation-delay:${(0.9 + i * 0.07).toFixed(2)}s` }).svg));
  inside('live.svg language key', keyBottom, y0 + ch - 3);

  // recent public activity: an index panel, one coloured row per repo
  const px = x0 + 330;
  const py = y0 + 46;
  const pw = cw - 330 - 3;
  const ph = ch - 46 - 3;
  b += `<path d="M${px} ${py} H${px + pw} V${py + ph - 13.5} Q${px + pw} ${py + ph} ${px + pw - 13.5} ${py + ph} H${px} Z" fill="${C.ink}"/>`;
  b += T('RECENT ACTIVITY', { x: px + 20, y: py + 44, size: 30, kind: 'a', fill: C.cream });
  b += T('PUBLIC REPOS', { x: px + pw - 20, y: py + 40, size: 11, kind: 'm', fill: C.pink, ls: 1, anchor: 'end' });
  const top = py + 62;
  const rh = (py + ph - top) / Math.max(4, acts.length);
  acts.forEach((a, i) => {
    const y = top + i * rh;
    const [bg, fg] = ROWS[i % ROWS.length];
    b += `<g class="slide" style="animation-delay:${(0.4 + i * 0.12).toFixed(2)}s"><rect x="${px}" y="${r(y)}" width="${pw}" height="${r(rh)}" fill="${bg}"/><rect x="${px}" y="${r(y)}" width="${pw}" height="3" fill="${C.ink}"/>`;
    b += T(String(i + 1).padStart(2, '0'), { x: px + 20, y: y + rh / 2 + 9, size: 22, kind: 'a', fill: fg });
    const room = pw - 58 - 120;
    const fs = Math.max(11.5, Math.min(15, room / measure(a.what, 1, 'i')));
    b += T(a.what, { x: px + 58, y: y + rh / 2 + 5.5, size: r(fs), kind: 'i', fill: fg, fit: room });
    b += T(a.when, { x: px + pw - 18, y: y + rh / 2 + 5, size: 11, kind: 'm', fill: fg, ls: 0.5, anchor: 'end' });
    b += `</g>`;
  });

  const css = `
.grow{animation:grow 1.1s cubic-bezier(.16,1,.3,1) .6s both}
@keyframes grow{from{transform:scaleX(0)}to{transform:none}}
.pulse{animation:pulse 1.4s steps(2,jump-none) infinite}
@keyframes pulse{50%{transform:scale(.55)}}`;
  const label = `Live from GitHub: ${user.public_repos} public repos, ${stars} stars, ${user.followers} followers. Recent: ${acts
    .map((a) => `${a.what} (${a.when})`)
    .join('; ')}. Languages: ${langList.map(([l, c]) => `${l} ${c}`).join(', ')}.`;
  writeFileSync(OUT, svg(w, h, label, b, css), 'utf8');
  console.log(label);
} catch (err) {
  console.error(`live.svg kept as it was: ${err.message}`);
}

// ------------------------------------------------------------------ the contribution heat map, in the board's colours
const LEVELS = ['#2F2C29', '#35483A', '#4E6851', '#C9B38E', '#B83A2D'];
async function calendar() {
  // by hand: CONTRIB_JSON=<file from `gh api graphql ...`>; in the Action: the workflow's token
  if (process.env.CONTRIB_JSON) return JSON.parse(readFileSync(process.env.CONTRIB_JSON, 'utf8'));
  if (!process.env.GITHUB_TOKEN) throw new Error('no token for the contribution calendar');
  const q = `query{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': `${USER}-profile-live` },
    body: JSON.stringify({ query: q }),
  });
  if (!res.ok) throw new Error(`graphql: ${res.status}`);
  return res.json();
}

try {
  const cal = (await calendar()).data.user.contributionsCollection.contributionCalendar;
  const weeks = cal.weeks;
  const days = weeks.flatMap((wk) => wk.contributionDays);
  const counts = days.map((d) => d.contributionCount).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] ?? 1;
  const cuts = [q(0.25), q(0.5), q(0.8)];
  const level = (c) => (c <= 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);
  // streaks and the best day
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) current++;
    else if (i === days.length - 1) continue; // today may still be empty
    else break;
  }
  const best = days.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), days[0]);
  const active = days.filter((d) => d.contributionCount > 0).length;

  const w = 840;
  const x0 = 18;
  const y0 = 14;
  const cw = 798;
  const cell = 11;
  const gap = 3;
  const gx = x0 + 52;
  const gy = y0 + 150;
  const ch = 150 + 7 * (cell + gap) + 56;
  const h = y0 + ch + 8 + 14;
  let b = ground(w, h);
  b += `<g class="rise">${card(x0, y0, cw, ch, { sh: 8, fill: C.ink, rim: C.cream })}`;
  b += T('CONTRIBUTIONS', { x: x0 + 24, y: y0 + 52, size: 36, kind: 'a', fill: C.cream });
  b += T('THE LAST 12 MONTHS ON GITHUB', { x: x0 + 26, y: y0 + 74, size: 11, kind: 'm', fill: C.pink, ls: 1.2 });
  b += `</g>`;
  // four stat chips across the top
  const stats = [
    [String(cal.totalContributions), 'CONTRIBUTIONS', C.mus],
    [String(active), 'ACTIVE DAYS', C.sage],
    [String(longest), 'LONGEST STREAK', C.cream],
    [String(current), 'CURRENT STREAK', C.pink],
  ];
  const sw = 112;
  stats.forEach(([v, l, fill], i) => {
    const x = x0 + cw - 24 - (stats.length - i) * (sw + 10) + 10;
    const y = y0 + 24;
    b += `<g class="drop" style="animation-delay:${(0.2 + i * 0.1).toFixed(2)}s"><rect x="${x + 4}" y="${y + 4}" width="${sw}" height="64" rx="12" fill="${C.deep}"/><rect x="${x + 1.5}" y="${y + 1.5}" width="${sw - 3}" height="61" rx="11" fill="${fill}" stroke="${C.cream}" stroke-width="2"/>`;
    b += T(v, { x: x + 14, y: y + 38, size: 30, kind: 'a', fill: on(fill) });
    b += T(l, { x: x + 14, y: y + 53, size: 8.5, kind: 'm', fill: on(fill), ls: 0.4, fit: sw - 24 });
    b += `</g>`;
  });
  // month labels, weekday labels
  let last = '';
  weeks.forEach((wk, i) => {
    const m = new Date(`${wk.contributionDays[0].date}T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase();
    if (m !== last && i < weeks.length - 2) b += T(m, { x: gx + i * (cell + gap), y: gy - 10, size: 9.5, kind: 'm', fill: C.pink, ls: 0.5 });
    last = m;
  });
  ['MON', 'WED', 'FRI'].forEach((d, k) => (b += T(d, { x: gx - 10, y: gy + (1 + k * 2) * (cell + gap) + 9, size: 9, kind: 'm', fill: C.pink, anchor: 'end' })));
  // the cells: each week presses in after the one before
  weeks.forEach((wk, i) => {
    b += `<g class="wk" style="animation-delay:${(0.3 + i * 0.022).toFixed(3)}s">`;
    for (const d of wk.contributionDays)
      b += `<rect x="${gx + i * (cell + gap)}" y="${gy + d.weekday * (cell + gap)}" width="${cell}" height="${cell}" rx="2.5" fill="${LEVELS[level(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    b += `</g>`;
  });
  // a playhead scans the year, like an old monitor
  const gw = weeks.length * (cell + gap) - gap;
  b += `<g class="scan mv"><rect x="${gx - 3}" y="${gy - 4}" width="3" height="${7 * (cell + gap) + 5}" fill="${C.mus}"/></g>`;
  // legend + best day
  const ly = gy + 7 * (cell + gap) + 26;
  b += T('LESS', { x: gx, y: ly, size: 9.5, kind: 'm', fill: C.pink, ls: 0.5 });
  LEVELS.forEach((f, i) => (b += `<rect x="${gx + 34 + i * 15}" y="${ly - 10}" width="${cell}" height="${cell}" rx="2.5" fill="${f}" stroke="${C.cream}" stroke-opacity=".25"/>`));
  b += T('MORE', { x: gx + 34 + LEVELS.length * 15 + 4, y: ly, size: 9.5, kind: 'm', fill: C.pink, ls: 0.5 });
  b += T(`BEST DAY · ${best.date} · ${best.contributionCount}`, { x: gx + gw, y: ly, size: 10, kind: 'm', fill: C.cream, ls: 0.8, anchor: 'end' });
  const css = `
.wk{opacity:0;animation:wk .45s cubic-bezier(.2,1.4,.4,1) both}
@keyframes wk{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
.scan{animation:scan 9s linear 2s infinite}
@keyframes scan{from{transform:translateX(0)}to{transform:translateX(${gw + 3}px)}}`;
  const label = `${cal.totalContributions} contributions in the last 12 months on GitHub, ${active} active days, longest streak ${longest} days, current streak ${current} days; best day ${best.date} with ${best.contributionCount}.`;
  writeFileSync(CONTRIB_OUT, svg(w, h, label, b, css), 'utf8');
  console.log(label);
} catch (err) {
  console.error(`contrib.svg kept as it was: ${err.message}`);
}

// ------------------------------------------------------------------ contribution activity: this month + the year's repos
// The same facts as the "Contribution activity" feed on github.com/${USER}: commits per repository this month and the
// repositories created. Only PUBLIC repositories are named; private work is counted, never named. The README gets a
// generated list of links to the same repositories (an image cannot be clicked row by row).
async function activityData(from) {
  if (process.env.ACTIVITY_JSON) return JSON.parse(readFileSync(process.env.ACTIVITY_JSON, 'utf8'));
  if (!process.env.GITHUB_TOKEN) throw new Error('no token for the contribution activity');
  const repo = 'repository{name isPrivate url}';
  const q = `query{user(login:"${USER}"){c:contributionsCollection(from:"${from}"){totalCommitContributions restrictedContributionsCount commitContributionsByRepository(maxRepositories:10){${repo} contributions{totalCount}} repositoryContributions(first:10){nodes{occurredAt ${repo}}}} y:contributionsCollection{totalCommitContributions commitContributionsByRepository(maxRepositories:10){${repo} contributions{totalCount}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': `${USER}-profile-live` },
    body: JSON.stringify({ query: q }),
  });
  if (!res.ok) throw new Error(`graphql: ${res.status}`);
  return res.json();
}

try {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const month = now.toLocaleString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
  const { c: mo, y: yr } = (await activityData(from)).data.user;
  const pub = (list) => list.filter((x) => !x.repository.isPrivate);
  const monthRepos = pub(mo.commitContributionsByRepository).map((x) => [x.repository, x.contributions.totalCount]);
  const privMonth =
    mo.commitContributionsByRepository.filter((x) => x.repository.isPrivate).reduce((n, x) => n + x.contributions.totalCount, 0) +
    mo.restrictedContributionsCount;
  const created = pub(mo.repositoryContributions.nodes).map((n) => [n.repository, n.occurredAt.slice(0, 10)]);
  const privCreated = mo.repositoryContributions.nodes.length - created.length;
  const yearRepos = pub(yr.commitContributionsByRepository).map((x) => [x.repository, x.contributions.totalCount]).slice(0, 7);

  const w = 840;
  const x0 = 18;
  const y0 = 14;
  const cw = 798;
  const half = (cw - 3 * PAD) / 2; // two columns, PAD between and around them
  const lx = x0 + PAD;
  const rx = lx + half + PAD;
  const top = y0 + 104; // under the title block
  const row = 34;
  let b = '';
  // left column: this month - commits per repository, then repositories created
  const left = [];
  let ly = top;
  const head = (s, x, y) => T(s, { x, y, size: 11, kind: 'm', fill: C.mus, ls: 1.1 });
  const bar = (x, y, wd, n, max, fill, i) =>
    `<g class="bar" style="animation-delay:${(0.35 + i * 0.08).toFixed(2)}s"><rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(6, (wd * n) / max))}" height="8" fill="${fill}" stroke="${C.cream}" stroke-opacity=".35"/></g>`;
  const repoRow = (repo, n, max, x, y, wd, fill, i) =>
    T(repo.name, { x, y, size: 13, kind: 'i', fill: C.cream, fit: wd - 70 }) +
    T(String(n), { x: x + wd, y, size: 13, kind: 'm', fill: C.cream, anchor: 'end' }) +
    bar(x, y + 8, wd, n, max, fill, i);
  const monthTotal = mo.totalCommitContributions + mo.restrictedContributionsCount;
  const nRepos = monthRepos.length + (privMonth ? 1 : 0);
  left.push(head(`CREATED ${monthTotal} COMMIT${monthTotal === 1 ? '' : 'S'} IN ${nRepos} REPOSITOR${nRepos === 1 ? 'Y' : 'IES'}`, lx, ly));
  ly += 30;
  const mMax = Math.max(1, ...monthRepos.map(([, n]) => n), privMonth);
  monthRepos.forEach(([repo, n], i) => {
    left.push(repoRow(repo, n, mMax, lx, ly, half, C.sage, i));
    ly += row;
  });
  if (privMonth) {
    left.push(repoRow({ name: 'Private repositories' }, privMonth, mMax, lx, ly, half, C.pink, monthRepos.length));
    ly += row;
  }
  if (!nRepos) {
    left.push(T('No commits yet this month.', { x: lx, y: ly, size: 13, kind: 'i', fill: C.pink }));
    ly += row;
  }
  ly += 14;
  const nCreated = created.length + privCreated;
  left.push(head(`CREATED ${nCreated} REPOSITOR${nCreated === 1 ? 'Y' : 'IES'}`, lx, ly));
  ly += 30;
  created.forEach(([repo, day]) => {
    left.push(T(repo.name, { x: lx, y: ly, size: 13, kind: 'i', fill: C.cream, fit: half - 110 }));
    left.push(T(day, { x: lx + half, y: ly, size: 11, kind: 'm', fill: C.pink, anchor: 'end' }));
    ly += 26;
  });
  if (privCreated) {
    left.push(T(`+ ${privCreated} private`, { x: lx, y: ly, size: 13, kind: 'i', fill: C.pink }));
    ly += 26;
  }
  if (!nCreated) {
    left.push(T('None yet this month.', { x: lx, y: ly, size: 13, kind: 'i', fill: C.pink }));
    ly += 26;
  }
  const leftBottom = ly - 26 + 4;
  // right column: the year's most-committed public repositories
  let ry = top;
  const right = [head('LAST 12 MONTHS · COMMITS BY REPOSITORY', rx, ry)];
  ry += 30;
  const yMax = Math.max(1, ...yearRepos.map(([, n]) => n));
  yearRepos.forEach(([repo, n], i) => {
    right.push(repoRow(repo, n, yMax, rx, ry, half, i === 0 ? C.mus : C.sage, i + 2));
    ry += row;
  });
  const rightBottom = ry - row + 16;
  const contentBottom = Math.max(leftBottom, rightBottom);
  const ch = contentBottom - y0 + PAD + 4;
  inside('activity', contentBottom, y0 + ch - 3);
  const h = y0 + ch + 8 + 14;
  b += ground(w, h);
  b += `<g class="rise">${card(x0, y0, cw, ch, { sh: 8, fill: C.ink, rim: C.cream })}`;
  b += T('ACTIVITY', { x: x0 + 24, y: y0 + 52, size: 36, kind: 'a', fill: C.cream });
  b += T(`${month} ON GITHUB`, { x: x0 + 26, y: y0 + 74, size: 11, kind: 'm', fill: C.pink, ls: 1.2 });
  apart('activity: title / columns', y0 + 74, top - 11, 14);
  // one ink rule between the columns (Swiss grid)
  b += `<rect x="${r(lx + half + PAD / 2 - 1)}" y="${top - 14}" width="2" height="${r(contentBottom - top + 14)}" fill="${C.cream}" fill-opacity=".25"/>`;
  b += `</g>${left.join('')}${right.join('')}`;
  const css = `
.bar{animation:bar .7s cubic-bezier(.16,1,.3,1) both;transform-box:fill-box;transform-origin:left}
@keyframes bar{from{transform:scaleX(0)}to{transform:none}}`;
  const label = `Contribution activity, ${month}: ${monthTotal} commits in ${nRepos} repositor${nRepos === 1 ? 'y' : 'ies'} (${monthRepos.map(([p, n]) => `${p.name} ${n}`).join(', ')}${privMonth ? `, private ${privMonth}` : ''}); created ${nCreated} repositories. Last 12 months: ${yearRepos.map(([p, n]) => `${p.name} ${n}`).join(', ')}.`;
  writeFileSync(ACTIVITY_OUT, svg(w, h, label, b, css), 'utf8');
  console.log(label);
  // the README's clickable list of the same public repositories, between its markers
  const seenRepo = new Map();
  for (const [p] of [...monthRepos, ...created, ...yearRepos]) seenRepo.set(p.name, p.url);
  const links = [...seenRepo].map(([n, u]) => `[${n}](${u})`).join(' · ');
  const md = readFileSync(README, 'utf8');
  const next = md.replace(/(<!-- activity:start -->)[\s\S]*?(<!-- activity:end -->)/, `$1\n<p align="center"><sub><b>Open a repository:</b> ${links}</sub></p>\n$2`);
  if (next !== md) writeFileSync(README, next, 'utf8');
} catch (err) {
  console.error(`activity.svg kept as it was: ${err.message}`);
}

stampReadme();
