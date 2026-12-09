// Выпуск на GitHub для версии из package.json, когда она появится в npm (ждёт до 5 минут), если выпуска ещё нет.
// Запускается в release.yml после changesets/action: changesets/action@v1 не понимает вывод
// @changesets/cli 3 и сам выпуск не создаёт (так потерялся выпуск 3.0.0).
// Повторный запуск ничего не делает. Нужны GITHUB_TOKEN, GITHUB_REPOSITORY и GITHUB_SHA (коммит для тега).
//   node scripts/github-release.js
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Раздел «## <версия>» из CHANGELOG.md без заголовка: до следующего «## » или до конца. */
export function changelogSection(text, version) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => new RegExp(`^## ${escape(version)}\\s*$`).test(l));
  if (start < 0) return '';
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join('\n').trim();
}

/**
 * Ждёт, пока npm покажет версию: сразу после публикации реестр минуту-две отвечает 404
 * (так пропали выпуски 4.1.0 и 4.1.1). Версия уже есть — ответ сразу, без ожидания.
 */
export async function waitForNpm(check, { attempts = 21, delayMs = 15000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = console.log } = {}) {
  for (let i = 1; i <= attempts; i++) {
    if (check()) return true;
    if (i < attempts) {
      log(`Версии пока нет в npm, жду ${delayMs / 1000} с (попытка ${i} из ${attempts}).`);
      await sleep(delayMs);
    }
  }
  return false;
}

function publishedOnNpm(name, version) {
  try {
    return execFileSync('npm', ['view', `${name}@${version}`, 'version', '--prefer-online'], { encoding: 'utf8', shell: process.platform === 'win32' }).trim() === version;
  } catch { return false; }
}

async function main() {
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_SHA: sha } = process.env;
  if (!token || !repo || !sha) throw new Error('Нужны GITHUB_TOKEN, GITHUB_REPOSITORY и GITHUB_SHA.');
  const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const tag = `v${version}`;

  // Версии из package.json нет в npm только сразу после слияния «Version Packages»: её только что опубликовали.
  if (!(await waitForNpm(() => publishedOnNpm(name, version)))) {
    throw new Error(`${name}@${version} так и не появилась в npm за 5 минут — выпуск на GitHub не создан. Проверьте шаг публикации.`);
  }

  const api = (path, init = {}) => fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...init.headers },
  });

  const existing = await api(`/releases/tags/${tag}`);
  if (existing.ok) { console.log(`Выпуск ${tag} уже есть.`); return; }
  if (existing.status !== 404) throw new Error(`GitHub ответил ${existing.status} на проверку выпуска ${tag}.`);

  const body = changelogSection(readFileSync('CHANGELOG.md', 'utf8'), version) || `Версия ${version}.`;
  const res = await api('/releases', {
    method: 'POST',
    body: JSON.stringify({ tag_name: tag, target_commitish: sha, name: `${name} ${version}`, body, make_latest: 'true' }),
  });
  if (!res.ok) throw new Error(`Не удалось создать выпуск ${tag}: ${res.status} ${await res.text()}`);
  console.log(`Создан выпуск ${tag}: ${(await res.json()).html_url}`);
}

if (process.argv[1]?.endsWith('github-release.js')) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
