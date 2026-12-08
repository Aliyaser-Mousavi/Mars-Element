import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme';
import { toPersianDigits } from '@/utils';

interface BohrModelProps {
  symbol: string;
  protons: number;
  neutrons: number;
  shells: number[];
  accentColor?: string;
  size?: number;
}

const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

export const BohrModel: React.FC<BohrModelProps> = ({
  symbol,
  protons,
  neutrons,
  shells,
  accentColor,
  size,
}) => {
  const theme = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const [focusedShell, setFocusedShell] = useState<number | null>(null);

  const color = accentColor || theme.colors.accent;
  const diagramSize = size || Math.min(Math.max(screenWidth - 72, 236), 288);
  const center = diagramSize / 2;
  const numShells = Math.max(shells.length, 1);

  const nucleusRadius = Math.max(23, Math.min(30, diagramSize * 0.1));
  const availableRadius = center - nucleusRadius - 14;
  const shellStep = availableRadius / numShells;

  const totalElectrons = shells.reduce((acc, curr) => acc + curr, 0);

  return (
    <View style={styles.container}>
      {/* SVG Canvas */}
      <View style={[styles.svgWrapper, { width: diagramSize, height: diagramSize }]}>
        <Svg
          width={diagramSize}
          height={diagramSize}
          viewBox={`0 0 ${diagramSize} ${diagramSize}`}
        >
          {/* Concentric Energy Shells */}
          {shells.map((_, index) => {
            const radius = nucleusRadius + (index + 1) * shellStep;
            const isHighlighted = focusedShell === index;
            const isDimmed = focusedShell !== null && focusedShell !== index;
            return (
              <G key={`orbit-${index}`}>
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={isHighlighted ? color : theme.colors.borderStrong}
                  strokeWidth={isHighlighted ? 1.8 : 1}
                  strokeOpacity={isDimmed ? 0.35 : isHighlighted ? 0.95 : 0.7}
                  strokeDasharray={isHighlighted ? undefined : '3 3.5'}
                />
              </G>
            );
          })}

          {/* Electrons on each shell */}
          {shells.map((count, shellIdx) => {
            const radius = nucleusRadius + (shellIdx + 1) * shellStep;
            const isHighlighted = focusedShell === shellIdx;
            const isDimmed = focusedShell !== null && focusedShell !== shellIdx;
            const angleOffset = (shellIdx * Math.PI) / 6;
            const electrons = [];

            for (let i = 0; i < count; i++) {
              const angle = angleOffset + (2 * Math.PI * i) / count;
              const cx = center + radius * Math.cos(angle);
              const cy = center + radius * Math.sin(angle);
              electrons.push(
                <G key={`electron-${shellIdx}-${i}`} opacity={isDimmed ? 0.28 : 1}>
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={isHighlighted ? 5.2 : 4}
                    fill={color}
                    opacity={isHighlighted ? 0.34 : 0.22}
                  />
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={isHighlighted ? 3.2 : 2.6}
                    fill={isHighlighted ? theme.colors.primaryText : color}
                    stroke={theme.colors.surface}
                    strokeWidth="0.8"
                  />
                </G>
              );
            }
            return <G key={`shell-electrons-${shellIdx}`}>{electrons}</G>;
          })}

          {/* Outer Nucleus Halo */}
          <Circle
            cx={center}
            cy={center}
            r={nucleusRadius + 4}
            fill={color}
            opacity={0.14}
          />

          {/* Atomic Nucleus */}
          <Circle
            cx={center}
            cy={center}
            r={nucleusRadius}
            fill={theme.colors.surfaceElevated}
            stroke={color}
            strokeWidth="2"
          />

          <SvgText
            x={center}
            y={center - 3}
            textAnchor="middle"
            alignmentBaseline="middle"
            fill={theme.colors.primaryText}
            fontSize="14"
            fontWeight="700"
            fontFamily={theme.fontFamily.latinScientific}
          >
            {symbol}
          </SvgText>

          <SvgText
            x={center}
            y={center + 11}
            textAnchor="middle"
            alignmentBaseline="middle"
            fill={color}
            fontSize="8.5"
            fontWeight="600"
            fontFamily={theme.fontFamily.latinScientific}
          >
            {`${protons}p⁺ ${neutrons}n⁰`}
          </SvgText>
        </Svg>
      </View>

      {/* Interactive Shell Badges (tap to highlight an energy shell) */}
      <View style={styles.shellLegend}>
        {shells.map((count, idx) => {
          const isSelected = focusedShell === idx;
          return (
            <Pressable
              key={`badge-${idx}`}
              onPress={() => setFocusedShell(isSelected ? null : idx)}
              style={({ pressed }) => [
                styles.shellBadge,
                {
                  backgroundColor: isSelected
                    ? `${color}24`
                    : theme.colors.surfaceSubtle,
                  borderColor: isSelected ? color : theme.colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`لایه ${SHELL_LETTERS[idx] || idx + 1}، ${count} الکترون`}
            >
              <Text
                style={[
                  styles.shellLetter,
                  {
                    color: isSelected ? color : theme.colors.secondaryText,
                    fontFamily: theme.fontFamily.latinScientific,
                  },
                ]}
              >
                {SHELL_LETTERS[idx] || `n${idx + 1}`}
              </Text>
              <Text
                style={[
                  styles.shellCount,
                  {
                    color: theme.colors.primaryText,
                    fontFamily: theme.fontFamily.latinScientific,
                  },
                ]}
              >
                {count}e⁻
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Nucleon & Electron Summary */}
      <View
        style={[
          styles.summaryPill,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: theme.colors.borderSubtle,
          },
        ]}
      >
        <Text
          style={[
            styles.summaryText,
            {
              color: theme.colors.secondaryText,
              fontFamily: theme.fontFamily.persianMedium,
            },
          ]}
        >
          {toPersianDigits(protons)} پروتون • {toPersianDigits(neutrons)} نوترون •{' '}
          {toPersianDigits(totalElectrons)} الکترون در {toPersianDigits(shells.length)} لایه
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shellLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 8,
    direction: 'ltr',
  },
  shellBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  shellLetter: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  shellCount: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  summaryPill: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  summaryText: {
    fontSize: 11,
  },
});
