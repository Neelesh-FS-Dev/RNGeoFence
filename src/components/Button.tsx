import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { borderRadius, colors, shadows, spacing, typography } from '../theme';

type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'outline';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  compact?: boolean;
}

const VARIANT_MAP: Record<
  Variant,
  { bg: string; text: string; border?: string }
> = {
  primary: { bg: colors.primary, text: colors.white },
  secondary: { bg: colors.gray100, text: colors.gray800 },
  success: { bg: colors.success, text: colors.white },
  danger: { bg: colors.error, text: colors.white },
  outline: { bg: 'transparent', text: colors.primary, border: colors.gray300 },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  compact = false,
}: Props) {
  const v = VARIANT_MAP[variant];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        compact && styles.compact,
        { backgroundColor: v.bg },
        v.border ? { borderWidth: 1.5, borderColor: v.border } : undefined,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <Text
          style={[
            compact ? styles.compactText : styles.text,
            { color: isDisabled ? colors.gray400 : v.text },
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    ...shadows.sm,
  },
  compact: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 40,
    borderRadius: borderRadius.lg,
  },
  text: {
    ...typography.button,
  },
  compactText: {
    ...typography.captionBold,
  },
  disabled: {
    opacity: 0.45,
  },
});
