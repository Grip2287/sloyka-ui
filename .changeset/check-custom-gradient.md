---
"sloyka": patch
---

`sloyka-check`: новое правило `no-custom-gradient` — свой градиент считается нарушением, даже если он собран из токенов `--sl-*`. Ловятся `linear-`/`radial-`/`conic-gradient()` (с `repeating-` и `-webkit-`) в CSS, `<style>`, атрибуте и объекте `style`, строках и CSS-in-JS, в том числе значение, которое Prettier перенёс на несколько строк, а также SVG `<linearGradient>`/`<radialGradient>` в JSX и `.html`. Работает одинаково в CLI, ESLint (`sloyka/no-custom-gradient`) и Stylelint. Сообщение подсказывает, чем заменить: доли целого рисуют DonutChart (цвет части — проп `tone` у `items`) и ShareBar.

Инструкция для агентов (`agents/sloyka.md`) и скилл Claude: новый раздел «Самопроверка через `sloyka-check` — обязательно» — запускать после каждой правки и перед сдачей, показывать итог, не прятать нарушения, перепроверять после Prettier; запрет своих градиентов даже из токенов `--sl-*`.
