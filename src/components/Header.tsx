import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography, useTheme } from '../theme';

interface Props {
  title: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

export default function Header({ title, onBack, rightElement, style }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + spacing.sm,
          backgroundColor: colors.white,
          borderBottomColor: colors.gray200,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.side}>
          {onBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.backButton}
              hitSlop={HIT_SLOP}
            >
              <Ionicons name="chevron-back" size={22} color={colors.primary} />
              <Text style={[styles.backLabel, { color: colors.primary }]}>
                Back
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text
          style={[styles.title, { color: colors.gray900 }]}
          numberOfLines={1}
        >
          {title}
        </Text>

        <View style={[styles.side, styles.rightSide]}>{rightElement}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  side: {
    width: 80,
  },
  rightSide: {
    alignItems: 'flex-end',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  backLabel: {
    ...typography.bodyBold,
  },
  title: {
    ...typography.h3,
    flex: 1,
    textAlign: 'center',
  },
});
