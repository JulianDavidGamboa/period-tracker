import { Tabs } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useLiveCares } from '@/data';
import { useTheme } from '@/theme/useTheme';
import { CareBanner } from '@/ui/cares/CareBanner';
import { usePendingCares } from '@/ui/cares/usePendingCares';
import { floatingBar, useFloatingBar } from '@/ui/floatingBar';
import { usePublishShared } from '@/ui/usePublishShared';

const tabs = [
  { name: 'home', title: 'Inicio', icon: 'M4 11 L12 4 L20 11 V20 H4 Z' },
  { name: 'calendar', title: 'Calendario', icon: 'M4 6 H20 V20 H4 Z M4 10 H20 M8 3 V7 M16 3 V7' },
  { name: 'log', title: 'Registro', icon: 'M12 5 V19 M5 12 H19' },
  {
    name: 'partner',
    title: 'Pareja',
    icon: 'M12 20 C5 15 3 11 5 8 C7 5 11 6 12 9 C13 6 17 5 19 8 C21 11 19 15 12 20 Z',
  },
  {
    name: 'style',
    title: 'Estilo',
    icon: 'M12 3 a9 9 0 1 0 0 18 c3 0 1 -4 3 -5 s6 1 6 -4 c0 -5 -4 -9 -9 -9 Z',
  },
];

export default function EllaTabs() {
  const { colors, fonts, radius } = useTheme();
  const bar = useFloatingBar();
  usePublishShared();
  const pending = usePendingCares();
  useLiveCares(pending.coupleId);
  const badge = pending.cares.length || undefined;

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.deep,
          tabBarInactiveTintColor: colors.text,
          tabBarActiveBackgroundColor: colors.soft,
          tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 11 },
          tabBarHideOnKeyboard: true,
          tabBarItemStyle: { borderRadius: radius.pill, overflow: 'hidden' },
          // La barra flota sobre el contenido; Screen deja el espacio debajo.
          tabBarStyle: {
            position: 'absolute',
            marginHorizontal: floatingBar.side,
            bottom: bar.bottom,
            height: floatingBar.height,
            paddingTop: 6,
            paddingBottom: 6,
            paddingHorizontal: 6,
            borderRadius: radius.pill,
            borderTopWidth: 0,
            backgroundColor: colors.surface,
            boxShadow: `0 8px 24px ${colors.shadow}`,
          },
          sceneStyle: { backgroundColor: colors.bg },
        }}
      >
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarBadge: tab.name === 'partner' ? badge : undefined,
              tabBarBadgeStyle: { backgroundColor: colors.deep, color: colors.surface },
              tabBarIcon: ({ color }) => (
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  <Path
                    d={tab.icon}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              ),
            }}
          />
        ))}
      </Tabs>
      <CareBanner count={pending.cares.length} />
    </>
  );
}
