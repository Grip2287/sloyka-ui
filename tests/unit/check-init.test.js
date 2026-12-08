// sloyka-check init: правило для ИИ-агентов в AGENTS.md и CLAUDE.md проекта и проверка в сборке.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { initProject, AGENT_BLOCK_START, AGENT_BLOCK_END } from '../../src/check/init.js';
import { main } from '../../src/check/cli.js';

let dir;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'sloyka-init-')); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const read = (f) => readFileSync(join(dir, f), 'utf8');
const pkg = (scripts) => writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'site', scripts }, null, 2) + '\n');

describe('sloyka-check init', () => {
  it('создаёт AGENTS.md и CLAUDE.md с правилом и встраивает проверку в build', () => {
    mkdirSync(join(dir, 'src'));
    pkg({ build: 'vite build', dev: 'vite' });
    const r = initProject(dir);
    expect(r.dir).toBe('src');
    for (const f of ['AGENTS.md', 'CLAUDE.md']) {
      const t = read(f);
      expect(t).toContain(AGENT_BLOCK_START);
      expect(t).toContain('npx sloyka-check src');
      expect(t).toContain('node_modules/sloyka/agents/sloyka.md');
      expect(t).toMatch(/eslint-disable/);
    }
    expect(JSON.parse(read('package.json')).scripts.build).toBe('sloyka-check src && vite build');
    expect(read('package.json').endsWith('\n')).toBe(true);
  });

  it('повторный запуск ничего не дублирует, свой текст в AGENTS.md сохраняется', () => {
    mkdirSync(join(dir, 'app'));
    pkg({ build: 'next build' });
    writeFileSync(join(dir, 'AGENTS.md'), '# Мой проект\n\nСвои правила.\n');
    initProject(dir);
    initProject(dir);
    const t = read('AGENTS.md');
    expect(t.startsWith('# Мой проект\n\nСвои правила.\n')).toBe(true);
    expect(t.split(AGENT_BLOCK_START).length).toBe(2);
    expect(t.split(AGENT_BLOCK_END).length).toBe(2);
    expect(JSON.parse(read('package.json')).scripts.build).toBe('sloyka-check app && next build');
  });

  it('старый блок заменяется новым', () => {
    pkg({});
    writeFileSync(join(dir, 'CLAUDE.md'), `до\n${AGENT_BLOCK_START}\nстарое\n${AGENT_BLOCK_END}\nпосле\n`);
    initProject(dir);
    const t = read('CLAUDE.md');
    expect(t).not.toContain('старое');
    expect(t.startsWith('до\n')).toBe(true);
    expect(t.trimEnd().endsWith('после')).toBe(true);
  });

  it('нет build — скрипт не выдумывает, но сообщает', () => {
    pkg({ dev: 'vite' });
    const r = initProject(dir);
    expect(JSON.parse(read('package.json')).scripts.build).toBeUndefined();
    expect(r.notes.join(' ')).toMatch(/build/);
  });

  it('папку можно указать; нативная вёрстка — «.»', () => {
    writeFileSync(join(dir, 'index.html'), '<!doctype html>');
    const r = initProject(dir, { dir: '.' });
    expect(read('AGENTS.md')).toContain('npx sloyka-check .');
    expect(r.dir).toBe('.');
    expect(existsSync(join(dir, 'package.json'))).toBe(false);
  });

  it('CLI: sloyka-check init печатает, что сделано, код 0', () => {
    mkdirSync(join(dir, 'src'));
    pkg({ build: 'vite build' });
    const lines = [];
    const code = main(['init'], { cwd: dir, out: (s) => lines.push(s), err: (s) => lines.push(s) });
    expect(code).toBe(0);
    expect(lines.join('\n')).toMatch(/AGENTS\.md/);
    expect(lines.join('\n')).toMatch(/CLAUDE\.md/);
  });
});
