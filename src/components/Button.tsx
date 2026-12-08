import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'tonal'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'start',
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const theme = useTheme();
  const isInactive = disabled || loading;

  const getColors = (pressed: boolean) => {
    if (disabled && !loading) {
      return {
        backgroundColor: variant === 'ghost' ? 'transparent' : theme.colors.surfaceMuted,
        borderColor: variant === 'ghost' ? 'transparent' : theme.colors.borderSubtle,
        borderWidth: variant === 'ghost' ? 0 : 1,
        textColor: theme.colors.mutedText,
      };
    }

    switch (variant) {
      case 'primary':
        return {
          backgroundColor: pressed ? theme.colors.accentStrong : theme.colors.accent,
          borderColor: pressed ? theme.colors.accentStrong : theme.colors.accent,
          borderWidth: 1,
          textColor: theme.colors.inverseText,
        };
      case 'secondary':
        return {
          backgroundColor: pressed ? theme.colors.surfaceMuted : theme.colors.surfaceElevated,
          borderColor: pressed ? theme.colors.borderStrong : theme.colors.border,
          borderWidth: 1,
          textColor: theme.colors.primaryText,
        };
      case 'tonal':
        return {
          backgroundColor: pressed ? 'rgba(53, 214, 176, 0.22)' : theme.colors.accentSoft,
          borderColor: theme.colors.accentBorder,
          borderWidth: 1,
          textColor: theme.colors.accent,
        };
      case 'outline':
        return {
          backgroundColor: pressed ? theme.colors.accentSoft : 'transparent',
          borderColor: pressed ? theme.colors.accent : theme.colors.accentBorder,
          borderWidth: 1.25,
          textColor: theme.colors.accent,
        };
      case 'ghost':
        return {
          backgroundColor: pressed ? theme.colors.surfaceMuted : 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          textColor: pressed ? theme.colors.primaryText : theme.colors.secondaryText,
        };
      case 'danger':
        return {
          backgroundColor: pressed ? 'rgba(240, 113, 120, 0.24)' : theme.colors.semantic.errorSoft,
          borderColor: theme.colors.semantic.error,
          borderWidth: 1,
          textColor: theme.colors.semantic.error,
        };
    }
  };

  const getSizeMetrics = () => {
    if (size === 'sm') {
      return {
        minHeight: 36,
        paddingHorizontal: theme.spacing.md,
        paddingVertical: theme.spacing.xs,
        typography: theme.typography.bodySmall,
      };
    }
    if (size === 'lg') {
      return {
        minHeight: 50,
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.md,
        typography: theme.typography.bodyLarge,
      };
    }
    return {
      minHeight: theme.layout.minTouchTarget,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      typography: theme.typography.buttonLabel,
    };
  };

  const sizeMetrics = getSizeMetrics();
  const baseTextColor = getColors(false).textColor;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      hitSlop={size === 'sm' ? theme.interactive.hitSlopSm : undefined}
      style={({ pressed }) => {
        const palette = getColors(pressed && !isInactive);
        return [
          styles.base,
          {
            backgroundColor: palette.backgroundColor,
            borderColor: palette.borderColor,
            borderWidth: palette.borderWidth,
            minHeight: sizeMetrics.minHeight,
            paddingHorizontal: sizeMetrics.paddingHorizontal,
            paddingVertical: sizeMetrics.paddingVertical,
            borderRadius: theme.layout.buttonBorderRadius,
            opacity: loading ? 0.8 : 1,
          },
          pressed && !isInactive && { transform: [{ scale: theme.interactive.pressedScale }] },
          style,
        ];
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isInactive, busy: loading }}
    >
      {loading ? (
        <View style={styles.contentRow}>
          <ActivityIndicator
            size="small"
            color={baseTextColor}
            style={styles.spinner}
          />
          <Text
            style={[
              sizeMetrics.typography,
              styles.textBase,
              { color: baseTextColor, fontFamily: theme.fontFamily.persianSemiBold },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'start' ? (
            <View style={styles.iconStart}>{icon}</View>
          ) : null}
          <Text
            style={[
              sizeMetrics.typography,
              styles.textBase,
              { color: baseTextColor, fontFamily: theme.fontFamily.persianSemiBold },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'end' ? (
            <View style={styles.iconEnd}>{icon}</View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  textBase: {
    textAlign: 'center',
  },
  iconStart: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEnd: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginEnd: 2,
  },
});
