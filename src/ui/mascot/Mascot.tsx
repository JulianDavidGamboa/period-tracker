import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

import {
  accessoryPaths,
  dropPaths,
  faces,
  kindPaths,
  mascotNames,
  type Accessory,
  type MascotKind,
  type Mood,
} from './data';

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
          <Path d={kindPaths.lunaHeart} fill={deep} opacity=".85" />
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
            d={kindPaths.beak}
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
            d={kindPaths.fishTail}
            fill={deep}
            opacity=".75"
            stroke={deep}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <Path d={kindPaths.fishFin} fill={deep} opacity=".75" />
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
          <Path d={kindPaths.leaves} fill="#7CC08E" />
          <Path
            d={kindPaths.seeds}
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
      {face.tear && <Path d={dropPaths.tear} fill="#8EC5F2" />}
      {face.sweat && <Path d={dropPaths.sweat} fill="#8EC5F2" />}

      {accessory === 'bolsa' && (
        <>
          <Rect x="78" y="92" width="30" height="22" rx="9" fill={deep} />
          <Rect x="88" y="87" width="10" height="7" rx="2" fill={ink} />
          <Path
            d={accessoryPaths.bolsaLines}
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".6"
          />
          <Path
            d={accessoryPaths.bolsaZzz}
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
          <Path d={accessoryPaths.brillos} fill={deep} />
        </>
      )}
      {accessory === 'manta' && (
        <>
          <Path d={accessoryPaths.manta} fill="#FFFFFF" stroke={deep} strokeWidth="2.5" />
          <Path
            d={accessoryPaths.mantaStitches}
            stroke={deep}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".5"
          />
        </>
      )}
      {accessory === 'corazones' && (
        <>
          <Path d={accessoryPaths.corazones} fill="#F0628F" />
        </>
      )}
    </Svg>
  );
}
