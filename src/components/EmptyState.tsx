import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { spacing, typography, useTheme } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
  style?: ViewStyle;
  children?: React.ReactNode;
}

export default function EmptyState({
  title,
  subtitle,
  style,
  children,
}: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      <Ionicons
        name="calendar-outline"
        size={48}
        color={colors.gray300}
        style={styles.icon}
      />
      <Text style={[styles.title, { color: colors.gray700 }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.gray500 }]}>
          {subtitle}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  icon: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    marginTop: spacing.sm,
    textAlign: 'center',
    lineHeight: 22,
  },
});
