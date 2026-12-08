import React from 'react';
import {
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme';

export interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: 'elevated' | 'outlined' | 'muted' | 'flat';
  accentColor?: string;
  accentPosition?: 'start' | 'top' | 'none';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  selected?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  style,
  variant = 'outlined',
  accentColor,
  accentPosition = 'none',
  padding = 'lg',
  selected = false,
  disabled = false,
  accessibilityLabel,
}) => {
  const theme = useTheme();

  const getBackgroundColor = () => {
    if (selected) return theme.colors.surfaceElevated;
    switch (variant) {
      case 'elevated':
        return theme.colors.surfaceElevated;
      case 'muted':
        return theme.colors.surfaceSubtle;
      case 'flat':
        return theme.colors.card;
      case 'outlined':
      default:
        return theme.colors.card;
    }
  };

  const getBorderColor = () => {
    if (selected) return accentColor || theme.colors.accentBorder;
    switch (variant) {
      case 'elevated':
        return theme.colors.borderStrong;
      case 'muted':
        return theme.colors.borderSubtle;
      default:
        return theme.colors.cardBorder;
    }
  };

  const getPadding = () => {
    switch (padding) {
      case 'none':
        return 0;
      case 'sm':
        return theme.spacing.sm;
      case 'md':
        return theme.spacing.md;
      case 'xl':
        return theme.spacing.xl;
      case 'lg':
      default:
        return theme.spacing.lg;
    }
  };

  const shadowStyle =
    selected && accentColor
      ? theme.shadows.glow
      : variant === 'elevated'
      ? theme.shadows.sm
      : undefined;

  const cardStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderRadius: theme.layout.cardBorderRadius,
    borderWidth: variant === 'flat' && !selected ? 0 : 1,
    borderColor: getBorderColor(),
    padding: getPadding(),
    ...(accentColor && accentPosition === 'start'
      ? { borderStartColor: accentColor, borderStartWidth: 3 }
      : {}),
    ...(accentColor && accentPosition === 'top'
      ? { borderTopColor: accentColor, borderTopWidth: 3 }
      : {}),
    ...shadowStyle,
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        hitSlop={theme.interactive.hitSlopSm}
        style={({ pressed }) => [
          cardStyle,
          pressed &&
            !disabled && {
              backgroundColor: theme.colors.surfaceElevated,
              opacity: 0.92,
              transform: [{ scale: theme.interactive.pressedScale }],
            },
          disabled && { opacity: 0.5 },
          style,
        ]}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[cardStyle, style]}>{children}</View>;
};
