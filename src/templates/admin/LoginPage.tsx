// Страница входа. Проверку логина и пароля делает ваш сервер; здесь — демо-пара admin / admin.
import { useState } from 'react';
import { Login, Page } from '../../../index';
import { BRAND } from './AdminLayout';

export const DEMO_LOGIN = { username: 'admin', password: 'admin' };

export function LoginPage({ onLogin }: { onLogin?: (username: string) => void }) {
  const [error, setError] = useState<string>();
  return (
    <Page width="narrow">
      <Login
        brand={BRAND}
        error={error}
        footer="Демо-вход: admin / admin"
        onSubmit={({ username, password }) => {
          if (username === DEMO_LOGIN.username && password === DEMO_LOGIN.password) { setError(undefined); onLogin?.(username); }
          else setError('Неверный логин или пароль');
        }}
      />
    </Page>
  );
}
