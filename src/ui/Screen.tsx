import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

import { useFloatingBar } from './floatingBar';

type Props = {
  children: ReactNode;
  back?: boolean;
  /** true en las pantallas con la barra de pestañas flotante. */
  tabs?: boolean;
};

export function Screen({ children, back, tabs }: Props) {
  const bar = useFloatingBar();
  const { colors, spacing, radius } = useTheme();

  return (
    <SafeAreaView
      edges={tabs ? ['top', 'left', 'right'] : undefined}
      style={[styles.flex, { backgroundColor: colors.bg }]}
    >
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            { padding: spacing.xl, gap: spacing.lg },
            tabs && { paddingBottom: bar.space + spacing.lg },
          ]}
        >
          {back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              onPress={() => router.back()}
              style={[styles.back, { backgroundColor: colors.surface, borderRadius: radius.pill }]}
            >
              <Svg width={20} height={20} viewBox="0 0 24 24">
                <Path
                  d="M15 5 L8 12 L15 19"
                  fill="none"
                  stroke={colors.deep}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
          )}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
