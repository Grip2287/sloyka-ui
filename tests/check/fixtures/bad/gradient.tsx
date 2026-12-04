// expect: no-custom-gradient@9, no-custom-gradient@16, no-custom-gradient@19, no-custom-gradient@22, no-custom-gradient@41, no-custom-gradient@44
// expect: no-component-classname-style@21, no-component-classname-style@38, no-native-elements@40, no-native-elements@42, no-native-elements@45
// Свои градиенты из токенов --sl-* в JS: style-объект, строка, styled-components, SVG. Отформатировано Prettier.
import styled from 'styled-components';
import { Card, DonutChart } from 'sloyka';

const ring = {
  borderRadius: '50%',
  background: `conic-gradient(
    var(--sl-viz-1) 0 40%,
    var(--sl-viz-2) 40% 75%,
    var(--sl-viz-3) 75% 100%
  )`,
};

const stripe = 'linear-gradient(90deg, var(--sl-ok), var(--sl-warn))';

const kind = 'radial';
const glow = `${kind}-gradient(var(--sl-viz-1), transparent)`;

const Bars = styled(Card)`
  background: repeating-conic-gradient(
    var(--sl-viz-1) 0 10%,
    var(--sl-viz-2) 10% 20%
  );
`;

export function Usage() {
  return (
    <Card accent="ok">
      <DonutChart
        title="Диски"
        items={[
          { label: 'Занято', value: 40, tone: 'warn' },
          { label: 'Свободно', value: 60 },
        ]}
      />
      <Card style={ring}>Самодельное кольцо</Card>
      <Bars>{stripe + glow}</Bars>
      <svg viewBox="0 0 10 10">
        <linearGradient id="g">
          <stop offset="0" stopColor="var(--sl-viz-1)" />
        </linearGradient>
        <radialGradient id="r" />
        <circle fill="url(#g)" r="5" />
      </svg>
    </Card>
  );
}
