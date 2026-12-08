// sloyka-check init [папка]: ИИ-агенты в проекте сразу видят, что работа проверяется sloyka-check.
// Пишет правило в AGENTS.md и CLAUDE.md проекта (их агенты читают сами) и встраивает проверку в "build".
// Повторный запуск обновляет блок между метками и ничего не дублирует.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const AGENT_BLOCK_START = '<!-- sloyka:start — блок пишет `npx sloyka-check init`, правьте через неё -->';
export const AGENT_BLOCK_END = '<!-- sloyka:end -->';
const START_RE = /<!-- sloyka:start[^>]*-->/;

export function agentBlock(dir) {
  return `${AGENT_BLOCK_START}
## Sloyka: проверка \`sloyka-check\` обязательна

В проекте стоит библиотека Sloyka: страницы собираются **только из её компонентов**, вид компонентов не меняется.

1. Перед работой прочитай \`node_modules/sloyka/agents/sloyka.md\`.
2. **После каждой правки** и перед словом «готово» запусти \`npx sloyka-check ${dir}\`. Нужно 0 нарушений. Покажи команду и итог в ответе. Не запускал — не пиши «проверено».
3. Нарушение исправляй заменой на компонент из подсказки. **Нельзя** отключать или обходить проверку: убирать её из \`build\`, ставить \`eslint-disable\`, \`stylelint-disable\`, \`@ts-ignore\`, добавлять исключения в \`sloyka.allow.json\` без согласия пользователя, прятать файлы от проверки.
4. Prettier и автоформатирование — не проверка: после них снова запусти \`sloyka-check\`.
5. Никакого своего оформления поверх компонентов, **даже из токенов \`--sl-*\`**: свои градиенты, тени, цвета диаграмм, обёртки из тегов. Нет нужного компонента — скажи пользователю, а не собирай свой.
6. Проверка не запускается — скажи об этом пользователю прямо и не сдавай работу как готовую.
${AGENT_BLOCK_END}`;
}

function upsertBlock(file, block) {
  const before = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const start = before.search(START_RE);
  const end = before.indexOf(AGENT_BLOCK_END);
  let next;
  if (start >= 0 && end > start) next = before.slice(0, start) + block + before.slice(end + AGENT_BLOCK_END.length);
  else next = before ? `${before.replace(/\s*$/, '')}\n\n${block}\n` : `${block}\n`;
  if (next === before) return 'без изменений';
  writeFileSync(file, next);
  return before ? (start >= 0 ? 'обновлён' : 'дополнен') : 'создан';
}

function guessDir(cwd) {
  return ['src', 'app', 'components'].find((d) => existsSync(join(cwd, d))) ?? '.';
}

/** Возвращает { dir, actions: string[], notes: string[] }. */
export function initProject(cwd, { dir } = {}) {
  const target = dir ?? guessDir(cwd);
  const block = agentBlock(target);
  const actions = [];
  const notes = [];
  for (const f of ['AGENTS.md', 'CLAUDE.md']) actions.push(`${f}: ${upsertBlock(join(cwd, f), block)}`);

  const pkgFile = join(cwd, 'package.json');
  if (existsSync(pkgFile)) {
    const text = readFileSync(pkgFile, 'utf8');
    const pkg = JSON.parse(text);
    const build = pkg.scripts?.build;
    if (!build) notes.push(`В package.json нет скрипта "build": добавьте в его начало \`sloyka-check ${target} &&\`.`);
    else if (build.includes('sloyka-check')) actions.push('package.json: проверка уже есть в "build"');
    else {
      pkg.scripts.build = `sloyka-check ${target} && ${build}`;
      const indent = text.match(/^[ \t]+(?=")/m)?.[0] ?? '  ';
      writeFileSync(pkgFile, JSON.stringify(pkg, null, indent) + (text.endsWith('\n') ? '\n' : ''));
      actions.push(`package.json: "build" начинается с sloyka-check ${target}`);
    }
  }
  return { dir: target, actions, notes };
}
