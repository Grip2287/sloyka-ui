// Проверка готового пакета в старых и новых браузерах (npm run test:compat).
// 1) npm pack → установка .tgz в тестовое приложение (tests/compat/app) со своими стилями → vite build;
// 2) приложение открывается в каждом браузере, в светлой и тёмной теме, на ширинах 320…1440;
//    самопроверка в странице (src/selftest.ts) присылает результат на /__report;
// 3) снимки экрана — в compat-results/shots; при любой ошибке — compat-results/compat-report.md
//    для разработчика Sloyka и код выхода 1 (CI не пускает выпуск).
//
// Браузеры: найденные на машине Chrome, Edge, Firefox + старые из переменной SLOYKA_COMPAT_BROWSERS
//   «имя=путь;имя=путь», например «chrome92=/opt/chromium92/chrome;firefox91=/opt/firefox91/firefox».
//   Движок определяется по имени: в имени или пути есть «firefox» — Firefox, иначе Chromium.
// Ключи: --skip-pack (взять уже собранное приложение), --quick (ширины 390 и 1440, без снимков), --no-shots,
//   --only=chrome92,firefox91 (выбранные браузеры), --widths=320,768 (выбранные ширины).
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'compat-results');
const APP = join(OUT, 'app');
const SHOTS = join(OUT, 'shots');
const REPORT = join(OUT, 'compat-report.md');
const SUMMARY = join(OUT, 'compat-summary.md');
const args = new Set(process.argv.slice(2));
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const QUICK = args.has('--quick');
const WIDTH_ARG = (process.argv.find((a) => a.startsWith('--widths=')) || '').slice(9).split(',').filter(Boolean).map(Number);
const WIDTHS = WIDTH_ARG.length ? WIDTH_ARG : QUICK ? [390, 1440] : [320, 390, 768, 1024, 1440];
const HEIGHT = 900;
const THEMES = ['light', 'dark'];
const PAGES = ['app', 'extras'];
const TIMEOUT = +(process.env.COMPAT_TIMEOUT || 35_000);
const isWin = process.platform === 'win32';
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

const stages = []; // { name, ok, detail }
const results = []; // { browser, version, theme, width, page, checks, errors, shot }

function sh(cmd, argv, cwd) {
  const r = spawnSync(isWin ? `${cmd}.cmd` : cmd, argv, { cwd, encoding: 'utf8', shell: isWin, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${cmd} ${argv.join(' ')}\n${(r.stdout || '').slice(-3000)}\n${(r.stderr || '').slice(-3000)}`);
  return r.stdout;
}
function stage(name, fn) {
  try { const v = fn(); stages.push({ name, ok: true }); return v; } catch (e) {
    stages.push({ name, ok: false, detail: String(e && e.message || e) });
    finish();
  }
}

// ---------- 1. Пакет и тестовое приложение ----------
function prepare() {
  if (args.has('--skip-pack') && existsSync(join(APP, 'dist', 'index.html'))) return;
  rmSync(APP, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
  mkdirSync(OUT, { recursive: true });
  const tgz = stage('npm pack — пакет собран', () => {
    if (!existsSync(join(ROOT, 'dist', 'styles.css'))) throw new Error('нет dist/ — сначала npm run build');
    const out = sh('npm', ['pack', '--json', '--pack-destination', OUT], ROOT);
    return join(OUT, JSON.parse(out.slice(out.indexOf('[')))[0].filename);
  });
  stage('Тестовое приложение установлено из .tgz', () => {
    cpSync(join(ROOT, 'tests', 'compat', 'app'), APP, { recursive: true });
    const p = join(APP, 'package.json');
    writeFileSync(p, readFileSync(p, 'utf8').replace('SLOYKA_TARBALL', tgz.replace(/\\/g, '/')));
    sh('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], APP);
    // шаблон админки — из установленного пакета, как в документации
    const tpl = join(APP, 'node_modules', 'sloyka', 'templates', 'admin', 'react');
    mkdirSync(join(APP, 'src', 'admin'), { recursive: true });
    for (const f of readdirSync(tpl)) if (/\.tsx?$/.test(f) && f !== 'main.tsx') cpSync(join(tpl, f), join(APP, 'src', 'admin', f));
  });
  stage('Сборка приложения (vite build, цели из sloyka/browsers)', () => sh('npx', ['vite', 'build', '--logLevel', 'warn'], APP));
}

// ---------- 2. Сервер: раздаёт dist и принимает отчёты ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
const waiting = new Map();
function serve() {
  const root = join(APP, 'dist');
  const server = createServer((req, res) => {
    if (process.env.COMPAT_DEBUG) console.log('   ', req.method, req.url.slice(0, 120));
    if (req.method === 'POST' && req.url === '/__report') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        res.end('ok');
        try { const r = JSON.parse(body); const w = waiting.get(r.run); if (w) w(r); } catch { /* не JSON */ }
      });
      return;
    }
    // Рамка точной ширины: новый Chrome не даёт окну стать уже 500px, а Firefox без снимка не меняет размер окна.
    // Страница внутри iframe видит ровно заданную ширину — и медиазапросы, и самопроверка.
    if (req.url.startsWith('/__frame?')) {
      const q = new URL(req.url, 'http://x').searchParams;
      const w = +q.get('w'), h = +q.get('h');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#888}iframe{display:block;border:0;width:${w}px;height:${h}px;background:#fff}</style></head><body><iframe src="${q.get('src').replace(/"/g, '&quot;')}"></iframe></body></html>`);
      return;
    }
    const path = decodeURIComponent(req.url.split('?')[0]);
    let file = join(root, path === '/' ? 'index.html' : path);
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
    res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

// ---------- 3. Браузеры ----------
function findBrowsers() {
  const list = [];
  const add = (name, path) => { if (path && existsSync(path) && !list.some((b) => b.path === path)) list.push({ name, path, engine: /firefox/i.test(name + path) ? 'firefox' : 'chromium' }); };
  for (const part of (process.env.SLOYKA_COMPAT_BROWSERS || '').split(';').filter(Boolean)) {
    const i = part.indexOf('=');
    const name = part.slice(0, i).trim(), path = part.slice(i + 1).trim();
    // Браузер, заданный явно, но не найденный, — ошибка: иначе проверка молча прошла бы без него
    if (!existsSync(path)) stages.push({ name: `Браузер ${name} найден`, ok: false, detail: `нет файла ${path} (SLOYKA_COMPAT_BROWSERS)` });
    add(name, path);
  }
  const pf = process.env.ProgramFiles || 'C:/Program Files', pf86 = process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)';
  const which = (n) => { try { return execFileSync(isWin ? 'where' : 'which', [n], { encoding: 'utf8' }).split(/\r?\n/)[0].trim(); } catch { return null; } };
  if (isWin) {
    add('chrome', join(pf, 'Google/Chrome/Application/chrome.exe'));
    add('edge', join(pf86, 'Microsoft/Edge/Application/msedge.exe'));
    add('firefox', join(pf, 'Mozilla Firefox/firefox.exe'));
  } else if (process.platform === 'darwin') {
    add('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    add('edge', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge');
    add('firefox', '/Applications/Firefox.app/Contents/MacOS/firefox');
  } else {
    add('chrome', which('google-chrome') || which('chromium') || which('chromium-browser'));
    add('edge', which('microsoft-edge'));
    add('firefox', which('firefox'));
  }
  return list;
}

function browserVersion(b) {
  try {
    if (isWin) {
      // chrome.exe --version на Windows ничего не печатает — читаем версию файла
      const out = execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${b.path}').VersionInfo.ProductVersion`], { encoding: 'utf8' }).trim();
      if (out) return out;
    }
    return execFileSync(b.path, ['--version'], { encoding: 'utf8', timeout: 20_000, env: baseEnv() }).trim();
  } catch { return '?'; }
}

let profiles = 0;
function profileDir(b) {
  // У Firefox — новый профиль на каждый запуск: прежний процесс может ещё держать блокировку профиля
  const dir = join(os.tmpdir(), 'sloyka-compat', b.engine === 'firefox' ? `${b.name}-${++profiles}` : b.name);
  if (b.engine === 'firefox') rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  if (b.engine === 'firefox') {
    writeFileSync(join(dir, 'user.js'), [
      'user_pref("browser.shell.checkDefaultBrowser", false);',
      'user_pref("browser.aboutwelcome.enabled", false);',
      'user_pref("datareporting.policy.dataSubmissionEnabled", false);',
      'user_pref("toolkit.telemetry.reportingpolicy.firstRun", false);',
      'user_pref("app.update.enabled", false);',
      'user_pref("app.update.auto", false);',
      'user_pref("browser.startup.homepage_override.mstone", "ignore");',
      'user_pref("browser.sessionstore.resume_from_crash", false);',
      'user_pref("dom.disable_open_during_load", false);',
      'user_pref("ui.prefersReducedMotion", 1);',
    ].join('\n'));
  }
  return dir;
}

function launchArgs(b, url, width, shot, prof) {
  if (useFrame(b, width)) width = Math.max(width, 516);
  if (b.engine === 'firefox') {
    return ['-headless', '-no-remote', '-profile', prof, ...(shot ? ['--screenshot', shot] : []), `--window-size=${width},${HEIGHT}`, url];
  }
  // в контейнере CI браузер запущен от root — без песочницы
  const root = typeof process.getuid === 'function' && process.getuid() === 0;
  return ['--headless', '--disable-gpu', ...(root ? ['--no-sandbox'] : []),
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars',
    // Старый безголовый Chrome без порта отладки открывает страницу, но не доводит скрипты до конца
    // (самопроверка молчит). С портом (0 — любой свободный) работает как обычный браузер.
    // Для снимка порт не нужен (и мешает: с ним --screenshot не срабатывает).
    ...(shot ? [] : ['--remote-debugging-port=0']),
    '--force-prefers-reduced-motion', `--user-data-dir=${prof}`, `--window-size=${width},${HEIGHT}`,
    ...(shot ? [`--screenshot=${shot}`, '--virtual-time-budget=6000'] : []), url];
}

// Firefox перезапускает сам себя, и настоящий процесс уже не потомок запущенного: завершаем всё, что открыто
// с этим профилем (путь профиля есть в командной строке каждого процесса браузера).
function kill(child, prof) {
  if (isWin) {
    spawnSync('taskkill', ['/T', '/F', '/PID', String(child.pid)], { stdio: 'ignore' });
    const needle = prof.replace(/'/g, "''");
    spawnSync('powershell', ['-NoProfile', '-Command',
      `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('${needle}') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`],
    { stdio: 'ignore' });
  } else {
    child.kill('SIGKILL');
    spawnSync('pkill', ['-9', '-f', prof], { stdio: 'ignore' });
  }
}

function exited(child, ms) {
  return new Promise((ok) => {
    if (child.exitCode !== null) return ok(true);
    const t = setTimeout(() => ok(false), ms);
    child.on('exit', () => { clearTimeout(t); ok(true); });
  });
}

// Окно нужной ширины дают не все: новый безголовый Chrome (с 112) — не уже 500px и на 20–30px уже заданного, Firefox — не уже 450–500px
// и не шире экрана (1280). Там страница открывается в рамке (iframe) ровно нужной ширины: медиазапросы
// и самопроверка видят именно её. Chromium 92 даёт любое окно — у него без рамки.
const useFrame = (b, width) => b.engine === 'firefox' || b.major >= 112;
const target = (b, base, url, width) => (useFrame(b, width) ? framed(base, url, width) : url);
const framed = (base, url, width) => `${base}/__frame?w=${width}&h=${HEIGHT}&src=${encodeURIComponent(url)}`;
// Firefox в безголовом режиме берёт размер окна из этих переменных
// Firefox не запускается от root, если $HOME принадлежит другому пользователю (так в контейнере Playwright в CI):
// даём ему свою домашнюю папку.
const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;
const HOME = isRoot ? join(os.tmpdir(), 'sloyka-compat-home') : null;
if (HOME) mkdirSync(HOME, { recursive: true });
const baseEnv = () => (HOME ? { ...process.env, HOME } : process.env);
const browserEnv = (width) => ({ ...baseEnv(), MOZ_HEADLESS_WIDTH: String(width), MOZ_HEADLESS_HEIGHT: String(HEIGHT) });

let seq = 0;
async function runOne(b, base, theme, width, page) {
  const run = `r${++seq}`;
  const url = `${base}/?run=${run}&theme=${theme}${page === 'extras' ? '&page=extras' : ''}`;
  const got = new Promise((ok) => { waiting.set(run, ok); setTimeout(() => ok(null), TIMEOUT); });
  const prof = profileDir(b);
  const child = spawn(b.path, launchArgs(b, target(b, base, url, width), width, null, prof), { stdio: ['ignore', 'ignore', 'pipe'], env: browserEnv(width) });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
  const r = await got;
  waiting.delete(run);
  kill(child, prof);
  await exited(child, 10_000);
  if (r) return r;
  const said = stderr.split('\n').map((l) => l.trim()).filter(Boolean).slice(-6).join('\n');
  return { noAnswer: true, checks: [{ name: 'Самопроверка прислала результат', ok: false, detail: `нет ответа за ${TIMEOUT / 1000} с — браузер не открыл страницу или скрипт не запустился${said ? `\nБраузер написал:\n${said}` : ''}` }], errors: [] };
}

async function shoot(b, base, theme, width, page) {
  const file = join(SHOTS, `${b.name}-${theme}-${width}${page === 'extras' ? '-extras' : ''}.png`);
  rmSync(file, { force: true });
  const url = `${base}/?theme=${theme}${page === 'extras' ? '&page=extras' : ''}`;
  const prof = profileDir(b);
  const child = spawn(b.path, launchArgs(b, target(b, base, url, width), width, file, prof), { stdio: 'ignore', env: browserEnv(width) });
  const done = await exited(child, 45_000);
  if (!done || b.engine === 'firefox') kill(child, prof);
  await exited(child, 10_000);
  return existsSync(file) ? file : null;
}

// ---------- 4. Отчёт ----------
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
function finish() {
  const failed = [];
  for (const r of results) for (const c of r.checks) if (!c.ok) failed.push({ r, c });
  const badStages = stages.filter((s) => !s.ok);
  const ok = badStages.length === 0 && failed.length === 0 && results.length > 0;
  const total = results.reduce((n, r) => n + r.checks.length, 0);
  const skipped = [];
  for (const r of results) for (const c of r.checks) if (c.skipped) skipped.push({ r, c });
  const skippedList = skipped.length ? ['', '## Не проверено (браузер не дал проверить — не ошибка)', '',
    ...[...new Set(skipped.map(({ r, c }) => `- ${c.name} — ${r.browser} ${r.version}: ${c.detail}`))]] : [];
  const browsers = [...new Map(results.map((r) => [r.browser, r.version])).entries()];
  const head = [
    `Sloyka ${pkg.version} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · ${os.platform()} ${os.release()}`,
    '',
    `Браузеры: ${browsers.map(([n, v]) => `${n} (${v})`).join(', ') || '—'}`,
    `Темы: ${THEMES.join(', ')} · ширины: ${WIDTHS.join(', ')} · запусков: ${results.length} · проверок: ${total} · не прошло: ${failed.length} · не проверено: ${skipped.length}`,
    '',
    '## Этапы',
    '',
    ...stages.map((s) => `- ${s.ok ? '✅' : '❌'} ${s.name}${s.ok ? '' : `\n\n\`\`\`\n${s.detail}\n\`\`\``}`),
    ...skippedList,
  ];
  mkdirSync(OUT, { recursive: true });
  if (ok) {
    rmSync(REPORT, { force: true });
    writeFileSync(SUMMARY, ['# Совместимость Sloyka: всё прошло', '', ...head, ''].join('\n'));
    console.log(`\n✅ Совместимость: ${total} проверок в ${results.length} запусках — без ошибок. Сводка: ${SUMMARY}`);
    process.exit(0);
  }
  // Группировка: одна и та же проблема в разных браузерах и ширинах — одной строкой
  const groups = new Map();
  for (const { r, c } of failed) {
    const key = c.name;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ r, c });
  }
  const md = [
    '<!-- compat-report: создан автоматически командой npm run test:compat -->',
    '# Отчёт о совместимости Sloyka для разработчика библиотеки',
    '',
    'Этот файл создан автоматически: пакет собран (`npm pack`), установлен в тестовое приложение и открыт в браузерах.',
    'Передайте его разработчику Sloyka. Снимки экрана — в папке `compat-results/shots` рядом с отчётом.',
    '',
    ...head,
    '',
    ...(groups.size ? ['## Что не прошло', '', ...[...groups.entries()].flatMap(([name, items]) => [
      `### ${name}`,
      '',
      '| Браузер | Тема | Ширина | Страница | Подробности |',
      '|---|---|---|---|---|',
      ...items.map(({ r, c }) => `| ${esc(`${r.browser} ${r.version}`)} | ${r.theme} | ${r.width} | ${r.page} | ${esc(c.detail)} |`),
      '',
    ])] : []),
    ...(results.some((r) => r.errors && r.errors.length) ? ['## Ошибки в консоли', '', ...results.filter((r) => r.errors && r.errors.length).map((r) => `- ${r.browser} ${r.version}, ${r.theme}, ${r.width}px, ${r.page}:\n\n\`\`\`\n${r.errors.join('\n')}\n\`\`\``), ''] : []),
    '## Как проверить исправление',
    '',
    '```bash',
    'npm run build && npm run test:compat',
    '```',
    '',
    'Исправлено, когда команда завершается без ошибок и этот файл исчезает.',
    '',
  ];
  writeFileSync(REPORT, md.join('\n'));
  rmSync(SUMMARY, { force: true });
  console.error(`\n❌ Совместимость: не прошло ${failed.length} из ${total} проверок${badStages.length ? `, этапов с ошибкой: ${badStages.length}` : ''}.`);
  console.error(`Отчёт для разработчика Sloyka: ${REPORT} — передайте этот файл разработчику библиотеки.`);
  process.exit(1);
}

// ---------- запуск ----------
prepare();
const browsers = findBrowsers().filter((b) => !ONLY.length || ONLY.includes(b.name));
if (!browsers.length) { stages.push({ name: 'Найдены браузеры', ok: false, detail: 'ни одного браузера: задайте SLOYKA_COMPAT_BROWSERS' }); finish(); }
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
mkdirSync(SHOTS, { recursive: true });
for (const b of browsers) {
  const version = browserVersion(b);
  b.major = parseInt(String(version).replace(/^[^\d]*/, ''), 10) || 0;
  console.log(`\n${b.name} ${version}`);
  let silent = 0, answered = false, gaveUp = false;
  for (const theme of THEMES) for (const width of WIDTHS) for (const page of PAGES) {
    if (gaveUp) continue;
    const t0 = Date.now();
    const r = await runOne(b, base, theme, width, page);
    r.ms = Date.now() - t0;
    // Ширина окна, которую браузер дал на самом деле (у новых Chrome есть минимальная ширина окна)
    const real = r.width && Math.abs(r.width - width) > 20 ? ` (окно ${r.width})` : '';
    const bad = r.checks.filter((c) => !c.ok);
    const skipped = r.checks.filter((c) => c.skipped);
    results.push({ browser: b.name, version, theme, width, page, checks: r.checks, errors: r.errors || [] });
    console.log(`  ${bad.length ? '❌' : '✅'} ${theme} ${width}${real} ${page}: ${r.checks.length - bad.length - skipped.length}/${r.checks.length}${skipped.length ? `, не проверено ${skipped.length}` : ''} · ${(r.ms / 1000).toFixed(1)} с`);
    for (const c of skipped) console.log(`     – ${c.name}: ${c.detail}`);
    for (const c of bad) console.log(`     ✗ ${c.name}: ${String(c.detail || '').split('\n')[0].slice(0, 200)}`);
    // Браузер не ответил ни разу на первых двух запусках — он не запускается; остальные запуски не ждём
    if (r.noAnswer && !answered) silent++; else answered = true;
    if (silent >= 2) {
      gaveUp = true;
      const left = THEMES.length * WIDTHS.length * PAGES.length - 2;
      results.push({ browser: b.name, version, theme: '—', width: 0, page: '—', errors: [], checks: [{ name: 'Браузер запускается', ok: false, detail: `${b.name} (${b.path}) не ответил ни на одном из первых запусков — остальные ${left} пропущены. Причина обычно в выводе браузера выше.` }] });
      console.log(`  ⏭  ${b.name} не запускается — остальные ${left} запусков пропущены`);
      continue;
    }
    if (!QUICK && !args.has('--no-shots') && (page === 'app' || width === 390)) await shoot(b, base, theme, width, page);
  }
}
server.close();
finish();
