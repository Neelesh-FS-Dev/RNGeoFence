import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BASE_WIDTH = 375;

export function wp(percentage: number): number {
  return PixelRatio.roundToNearestPixel((SCREEN_WIDTH * percentage) / 100);
}

export function hp(percentage: number): number {
  return PixelRatio.roundToNearestPixel((SCREEN_HEIGHT * percentage) / 100);
}

export function scale(size: number): number {
  return PixelRatio.roundToNearestPixel((size * SCREEN_WIDTH) / BASE_WIDTH);
}

export const spacing = {
  xs: scale(4),
  sm: scale(8),
  md: scale(12),
  lg: scale(16),
  xl: scale(20),
  xxl: scale(24),
  xxxl: scale(32),
};

export const borderRadius = {
  sm: scale(6),
  md: scale(10),
  lg: scale(14),
  xl: scale(20),
  full: 9999,
};

export { SCREEN_WIDTH, SCREEN_HEIGHT };
