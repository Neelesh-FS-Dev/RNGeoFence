import React from 'react';
import { StyleSheet, Text, ViewStyle } from 'react-native';
import { borderRadius, colors, spacing, typography } from '../theme';

type Variant = 'success' | 'error' | 'warning' | 'info';

interface Props {
  label: string;
  variant?: Variant;
  style?: ViewStyle;
}

const VARIANT_COLORS: Record<Variant, { bg: string; text: string }> = {
  success: { bg: colors.successLight, text: colors.successDark },
  error: { bg: colors.errorLight, text: colors.error },
  warning: { bg: colors.warningLight, text: colors.warning },
  info: { bg: '#EEF2FF', text: colors.primary },
};

export default function Badge({ label, variant = 'success', style }: Props) {
  const { bg, text } = VARIANT_COLORS[variant];

  return (
    <Text style={[styles.badge, { backgroundColor: bg, color: text }, style]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    ...typography.small,
    fontWeight: '600',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
});
