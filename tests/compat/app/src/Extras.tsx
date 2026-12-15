// Дополнительная страница для проверки: флажки и переключатель (в шаблоне админки их нет).
import { Card, Checkbox, Page, Stack, Switch, Text } from 'sloyka';

export function Extras() {
  return (
    <Page>
      <Card>
        <Stack gap="3">
          <Text>Флажки и переключатель</Text>
          <Checkbox name="agree" value="yes" defaultChecked>Согласен с условиями</Checkbox>
          <Checkbox name="news" value="yes">Присылать новости</Checkbox>
          <Switch defaultChecked>Уведомления</Switch>
        </Stack>
      </Card>
    </Page>
  );
}
