import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

export function Heart({ filled, size = 26 }: { filled: boolean; size?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 21 C5 16 2 12 2 8.5 C2 5.5 4.5 3.5 7.2 3.5 C9.3 3.5 11 4.8 12 6.5 C13 4.8 14.7 3.5 16.8 3.5 C19.5 3.5 22 5.5 22 8.5 C22 12 19 16 12 21 Z"
        fill={filled ? colors.primary : colors.surface}
        stroke={colors.deep}
        strokeWidth={1.2}
      />
    </Svg>
  );
}
