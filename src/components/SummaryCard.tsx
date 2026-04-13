import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import {
  Ionicons,
  IoniconsIconName,
} from '@react-native-vector-icons/ionicons';
import { borderRadius, spacing, typography, useTheme } from '../theme';

interface Props {
  icon: IoniconsIconName;
  iconColor?: string;
  iconBg?: string;
  label: string;
  value: string;
  style?: ViewStyle;
}

function SummaryCard({ icon, iconColor, iconBg, label, value, style }: Props) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.white,
          shadowColor: colors.shadow,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: iconBg ?? colors.primarySoft },
        ]}
      >
        <Ionicons name={icon} size={18} color={iconColor ?? colors.primary} />
      </View>
      <Text style={[styles.value, { color: colors.gray900 }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.label, { color: colors.gray500 }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export default React.memo(SummaryCard);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.bodyBold,
    marginBottom: 2,
  },
  label: {
    ...typography.small,
  },
});
