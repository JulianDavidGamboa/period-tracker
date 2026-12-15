import { focusManager } from '@tanstack/react-query';

import '../queryClient';

const mockListeners: ((state: string) => void)[] = [];

jest.mock('react-native', () => ({
  AppState: {
    addEventListener: (_type: string, listener: (state: string) => void) => {
      mockListeners.push(listener);
      return { remove: () => {} };
    },
  },
}));

test('volver a la app cuenta como volver a mirar la pantalla', () => {
  const unsubscribe = focusManager.subscribe(() => {});
  mockListeners.forEach((listener) => listener('background'));
  expect(focusManager.isFocused()).toBe(false);
  mockListeners.forEach((listener) => listener('active'));
  expect(focusManager.isFocused()).toBe(true);
  unsubscribe();
});
