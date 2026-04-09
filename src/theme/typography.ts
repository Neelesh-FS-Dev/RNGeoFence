import { Platform } from 'react-native';
import { scale } from './spacing';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography = {
  h1: {
    fontFamily,
    fontSize: scale(28),
    fontWeight: '700' as const,
    lineHeight: scale(34),
  },
  h2: {
    fontFamily,
    fontSize: scale(22),
    fontWeight: '700' as const,
    lineHeight: scale(28),
  },
  h3: {
    fontFamily,
    fontSize: scale(18),
    fontWeight: '600' as const,
    lineHeight: scale(24),
  },
  body: {
    fontFamily,
    fontSize: scale(15),
    fontWeight: '400' as const,
    lineHeight: scale(22),
  },
  bodyBold: {
    fontFamily,
    fontSize: scale(15),
    fontWeight: '600' as const,
    lineHeight: scale(22),
  },
  caption: {
    fontFamily,
    fontSize: scale(13),
    fontWeight: '400' as const,
    lineHeight: scale(18),
  },
  captionBold: {
    fontFamily,
    fontSize: scale(13),
    fontWeight: '600' as const,
    lineHeight: scale(18),
  },
  small: {
    fontFamily,
    fontSize: scale(11),
    fontWeight: '400' as const,
    lineHeight: scale(16),
  },
  button: {
    fontFamily,
    fontSize: scale(16),
    fontWeight: '700' as const,
    lineHeight: scale(22),
  },
};
