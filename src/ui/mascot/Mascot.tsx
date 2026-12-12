import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

import { faces, mascotNames, type Accessory, type MascotKind, type Mood } from './data';

type Props = {
  kind: MascotKind;
  mood?: Mood;
  accessory?: Accessory;
  size?: number;
};

export function Mascot({ kind, mood = 'feliz', accessory, size = 120 }: Props) {
  const { colors } = useTheme();
  const { primary, deep, ink, heart } = colors;
  const face = faces[mood];
  const eyeColor = face.heartEyes ? heart : ink;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      accessibilityRole="image"
      accessibilityLabel={`${mascotNames[kind]}, ánimo ${mood}`}
      style={{ overflow: 'visible' }}
    >
      {kind === 'luna' && (
        <>
          <Path
            d="M86 22 C86 17 92 15 94 20 C96 15 102 17 102 22 C102 27 94 32 94 32 C94 32 86 27 86 22 Z"
            fill={deep}
            opacity=".85"
          />
          <Circle cx="60" cy="66" r="44" fill={primary} />
        </>
      )}
      {kind === 'gata' && (
        <>
          <Path
            d="M22 50 L26 14 L54 30 Z M98 50 L94 14 L66 30 Z"
            fill={primary}
            stroke={primary}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <Path d="M30 38 L32 24 L45 31 Z M90 38 L88 24 L75 31 Z" fill={deep} opacity=".45" />
          <Circle cx="60" cy="66" r="44" fill={primary} />
          <Path
            d="M10 74 L30 76 M12 85 L30 82 M110 74 L90 76 M108 85 L90 82"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".6"
          />
        </>
      )}
      {kind === 'perro' && (
        <>
          <Circle cx="60" cy="66" r="44" fill={primary} />
          <Ellipse
            cx="22"
            cy="58"
            rx="12"
            ry="26"
            fill={deep}
            opacity=".8"
            transform="rotate(18 22 58)"
          />
          <Ellipse
            cx="98"
            cy="58"
            rx="12"
            ry="26"
            fill={deep}
            opacity=".8"
            transform="rotate(-18 98 58)"
          />
          <Circle cx="82" cy="42" r="10" fill={deep} opacity=".22" />
          <Ellipse cx="60" cy="73" rx="4.5" ry="3.2" fill={ink} />
        </>
      )}
      {kind === 'pollita' && (
        <>
          <Circle cx="51" cy="24" r="8" fill="#F07A7A" />
          <Circle cx="60" cy="19" r="8" fill="#F07A7A" />
          <Circle cx="69" cy="24" r="8" fill="#F07A7A" />
          <Circle cx="60" cy="66" r="44" fill={primary} />
          <Ellipse
            cx="17"
            cy="78"
            rx="10"
            ry="17"
            fill={deep}
            opacity=".35"
            transform="rotate(20 17 78)"
          />
          <Ellipse
            cx="103"
            cy="78"
            rx="10"
            ry="17"
            fill={deep}
            opacity=".35"
            transform="rotate(-20 103 78)"
          />
          <Path
            d="M54 70 L66 70 L60 76 Z"
            fill="#F5A23C"
            stroke="#F5A23C"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === 'pez' && (
        <>
          <Path
            d="M96 66 L118 44 L116 88 Z"
            fill={deep}
            opacity=".75"
            stroke={deep}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <Path d="M44 30 Q60 8 80 30 Z" fill={deep} opacity=".75" />
          <Ellipse cx="58" cy="66" rx="48" ry="40" fill={primary} />
          <Circle cx="14" cy="34" r="4" fill="none" stroke={deep} strokeWidth="2" opacity=".6" />
          <Circle cx="22" cy="20" r="6" fill="none" stroke={deep} strokeWidth="2" opacity=".6" />
        </>
      )}
      {kind === 'nube' && (
        <>
          <Circle cx="34" cy="74" r="24" fill={primary} />
          <Circle cx="86" cy="74" r="24" fill={primary} />
          <Circle cx="60" cy="54" r="32" fill={primary} />
          <Rect x="34" y="60" width="52" height="38" fill={primary} />
        </>
      )}
      {kind === 'fresa' && (
        <>
          <Path
            d="M60 114 C28 102 14 78 16 56 C18 38 40 30 60 34 C80 30 102 38 104 56 C106 78 92 102 60 114 Z"
            fill={primary}
          />
          <Path
            d="M38 36 L48 22 L56 32 L60 16 L64 32 L72 22 L82 36 Q60 44 38 36 Z"
            fill="#7CC08E"
          />
          <Path
            d="M30 60 l0 4 M90 60 l0 4 M36 92 l0 4 M84 92 l0 4 M60 102 l0 4"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".75"
          />
        </>
      )}

      <Ellipse cx="44" cy="48" rx="9" ry="5" fill="#FFFFFF" opacity=".4" />
      <Ellipse cx="36" cy="77" rx="7" ry="4.5" fill="#FFFFFF" opacity=".55" />
      <Ellipse cx="84" cy="77" rx="7" ry="4.5" fill="#FFFFFF" opacity=".55" />
      {face.brows && (
        <Path d={face.brows} fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      )}
      <Path
        d={face.eyes}
        fill={face.filledEyes ? eyeColor : 'none'}
        stroke={face.filledEyes ? 'none' : ink}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d={face.mouth}
        fill={face.filledMouth ? ink : 'none'}
        stroke={ink}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {face.tear && <Path d="M82 72 Q78 79 82 82 Q86 79 82 72 Z" fill="#8EC5F2" />}
      {face.sweat && <Path d="M94 38 Q89 46 94 50 Q99 46 94 38 Z" fill="#8EC5F2" />}

      {accessory === 'bolsa' && (
        <>
          <Rect x="78" y="92" width="30" height="22" rx="9" fill={deep} />
          <Rect x="88" y="87" width="10" height="7" rx="2" fill={ink} />
          <Path
            d="M84 101 H102 M84 106 H102"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".6"
          />
          <Path
            d="M8 18 H16 L8 26 H16 M20 8 H26 L20 14 H26"
            fill="none"
            stroke={deep}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {accessory === 'flor' && (
        <>
          <G transform="translate(24 34)">
            <Circle cx="0" cy="-7" r="6" fill="#FFFFFF" />
            <Circle cx="7" cy="0" r="6" fill="#FFFFFF" />
            <Circle cx="0" cy="7" r="6" fill="#FFFFFF" />
            <Circle cx="-7" cy="0" r="6" fill="#FFFFFF" />
            <Circle cx="0" cy="0" r="5" fill={deep} />
          </G>
        </>
      )}
      {accessory === 'brillos' && (
        <>
          <Path
            d="M8 44 L10 50 L16 52 L10 54 L8 60 L6 54 L0 52 L6 50 Z M112 50 L113.5 54.5 L118 56 L113.5 57.5 L112 62 L110.5 57.5 L106 56 L110.5 54.5 Z M18 100 L19.5 104.5 L24 106 L19.5 107.5 L18 112 L16.5 107.5 L12 106 L16.5 104.5 Z"
            fill={deep}
          />
        </>
      )}
      {accessory === 'manta' && (
        <>
          <Path
            d="M14 92 Q60 106 106 92 Q107 104 98 112 Q60 122 22 112 Q13 104 14 92 Z"
            fill="#FFFFFF"
            stroke={deep}
            strokeWidth="2.5"
          />
          <Path
            d="M32 106 L38 100 M56 110 L62 104 M80 108 L86 102"
            stroke={deep}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".5"
          />
        </>
      )}
      {accessory === 'corazones' && (
        <>
          <Path
            d="M14 30 C8 25 7 22 9 20 C11 18 13 19 14 21 C15 19 17 18 19 20 C21 22 20 25 14 30 Z M106 96 C100 91 99 88 101 86 C103 84 105 85 106 87 C107 85 109 84 111 86 C113 88 112 91 106 96 Z"
            fill="#F0628F"
          />
        </>
      )}
    </Svg>
  );
}
