import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';

export interface AppTopBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  backIcon?: keyof typeof Ionicons.glyphMap;
  rightSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const AppTopBar: React.FC<AppTopBarProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'بازگشت',
  backIcon = 'arrow-forward-outline',
  rightSlot,
  style,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.colors.borderSubtle,
          paddingBottom: theme.spacing.sm,
          marginBottom: theme.spacing.md,
        },
        style,
      ]}
    >
      <View style={styles.sideSlot}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={theme.interactive.hitSlopSm}
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: pressed
                  ? theme.colors.surfaceMuted
                  : theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                borderRadius: theme.borderRadius.sm + 2,
              },
              pressed && { transform: [{ scale: theme.interactive.pressedScale }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel={backLabel}
          >
            <Ionicons
              name={backIcon}
              size={theme.iconSize.sm}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.caption,
                styles.backText,
                {
                  color: theme.colors.primaryText,
                  fontFamily: theme.fontFamily.persianSemiBold,
                },
              ]}
            >
              {backLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.titleCenter}>
        <Text
          numberOfLines={1}
          style={[
            theme.typography.titleMedium,
            styles.title,
            { color: theme.colors.primaryText },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={[
              theme.typography.caption,
              styles.subtitle,
              { color: theme.colors.secondaryText },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={[styles.sideSlot, styles.endSlot]}>
        {rightSlot ?? <View style={styles.spacer} />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    borderBottomWidth: 1,
    gap: 8,
  },
  sideSlot: {
    minWidth: 74,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  endSlot: {
    alignItems: 'flex-end',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    minHeight: 36,
    borderWidth: 1,
  },
  backText: {
    fontSize: 11.5,
  },
  titleCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 1,
  },
  spacer: {
    width: 36,
  },
});
