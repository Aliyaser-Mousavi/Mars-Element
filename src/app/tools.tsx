import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppTopBar, Card, ScreenContainer } from '@/components';
import { CHEMISTRY_GLOSSARY } from '@/data/glossary';
import { SCIENTIFIC_REFERENCES } from '@/data/references';
import { SCIENTIFIC_UNITS } from '@/data/units';
import { MolarMassCalculatorView } from '@/features/tools/MolarMassCalculatorView';
import { PeriodicTrendsView } from '@/features/tools/PeriodicTrendsView';
import { useTheme } from '@/theme';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

type ToolTab = 'calculator' | 'trends' | 'glossary' | 'references';

interface TabItemDef {
  id: ToolTab;
  titleFa: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const TOOL_TABS: TabItemDef[] = [
  { id: 'calculator', titleFa: 'جرم مولی', icon: 'calculator-outline' },
  { id: 'trends', titleFa: 'روندهای تناوبی', icon: 'trending-up-outline' },
  { id: 'glossary', titleFa: 'واژه‌نامه شیمی', icon: 'book-outline' },
  { id: 'references', titleFa: 'یکاها و منابع', icon: 'library-outline' },
];

export default function ToolsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<ToolTab>('calculator');

  const glossaryEntries = Object.entries(CHEMISTRY_GLOSSARY);
  const unitEntries = Object.entries(SCIENTIFIC_UNITS);

  return (
    <ScreenContainer scrollable withKeyboardAvoidance contentContainerStyle={styles.container}>
      <AppTopBar
        title="ابزارها و مرجع شیمی"
        subtitle="محاسبات، روندهای تناوبی و تعاریف علمی"
        onBack={() => router.replace('/')}
        backLabel="جدول"
      />

      {/* Tab Selector Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScroll}
        style={styles.tabsContainer}
      >
        {TOOL_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={({ pressed }) => [
                styles.tabChip,
                {
                  backgroundColor: active
                    ? theme.colors.accent
                    : theme.colors.surface,
                  borderColor: active
                    ? theme.colors.accent
                    : theme.colors.border,
                },
                pressed && !active && { opacity: 0.8 },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Ionicons
                name={tab.icon}
                size={15}
                color={active ? theme.colors.inverseText : theme.colors.accent}
              />
              <Text
                style={[
                  styles.tabChipText,
                  {
                    color: active
                      ? theme.colors.inverseText
                      : theme.colors.primaryText,
                    fontFamily: active
                      ? theme.fontFamily.persianBold
                      : theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {tab.titleFa}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Tab 1: Molar Mass Calculator */}
      {activeTab === 'calculator' ? <MolarMassCalculatorView /> : null}

      {/* Tab 2: Periodic Trends Explorer */}
      {activeTab === 'trends' ? <PeriodicTrendsView /> : null}

      {/* Tab 3: Chemistry Terminology Glossary */}
      {activeTab === 'glossary' ? (
        <View style={styles.sectionList}>
          <View style={styles.sectionIntro}>
            <Ionicons
              name="book-outline"
              size={18}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              واژه‌نامه مفاهیم کلیدی ({toPersianDigits(glossaryEntries.length)} اصطلاح)
            </Text>
          </View>

          {glossaryEntries.map(([key, item]) => (
            <Card key={key} variant="outlined" padding="md" style={styles.glossaryCard}>
              <View style={styles.glossaryHeader}>
                <Text
                  style={[
                    theme.typography.titleMedium,
                    { color: theme.colors.primaryText, textAlign: 'right' },
                  ]}
                >
                  {item.termFa}
                </Text>
                <Text
                  style={[
                    theme.typography.scientificValue,
                    ltrStyle,
                    { color: theme.colors.accent, fontSize: 11.5 },
                  ]}
                >
                  {item.termEn}
                </Text>
              </View>
              <Text
                style={[
                  theme.typography.bodySmall,
                  {
                    color: theme.colors.secondaryText,
                    textAlign: 'right',
                    lineHeight: 21,
                  },
                ]}
              >
                {item.definitionFa}
              </Text>
            </Card>
          ))}
        </View>
      ) : null}

      {/* Tab 4: Standard Scientific Units & Authorities */}
      {activeTab === 'references' ? (
        <View style={styles.sectionList}>
          <View style={styles.sectionIntro}>
            <Ionicons
              name="speedometer-outline"
              size={18}
              color={theme.colors.accent}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              یکاهای اندازه‌گیری استاندارد
            </Text>
          </View>

          <Card variant="outlined" padding="none">
            {unitEntries.map(([key, unit], idx) => (
              <View
                key={key}
                style={[
                  styles.unitRow,
                  idx < unitEntries.length - 1 && {
                    borderBottomColor: theme.colors.separator,
                    borderBottomWidth: 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.unitSymbolBox,
                    {
                      backgroundColor: theme.colors.surfaceSubtle,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.scientificValue,
                      ltrStyle,
                      { color: theme.colors.accent, fontSize: 12 },
                    ]}
                  >
                    {unit.symbol}
                  </Text>
                </View>

                <View style={styles.unitCopy}>
                  <Text
                    style={[
                      theme.typography.subtitle,
                      { color: theme.colors.primaryText, textAlign: 'right' },
                    ]}
                  >
                    {unit.nameFa}
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.secondaryText, textAlign: 'right' },
                    ]}
                  >
                    {unit.descriptionFa}
                  </Text>
                </View>
              </View>
            ))}
          </Card>

          <View style={[styles.sectionIntro, { marginTop: 8 }]}>
            <Ionicons
              name="library-outline"
              size={18}
              color={theme.colors.oceanBlue}
            />
            <Text
              style={[
                theme.typography.sectionHeading,
                { color: theme.colors.primaryText },
              ]}
            >
              منابع و مراجع علمی داده‌ها
            </Text>
          </View>

          {SCIENTIFIC_REFERENCES.map((ref) => (
            <Card
              key={ref.id}
              variant="outlined"
              accentColor={theme.colors.oceanBlue}
              accentPosition="start"
              padding="md"
              style={styles.refCard}
            >
              <View style={styles.refHeader}>
                <Text
                  style={[
                    theme.typography.titleMedium,
                    ltrStyle,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  {ref.authority}
                </Text>
                <View
                  style={[
                    styles.yearBadge,
                    {
                      backgroundColor: theme.colors.semantic.infoSoft,
                      borderColor: `${theme.colors.oceanBlue}45`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.atomicNumber,
                      { color: theme.colors.oceanBlue },
                    ]}
                  >
                    {ref.year}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  theme.typography.caption,
                  ltrStyle,
                  { color: theme.colors.mutedText },
                ]}
              >
                {ref.dataset}
              </Text>
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.secondaryText, textAlign: 'right' },
                ]}
              >
                {ref.descriptionFa}
              </Text>
            </Card>
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 36,
  },
  tabsContainer: {
    flexGrow: 0,
    marginBottom: 14,
  },
  tabsScroll: {
    flexDirection: 'row',
    gap: 7,
    paddingVertical: 2,
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  tabChipText: {
    fontSize: 12,
  },
  sectionList: {
    gap: 10,
  },
  sectionIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 2,
  },
  glossaryCard: {
    gap: 6,
  },
  glossaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
    flexWrap: 'wrap',
  },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  unitSymbolBox: {
    minWidth: 64,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitCopy: {
    flex: 1,
    gap: 2,
  },
  refCard: {
    gap: 5,
  },
  refHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
});
