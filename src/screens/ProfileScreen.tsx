import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Ionicons,
  IoniconsIconName,
} from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../components';
import { DEMO_PROFILE } from '../constants';
import { borderRadius, spacing, typography, useTheme } from '../theme';
import { ColorPalette } from '../theme';

interface InfoRowProps {
  icon: IoniconsIconName;
  iconColor?: string;
  label: string;
  value: string;
  colors: ColorPalette;
}

function InfoRow({ icon, iconColor, label, value, colors }: InfoRowProps) {
  return (
    <View style={[infoStyles.row, { borderBottomColor: colors.gray100 }]}>
      <View style={infoStyles.left}>
        <Ionicons name={icon} size={18} color={iconColor ?? colors.gray500} />
        <Text style={[infoStyles.label, { color: colors.gray700 }]}>
          {label}
        </Text>
      </View>
      <Text style={[infoStyles.value, { color: colors.gray900 }]}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    ...typography.body,
  },
  value: {
    ...typography.bodyBold,
    maxWidth: '50%',
    textAlign: 'right',
  },
});

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme, mode } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.gray50 }]}>
      <Header title="Profile" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar + Name */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={40} color="#FFFFFF" />
          </View>
          <Text style={[styles.name, { color: colors.gray900 }]}>
            {DEMO_PROFILE.employeeName}
          </Text>
          <Text style={[styles.department, { color: colors.gray500 }]}>
            {DEMO_PROFILE.department}
          </Text>
          <View
            style={[styles.idBadge, { backgroundColor: colors.primarySoft }]}
          >
            <Ionicons name="id-card-outline" size={14} color={colors.primary} />
            <Text style={[styles.idText, { color: colors.primary }]}>
              {DEMO_PROFILE.employeeId}
            </Text>
          </View>
        </View>

        {/* Employee Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>
            Employee Details
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <InfoRow
              icon="person-outline"
              label="Name"
              value={DEMO_PROFILE.employeeName}
              colors={colors}
            />
            <InfoRow
              icon="briefcase-outline"
              label="Department"
              value={DEMO_PROFILE.department}
              colors={colors}
            />
            <InfoRow
              icon="card-outline"
              label="Employee ID"
              value={DEMO_PROFILE.employeeId}
              colors={colors}
            />
          </View>
        </View>

        {/* Office Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>
            Office & Geofence
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <InfoRow
              icon="business-outline"
              iconColor={colors.primary}
              label="Office"
              value={DEMO_PROFILE.officeName}
              colors={colors}
            />
            <InfoRow
              icon="locate-outline"
              iconColor={colors.success}
              label="Geofence Radius"
              value={`${DEMO_PROFILE.geofenceRadius}m`}
              colors={colors}
            />
          </View>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>
            Appearance
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <View
              style={[styles.themeRow, { borderBottomColor: colors.gray100 }]}
            >
              <View style={styles.themeLeft}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={18}
                  color={isDark ? colors.primary : colors.warning}
                />
                <Text style={[infoStyles.label, { color: colors.gray700 }]}>
                  Dark Mode
                </Text>
              </View>
              <TouchableOpacity
                onPress={toggleTheme}
                style={[
                  styles.toggle,
                  {
                    backgroundColor: isDark ? colors.primary : colors.gray200,
                  },
                ]}
                activeOpacity={0.8}
              >
                <View
                  style={[styles.toggleKnob, isDark && styles.toggleKnobActive]}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.themeModeRow}>
              <Text style={[styles.themeModeLabel, { color: colors.gray500 }]}>
                {mode === 'system'
                  ? 'Following system'
                  : mode === 'dark'
                  ? 'Always dark'
                  : 'Always light'}
              </Text>
            </View>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.gray500 }]}>
            App Info
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <InfoRow
              icon="information-circle-outline"
              label="Version"
              value={DEMO_PROFILE.appVersion}
              colors={colors}
            />
            <InfoRow
              icon="flask-outline"
              iconColor={colors.warning}
              label="Mode"
              value={DEMO_PROFILE.appLabel}
              colors={colors}
            />
            <InfoRow
              icon="logo-react"
              iconColor={colors.primaryLight}
              label="Framework"
              value="React Native"
              colors={colors}
            />
          </View>
        </View>

        {/* Demo label */}
        <View style={styles.demoFooter}>
          <Ionicons
            name="code-slash-outline"
            size={16}
            color={colors.gray400}
          />
          <Text style={[styles.demoText, { color: colors.gray400 }]}>
            Built as a portfolio demo project
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: {
    ...typography.h2,
    marginBottom: 4,
  },
  department: {
    ...typography.body,
    marginBottom: spacing.sm,
  },
  idBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  idText: {
    ...typography.captionBold,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    paddingLeft: spacing.xs,
  },
  card: {
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    padding: 2,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
  },
  themeModeRow: {
    paddingVertical: spacing.sm,
  },
  themeModeLabel: {
    ...typography.small,
  },
  demoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  demoText: {
    ...typography.caption,
  },
});
