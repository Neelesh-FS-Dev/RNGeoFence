import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { borderRadius, colors, shadows, spacing } from '../theme';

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
  return (
    <View
      style={[
        styles.card,
        glass && styles.glass,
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
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  glass: {
    backgroundColor: colors.glassBg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  padded: {
    padding: spacing.lg,
  },
});
