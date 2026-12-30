import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

// En React Native hay que avisarle cuándo la app vuelve a primer plano.
focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener('change', (state) => {
    setFocused(state === 'active');
  });
  return () => subscription.remove();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});
