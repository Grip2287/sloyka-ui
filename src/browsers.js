// Нижняя граница браузеров, в которых Sloyka открывается и работает (стенды, киоски, рабочие места без обновлений).
// Одна на всё: CSS собирается lightningcss, React-модули — Vite (esbuild). Меняете здесь — меняйте и docs/GUIDE.md.
//   Chrome, Edge, Яндекс Браузер, Opera — на Chromium 88+ (январь 2021);
//   Firefox 84+ (декабрь 2020); Safari 14.1+ и iOS 14.5+ (апрель 2021).
// Ниже этих версий нет CSS-переменных в нужном объёме, gap у flex и :is() — на них Sloyka не собрать.
export const BROWSERS = { chrome: 88, edge: 88, firefox: 84, safari: 14.1, ios: 14.5 };

const ver = (v) => {
  const [major, minor = 0] = String(v).split('.').map(Number);
  return (major << 16) | (minor << 8);
};

/** Цели для lightningcss: чего браузеры не умеют, то он переписывает или дополняет префиксами. */
export const lightningTargets = () => ({
  chrome: ver(BROWSERS.chrome), edge: ver(BROWSERS.edge), firefox: ver(BROWSERS.firefox),
  safari: ver(BROWSERS.safari), ios_saf: ver(BROWSERS.ios),
});

/** Цели для esbuild (build.target в Vite): синтаксис новее этих браузеров переписывается. */
export const esbuildTargets = () => Object.entries(BROWSERS).map(([b, v]) => `${b}${v}`);

/** Те же версии строками browserslist — для Next.js, Webpack, CRA, Babel, Autoprefixer (поле "browserslist" в package.json). */
export const browserslist = () => [
  `chrome >= ${BROWSERS.chrome}`, `edge >= ${BROWSERS.edge}`, `firefox >= ${BROWSERS.firefox}`,
  `safari >= ${BROWSERS.safari}`, `ios_saf >= ${BROWSERS.ios}`,
];
