// Готовый шаблон сайта: шапка, рабочая область, подвал внизу окна.
import { Footer, Page, PageHeader, Grid, LinkCard, Stack, Text } from '../../react';
import { SiteHeader, FOOT, themed } from './demo';

export default {
  title: 'Каркас/Сайт',
  parameters: {
    layout: 'fullscreen', pair: false,
    docs: { description: { component: 'Шаблон страницы сайта из Header, Page и Footer. Для админки — «Шаблоны/Админка магазина»: Shell с боковым меню и подвалом.' } },
  },
};

/** Готовый шаблон страницы сайта: шапка, рабочая область, подвал внизу окна. */
export const Default = {
  name: 'Сайт',
  parameters: { docs: { description: { story: 'Шапка сверху, рабочая область по центру (`Page width="wide"`), подвал прижат к низу окна. Сузьте окно — разделы уйдут под кнопку «Меню».' } } },
  render: () => themed(
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', background: 'var(--sl-bg)' }}>
      <SiteHeader />
      <div style={{ flex: 1 }}>
        <Page width="wide">
          <Stack gap={4}>
            <PageHeader title="Возможности" />
            <Grid>
              <LinkCard icon="camera" title="Камеры" text="Живое видео и записи со всех объектов." href="#cameras" />
              <LinkCard icon="shield" title="Датчики" text="Периметр, двери, температура и протечки." href="#sensors" />
              <LinkCard icon="journal" title="Журнал" text="Кто, что и когда сделал — по дням." href="#journal" />
            </Grid>
            <Text>Здесь рабочая область страницы: любые компоненты Sloyka.</Text>
          </Stack>
        </Page>
      </div>
      <Footer text="© 2026 «Пульт»" links={FOOT} />
    </div>,
  ),
};

