// Разворачивает каскадные слои (@layer) в обычный CSS для старых браузеров.
// Браузер без @layer (Chrome до 99, Firefox до 97, Safari до 15.4) выбрасывает блок слоя целиком — страница
// остаётся без стилей. Здесь блоки слоёв собираются по порядку из объявления `@layer a, b, c;`, внутри слоя
// порядок исходника сохраняется, правила вне слоёв идут последними (как в каскаде: они сильнее слоёв).
// Внешний вид не меняется: внутри Sloyka правила разных слоёв не спорят специфичностью (база — через :where),
// что проверяется попиксельным сравнением страниц компонентов.

/** Конец блока, открытого фигурной скобкой в позиции open; строки и комментарии пропускаются. */
function blockEnd(css, open) {
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") {
      i++;
      while (i < css.length && css[i] !== c) i += css[i] === '\\' ? 2 : 1;
    } else if (c === '/' && css[i + 1] === '*') {
      i = css.indexOf('*/', i + 2) + 1;
    } else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i;
  }
  throw new Error('flatten-layers: незакрытая фигурная скобка');
}

/** CSS без @layer: блоки слоёв по порядку слоёв, затем всё вне слоёв. */
export function flattenLayers(css) {
  const order = [];
  const layers = new Map();
  const rest = [];
  const add = (name) => { if (!layers.has(name)) { layers.set(name, []); order.push(name); } };
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf('@layer', i);
    if (at < 0) { rest.push(css.slice(i)); break; }
    // @layer встречается только на верхнем уровне: внутри слоёв Sloyka других слоёв нет
    rest.push(css.slice(i, at));
    const semi = css.indexOf(';', at);
    const brace = css.indexOf('{', at);
    if (semi >= 0 && (brace < 0 || semi < brace)) {
      for (const n of css.slice(at + 6, semi).split(',')) add(n.trim());
      i = semi + 1;
      continue;
    }
    const name = css.slice(at + 6, brace).trim();
    if (!name || name.includes(',')) throw new Error(`flatten-layers: безымянный или составной слой «${name}»`);
    add(name);
    const end = blockEnd(css, brace);
    layers.get(name).push(css.slice(brace + 1, end));
    i = end + 1;
  }
  const body = order.flatMap((n) => layers.get(n)).join('\n');
  const outside = rest.join('').trim();
  if (/@layer\b/.test(body)) throw new Error('flatten-layers: вложенный @layer не поддерживается');
  return `${dedent(body)}\n${outside ? `${outside}\n` : ''}`;
}

/** Убирает отступ, который давал блок слоя. */
function dedent(s) {
  return s.split('\n').map((l) => l.replace(/^ {2}/, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Условие контейнерного запроса → то же условие для @media (ширина окна вместо ширины блока). */
function mediaCondition(cond) {
  return cond
    .replace(/\(\s*width\s*<=\s*([^)]+?)\s*\)/g, '(max-width: $1)')
    .replace(/\(\s*width\s*>=\s*([^)]+?)\s*\)/g, '(min-width: $1)');
}

/**
 * Браузеры без контейнерных запросов (Chrome до 105, Firefox до 110, Safari до 16) выбрасывают @container
 * целиком — узкая раскладка (крошки, вкладки, пагинация, даты, графики) не включилась бы никогда.
 * После каждого @container верхнего уровня добавляется тот же блок по ширине окна — только для таких браузеров.
 */
export function containerFallbacks(css) {
  let out = '';
  let i = 0;
  for (let at = css.indexOf('@container', i); at >= 0; at = css.indexOf('@container', i)) {
    const brace = css.indexOf('{', at);
    const end = blockEnd(css, brace);
    const cond = css.slice(at + '@container'.length, brace).trim();
    const body = css.slice(brace + 1, end);
    out += css.slice(i, end + 1);
    out += `\n\n@supports not (container-type: inline-size) {\n  @media ${mediaCondition(cond)} {${body}}\n}`;
    i = end + 1;
  }
  return out + css.slice(i);
}
