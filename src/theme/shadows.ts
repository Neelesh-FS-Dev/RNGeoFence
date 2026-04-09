import { Platform, ViewStyle } from 'react-native';
import { colors } from './colors';

function shadow(elevation: number): ViewStyle {
  if (Platform.OS === 'android') {
    return { elevation };
  }
  return {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: Math.round(elevation / 2) },
    shadowOpacity: 0.08 + elevation * 0.02,
    shadowRadius: elevation * 1.2,
  };
}

export const shadows = {
  sm: shadow(2),
  md: shadow(4),
  lg: shadow(8),
  xl: shadow(12),
};
