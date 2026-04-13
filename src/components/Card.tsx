import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { borderRadius, shadows, spacing, useTheme } from '../theme';

interface Props {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
  glass?: boolean;
}

export default function Card({
  children,
  style,
  padded = true,
  glass = false,
}: Props) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.white },
        glass && {
          backgroundColor: colors.glassBg,
          borderWidth: 1,
          borderColor: colors.glassBorder,
        },
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  padded: {
    padding: spacing.lg,
  },
});
