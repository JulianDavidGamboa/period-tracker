import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing } from 'react-native';

/** Flotación suave de la mascota: 3,2 s, ±6 px. */
export function Float({ children }: { children: ReactNode }) {
  const [offset] = useState(() => new Animated.Value(6));

  useEffect(() => {
    const move = (toValue: number) =>
      Animated.timing(offset, {
        toValue,
        duration: 1600,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([move(-6), move(6)]));
    loop.start();
    return () => loop.stop();
  }, [offset]);

  return <Animated.View style={{ transform: [{ translateY: offset }] }}>{children}</Animated.View>;
}
