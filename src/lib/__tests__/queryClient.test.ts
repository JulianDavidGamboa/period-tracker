import { focusManager } from '@tanstack/react-query';
import { AppState } from 'react-native';

import '../queryClient';

jest.mock('react-native', () => {
  const listeners: ((state: string) => void)[] = [];
  return {
    AppState: {
      listeners,
      addEventListener: (_type: string, listener: (state: string) => void) => {
        listeners.push(listener);
        return { remove: () => {} };
      },
    },
  };
});

const { listeners } = AppState as unknown as { listeners: ((state: string) => void)[] };

test('volver a la app cuenta como volver a mirar la pantalla', () => {
  const unsubscribe = focusManager.subscribe(() => {});
  listeners.forEach((listener) => listener('background'));
  expect(focusManager.isFocused()).toBe(false);
  listeners.forEach((listener) => listener('active'));
  expect(focusManager.isFocused()).toBe(true);
  unsubscribe();
});
