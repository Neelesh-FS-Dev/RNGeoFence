import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { borderRadius, shadows, spacing, typography, useTheme } from '../theme';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  icon?: string;
  iconColor?: string;
  onDismiss: () => void;
}

export default function ConfirmModal({
  visible,
  title,
  message,
  icon = 'checkmark-circle',
  iconColor,
  onDismiss,
}: Props) {
  const { colors } = useTheme();
  const resolvedIconColor = iconColor ?? colors.success;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onDismiss}
      >
        <View
          style={[styles.card, { backgroundColor: colors.white }]}
          onStartShouldSetResponder={() => true}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: resolvedIconColor + '18' },
            ]}
          >
            <Ionicons name={icon as any} size={32} color={resolvedIconColor} />
          </View>
          <Text style={[styles.title, { color: colors.gray900 }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.gray500 }]}>
            {message}
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={onDismiss}
          >
            <Text style={styles.buttonText}>OK</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  card: {
    width: '100%',
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
    ...shadows.xl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  button: {
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxxl * 2,
  },
  buttonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
});
