import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  ToastAndroid,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { AppTopBar, Button, Card, ErrorState, ScreenContainer } from '@/components';
import { CATEGORY_COLOR_MAP } from '@/constants/colors';
import { ELEMENT_CATEGORIES } from '@/constants/element-categories';
import {
  BohrModel,
  ElementQuickMetrics,
  PropertyRow,
} from '@/features/element-details';
import { elementRepository } from '@/services/elementService';
import { favoritesStorage } from '@/services/favoritesService';
import { historyStorage } from '@/services/historyService';
import { useTheme } from '@/theme';
import { formatAtomicMass } from '@/utils/format';
import { ltrStyle, toPersianDigits } from '@/utils/rtl';

type DetailTab = 'atomic' | 'properties' | 'context' | 'safety';

const DETAIL_TABS: {
  id: DetailTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'atomic', label: 'ساختار اتمی', icon: 'planet-outline' },
  { id: 'properties', label: 'خواص علمی', icon: 'flask-outline' },
  { id: 'context', label: 'تاریخچه و کاربرد', icon: 'book-outline' },
  { id: 'safety', label: 'ایزوتوپ و ایمنی', icon: 'shield-checkmark-outline' },
];

const STATE_FA_MAP: Record<string, string> = {
  solid: 'جامد',
  liquid: 'مایع',
  gas: 'گاز',
  unknown: 'نامشخص',
};

export default function ElementDetailScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const atomicNumber = params.id ? parseInt(params.id, 10) : 1;

  const [isFav, setIsFav] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>('atomic');

  const element = elementRepository.getByAtomicNumber(atomicNumber);
  const prevElement =
    atomicNumber > 1 ? elementRepository.getByAtomicNumber(atomicNumber - 1) : null;
  const nextElement =
    atomicNumber < 118 ? elementRepository.getByAtomicNumber(atomicNumber + 1) : null;

  useEffect(() => {
    let mounted = true;
    if (element) {
      favoritesStorage.isFavorite(element.identity.atomicNumber).then((val) => {
        if (mounted) setIsFav(val);
      });
      historyStorage.recordView(element.identity.atomicNumber);
    }
    return () => {
      mounted = false;
    };
  }, [atomicNumber, element]);

  if (!element) {
    return (
      <ScreenContainer scrollable>
        <AppTopBar
          title="خطا در بازیابی عنصر"
          onBack={() => router.replace('/')}
          backLabel="جدول تناوبی"
        />
        <ErrorState
          title="عنصر مورد نظر یافت نشد"
          message={`شماره اتمی ${toPersianDigits(
            isNaN(atomicNumber) ? 'نامعتبر' : atomicNumber
          )} در جدول تناوبی تعریف نشده است.`}
          retryTitle="بازگشت به جدول تناوبی"
          onRetry={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  const categoryColor =
    CATEGORY_COLOR_MAP[element.classification.category] || theme.colors.accent;
  const categoryMeta = ELEMENT_CATEGORIES[element.classification.category];

  const hasPrev = atomicNumber > 1 && prevElement !== null;
  const hasNext = atomicNumber < 118 && nextElement !== null;

  const goToPrev = () => {
    if (hasPrev) {
      router.setParams({ id: String(atomicNumber - 1) });
    }
  };

  const goToNext = () => {
    if (hasNext) {
      router.setParams({ id: String(atomicNumber + 1) });
    }
  };

  const handleToggleFavorite = async () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    const updated = await favoritesStorage.toggleFavorite(
      element.identity.atomicNumber
    );
    setIsFav(updated);
    const msg = updated ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد';
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    }
  };

  const handleCopySymbol = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    await Clipboard.setStringAsync(element.identity.symbol);
    const msg = `نماد شیمیایی ${element.identity.symbol} کپی شد`;
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.SHORT);
    } else {
      Alert.alert('کپی شد', msg);
    }
  };

  const handleShare = async () => {
    try {
      const shareMessage = `🔬 عنصر ${element.identity.nameFa} (${element.identity.symbol})
شماره اتمی: ${element.identity.atomicNumber}
جرم اتمی: ${element.physicalProperties.atomicMass.value ?? '-'}
دسته: ${categoryMeta?.nameFa ?? element.classification.category}
آرایش الکترونی: ${element.atomicStructure.electronConfiguration}

اپلیکیشن مارس المنت (Mars Element - دانشنامه آفلاین شیمی)`;

      await Share.share({
        message: shareMessage,
        title: `شناسنامه شیمیایی ${element.identity.nameFa}`,
      });
    } catch {
      // User dismissed share dialog
    }
  };

  const summaryText =
    element.additionalContent.summaryFa || element.identity.descriptionFa;
  const hasDistinctDescription =
    Boolean(element.identity.descriptionFa) &&
    element.identity.descriptionFa.trim() !== summaryText.trim();

  const renderSectionHeading = (
    title: string,
    icon: keyof typeof Ionicons.glyphMap,
    color: string = theme.colors.accent
  ) => (
    <View style={styles.sectionTitleRow}>
      <View
        style={[
          styles.sectionIconBox,
          { backgroundColor: `${color}1C`, borderColor: `${color}45` },
        ]}
      >
        <Ionicons name={icon} size={15} color={color} />
      </View>
      <Text
        style={[
          theme.typography.titleMedium,
          { color: theme.colors.primaryText },
        ]}
      >
        {title}
      </Text>
    </View>
  );

  const renderBulletList = (
    items: string[] | undefined,
    bulletColor: string,
    emptyText: string = 'اطلاعاتی ثبت نشده است.'
  ) => {
    if (!items || items.length === 0) {
      return (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.mutedText, textAlign: 'right' },
          ]}
        >
          {emptyText}
        </Text>
      );
    }
    return items.map((item, idx) => (
      <View key={`bullet-${idx}`} style={styles.bulletRow}>
        <View style={[styles.bulletDot, { backgroundColor: bulletColor }]} />
        <Text
          style={[
            theme.typography.bodyMedium,
            styles.bulletText,
            { color: theme.colors.primaryText },
          ]}
        >
          {item}
        </Text>
      </View>
    ));
  };

  const showRadiationType =
    Boolean(element.safety.radiationType) &&
    (element.safety.radioactivity || element.safety.radiationType !== 'ندارد');

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.containerPadding}>
      {/* Top Bar */}
      <AppTopBar
        title={element.identity.nameFa}
        subtitle={`Z = ${element.identity.atomicNumber} • ${element.identity.symbol}`}
        onBack={() => router.replace('/')}
        backLabel="جدول"
        rightSlot={
          <View style={styles.topRightActions}>
            <Pressable
              onPress={handleCopySymbol}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: pressed
                    ? theme.colors.surfaceMuted
                    : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="کپی نماد شیمیایی"
            >
              <Ionicons
                name="copy-outline"
                size={16}
                color={theme.colors.secondaryText}
              />
            </Pressable>

            <Pressable
              onPress={handleShare}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: pressed
                    ? theme.colors.surfaceMuted
                    : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="اشتراک‌گذاری اطلاعات عنصر"
            >
              <Ionicons
                name="share-social-outline"
                size={16}
                color={theme.colors.secondaryText}
              />
            </Pressable>

            <Pressable
              onPress={handleToggleFavorite}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: isFav
                    ? theme.colors.semantic.errorSoft
                    : pressed
                    ? theme.colors.surfaceMuted
                    : theme.colors.surface,
                  borderColor: isFav
                    ? theme.colors.coral
                    : theme.colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isFav }}
              accessibilityLabel={
                isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
              }
            >
              <Ionicons
                name={isFav ? 'heart' : 'heart-outline'}
                size={17}
                color={isFav ? theme.colors.coral : theme.colors.secondaryText}
              />
            </Pressable>
          </View>
        }
      />

      {/* Neighbor Prev / Next Switcher */}
      <View
        style={[
          styles.paginationRow,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          disabled={!hasPrev}
          onPress={goToPrev}
          style={({ pressed }) => [
            styles.pageBtn,
            !hasPrev && styles.pageBtnDisabled,
            pressed && hasPrev && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="عنصر قبلی"
        >
          <Ionicons
            name="chevron-forward"
            size={15}
            color={hasPrev ? theme.colors.accent : theme.colors.mutedText}
          />
          <Text
            numberOfLines={1}
            style={[
              styles.pageBtnText,
              {
                color: hasPrev ? theme.colors.primaryText : theme.colors.mutedText,
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            {prevElement
              ? `${toPersianDigits(prevElement.identity.atomicNumber)} ${prevElement.identity.symbol}`
              : 'ابتدای جدول'}
          </Text>
        </Pressable>

        <View
          style={[
            styles.pageCenterBadge,
            {
              backgroundColor: theme.colors.surfaceSubtle,
              borderColor: theme.colors.borderSubtle,
            },
          ]}
        >
          <Text
            style={[
              theme.typography.atomicNumber,
              { color: theme.colors.accent, fontSize: 11 },
            ]}
          >
            {`${element.identity.atomicNumber} / 118`}
          </Text>
        </View>

        <Pressable
          disabled={!hasNext}
          onPress={goToNext}
          style={({ pressed }) => [
            styles.pageBtn,
            styles.pageBtnEnd,
            !hasNext && styles.pageBtnDisabled,
            pressed && hasNext && { opacity: 0.75 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="عنصر بعدی"
        >
          <Text
            numberOfLines={1}
            style={[
              styles.pageBtnText,
              {
                color: hasNext ? theme.colors.primaryText : theme.colors.mutedText,
                fontFamily: theme.fontFamily.persianMedium,
              },
            ]}
          >
            {nextElement
              ? `${nextElement.identity.symbol} ${toPersianDigits(nextElement.identity.atomicNumber)}`
              : 'پایان جدول'}
          </Text>
          <Ionicons
            name="chevron-back"
            size={15}
            color={hasNext ? theme.colors.accent : theme.colors.mutedText}
          />
        </Pressable>
      </View>

      {/* Hero Specimen Identity Card */}
      <Card
        variant="outlined"
        accentColor={categoryColor}
        accentPosition="start"
        padding="lg"
        style={styles.heroCard}
      >
        <View style={styles.heroTop}>
          {/* Scientific Specimen Tile */}
          <View
            style={[
              styles.heroTile,
              {
                borderColor: `${categoryColor}75`,
                backgroundColor: `${categoryColor}16`,
              },
            ]}
          >
            <View style={styles.tileHeaderRow}>
              <Text
                style={[
                  theme.typography.atomicNumber,
                  { color: categoryColor, fontSize: 12 },
                ]}
              >
                {element.identity.atomicNumber}
              </Text>
              <Text
                style={[
                  theme.typography.atomicNumber,
                  { color: theme.colors.mutedText, fontSize: 9.5 },
                ]}
              >
                {element.classification.block}
              </Text>
            </View>

            <Text
              style={[
                theme.typography.elementSymbol,
                styles.heroSymbol,
                { color: theme.colors.primaryText },
              ]}
            >
              {element.identity.symbol}
            </Text>

            <Text
              numberOfLines={1}
              style={[
                theme.typography.scientificValue,
                { color: theme.colors.secondaryText, fontSize: 10 },
              ]}
            >
              {element.physicalProperties.atomicMass.value !== null
                ? formatAtomicMass(element.physicalProperties.atomicMass.value, 3)
                : '—'}
            </Text>
          </View>

          {/* Identity Copy & Coordinates */}
          <View style={styles.heroInfo}>
            <View
              style={[
                styles.categoryPill,
                {
                  backgroundColor: `${categoryColor}1E`,
                  borderColor: `${categoryColor}50`,
                },
              ]}
            >
              <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
              <Text
                style={[
                  styles.categoryPillText,
                  {
                    color: categoryColor,
                    fontFamily: theme.fontFamily.persianSemiBold,
                  },
                ]}
              >
                {categoryMeta?.nameFa ?? element.classification.category}
              </Text>
            </View>

            <Text
              style={[
                theme.typography.largeHeading,
                styles.heroNameFa,
                { color: theme.colors.primaryText },
              ]}
            >
              {element.identity.nameFa}
            </Text>

            <View style={styles.enPhoneticRow}>
              <Text
                style={[
                  theme.typography.scientificValue,
                  ltrStyle,
                  { color: theme.colors.secondaryText, fontSize: 13 },
                ]}
              >
                {element.identity.nameEn}
              </Text>
              <Text style={{ color: theme.colors.mutedText }}>•</Text>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.mutedText },
                ]}
              >
                تلفظ: {element.identity.pronunciationFa}
              </Text>
            </View>

            <View style={styles.coordRow}>
              <View
                style={[
                  styles.coordBadge,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.coordText,
                    {
                      color: theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  دوره {toPersianDigits(element.classification.period)}
                </Text>
              </View>

              <View
                style={[
                  styles.coordBadge,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.coordText,
                    {
                      color: theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  {element.classification.group !== null
                    ? `گروه ${toPersianDigits(element.classification.group)}`
                    : 'بلوک f'}
                </Text>
              </View>

              <View
                style={[
                  styles.coordBadge,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.coordText,
                    {
                      color: theme.colors.secondaryText,
                      fontFamily: theme.fontFamily.persianMedium,
                    },
                  ]}
                >
                  {STATE_FA_MAP[element.classification.standardState] || 'نامشخص'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.heroSummaryBox,
            { borderTopColor: theme.colors.borderSubtle },
          ]}
        >
          <Text
            style={[
              theme.typography.bodyMedium,
              styles.heroSummaryText,
              { color: theme.colors.primaryText },
            ]}
          >
            {summaryText}
          </Text>
          {hasDistinctDescription ? (
            <Text
              style={[
                theme.typography.bodySmall,
                styles.heroSecondaryDesc,
                { color: theme.colors.secondaryText },
              ]}
            >
              {element.identity.descriptionFa}
            </Text>
          ) : null}
        </View>
      </Card>

      {/* Immediate Scientific Telemetry Strip */}
      <ElementQuickMetrics element={element} accentColor={categoryColor} />

      {/* 4-Tab Scientific Dossier Switcher */}
      <View
        style={[
          styles.tabsBar,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {DETAIL_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={({ pressed }) => [
                styles.tabBtn,
                isActive && {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.accentBorder,
                },
                pressed && !isActive && { opacity: 0.78 },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Ionicons
                name={tab.icon}
                size={14}
                color={isActive ? theme.colors.accent : theme.colors.mutedText}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.tabText,
                  {
                    color: isActive
                      ? theme.colors.primaryText
                      : theme.colors.secondaryText,
                    fontFamily: isActive
                      ? theme.fontFamily.persianBold
                      : theme.fontFamily.persianMedium,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* TAB 1: Atomic Structure & Bohr Visualization */}
      {activeTab === 'atomic' ? (
        <View style={styles.tabContent}>
          <Card variant="outlined" padding="lg">
            {renderSectionHeading(
              'مدل اتمی بور و لایه‌های الکترونی',
              'planet-outline',
              categoryColor
            )}
            <Text
              style={[
                theme.typography.caption,
                {
                  color: theme.colors.mutedText,
                  textAlign: 'right',
                  marginBottom: 8,
                },
              ]}
            >
              برای برجسته‌سازی هر مدار، نشانگر لایه (K تا Q) را لمس کنید.
            </Text>
            <BohrModel
              symbol={element.identity.symbol}
              protons={element.atomicStructure.protons}
              neutrons={element.atomicStructure.neutrons}
              shells={element.atomicStructure.electronShells}
              accentColor={categoryColor}
            />
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('آرایش و ساختار الکترونی', 'layers-outline')}
            <PropertyRow
              label="آرایش الکترونی کامل"
              value={element.atomicStructure.electronConfiguration}
              isMono
            />
            <PropertyRow
              label="آرایش مختصر (گاز نجیب)"
              value={element.atomicStructure.abbreviatedConfiguration}
              isMono
            />
            <PropertyRow
              label="توزیع لایه‌ای (K تا Q)"
              value={element.atomicStructure.electronShells.join(' - ')}
              isMono
            />
            <PropertyRow
              label="الکترون‌های ظرفیت"
              value={
                element.atomicStructure.valenceElectrons !== null
                  ? element.atomicStructure.valenceElectrons
                  : 'نامشخص'
              }
            />
            <PropertyRow
              label="حالت‌های اکسایش رایج"
              value={
                element.atomicStructure.commonOxidationStates.length > 0
                  ? element.atomicStructure.commonOxidationStates
                      .map((s) => (s > 0 ? `+${s}` : `${s}`))
                      .join(', ')
                  : '0'
              }
              isMono
            />
            <PropertyRow
              label="تمام حالت‌های اکسایش"
              value={
                element.atomicStructure.allOxidationStates.length > 0
                  ? element.atomicStructure.allOxidationStates
                      .map((s) => (s > 0 ? `+${s}` : `${s}`))
                      .join(', ')
                  : 'نامشخص'
              }
              isMono={element.atomicStructure.allOxidationStates.length > 0}
              isLast
            />
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('مشخصات هسته و ابعاد اتمی', 'nuclear-outline')}
            <PropertyRow label="پروتون‌ها (p⁺)" value={element.atomicStructure.protons} />
            <PropertyRow label="الکترون‌ها (e⁻)" value={element.atomicStructure.electrons} />
            <PropertyRow
              label="نوترون‌ها (n⁰)"
              value={element.atomicStructure.neutrons}
              unit={
                element.isotopes.mostStableIsotope
                  ? `(${element.isotopes.mostStableIsotope})`
                  : undefined
              }
            />
            <PropertyRow
              label="شعاع اتمی تجربی"
              scientificValue={element.physicalProperties.atomicRadius}
            />
            <PropertyRow
              label="شعاع کووالانسی"
              scientificValue={element.physicalProperties.covalentRadius}
            />
            <PropertyRow
              label="موقعیت در جدول"
              value={`دوره ${toPersianDigits(element.classification.period)} • ${
                element.classification.group !== null
                  ? `گروه ${toPersianDigits(element.classification.group)}`
                  : 'بلوک f'
              } • بلوک ${element.classification.block}`}
              isLast
            />
          </Card>
        </View>
      ) : null}

      {/* TAB 2: Physical, Thermal & Chemical Properties */}
      {activeTab === 'properties' ? (
        <View style={styles.tabContent}>
          <Card variant="outlined" padding="lg">
            {renderSectionHeading('خواص فیزیکی و ظاهری', 'cube-outline', theme.colors.oceanBlue)}
            <PropertyRow
              label="جرم اتمی استاندارد"
              scientificValue={element.physicalProperties.atomicMass}
            />
            <PropertyRow
              label="چگالی در شرایط استاندارد"
              scientificValue={element.physicalProperties.density}
            />
            <PropertyRow label="ظاهر فیزیکی" value={element.physicalProperties.appearanceFa} />
            <PropertyRow label="رنگ ظاهری" value={element.physicalProperties.colorFa} />
            <PropertyRow
              label="ساختار شبکه بلوری"
              value={element.physicalProperties.crystalStructureFa || 'فاقد بلور یا نامشخص'}
            />
            <PropertyRow
              label="منشأ در طبیعت"
              value={element.additionalContent.naturalOccurrenceFa}
              isLast
            />
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('خواص حرارتی', 'thermometer-outline', theme.colors.goldenAccent)}
            <PropertyRow
              label="نقطه ذوب"
              scientificValue={element.thermalProperties.meltingPointKelvin}
            />
            <PropertyRow
              label="نقطه جوش"
              scientificValue={element.thermalProperties.boilingPointKelvin}
            />
            <PropertyRow
              label="ظرفیت گرمایی ویژه"
              scientificValue={element.thermalProperties.specificHeat}
            />
            <PropertyRow
              label="رسانندگی گرمایی"
              scientificValue={element.thermalProperties.thermalConductivity}
              isLast
            />
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('خواص شیمیایی و ترکیبات', 'flask-outline')}
            <PropertyRow
              label="الکترونگاتیوی (پاولینگ)"
              scientificValue={element.chemicalProperties.electronegativityPauling}
            />
            <PropertyRow
              label="انرژی نخستین یونش"
              scientificValue={element.chemicalProperties.firstIonizationEnergy}
            />
            <PropertyRow
              label="الکترون‌خواهی"
              scientificValue={element.chemicalProperties.electronAffinity}
            />
            <PropertyRow
              label="واکنش‌پذیری"
              value={element.chemicalProperties.reactivityFa}
            />
            <PropertyRow
              label="رفتار شیمیایی"
              value={element.chemicalProperties.chemicalBehaviorFa}
              isLast={element.additionalContent.keyCompoundsFa.length === 0}
            />

            {element.additionalContent.keyCompoundsFa.length > 0 ? (
              <View style={[styles.subBlock, { borderTopColor: theme.colors.separator }]}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.accent },
                  ]}
                >
                  ترکیبات مهم و شاخص
                </Text>
                {renderBulletList(element.additionalContent.keyCompoundsFa, categoryColor)}
              </View>
            ) : null}
          </Card>
        </View>
      ) : null}

      {/* TAB 3: Discovery History, Applications & Scientific Notes */}
      {activeTab === 'context' ? (
        <View style={styles.tabContent}>
          <Card variant="outlined" padding="lg">
            {renderSectionHeading('تاریخچه کشف و نام‌گذاری', 'time-outline', theme.colors.oceanBlue)}
            <PropertyRow label="کاشف" value={element.history.discovererFa} />
            <PropertyRow
              label="سال کشف"
              value={
                typeof element.history.discoveryYear === 'number' ||
                /^\d+$/.test(String(element.history.discoveryYear))
                  ? `${toPersianDigits(element.history.discoveryYear)} میلادی`
                  : element.history.discoveryYear
              }
            />
            <PropertyRow label="ریشه نام‌گذاری" value={element.history.nameOriginFa} isLast />

            {element.history.namingExplanationFa ? (
              <View style={[styles.subBlock, { borderTopColor: theme.colors.separator }]}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.accent },
                  ]}
                >
                  وجه تسمیه
                </Text>
                <Text
                  style={[
                    theme.typography.bodyMedium,
                    styles.narrativeText,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  {element.history.namingExplanationFa}
                </Text>
              </View>
            ) : null}
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('کاربردهای صنعتی، علمی و پزشکی', 'construct-outline')}
            {element.applications.industrial.length > 0 ? (
              <View style={styles.appGroup}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.accent },
                  ]}
                >
                  کاربردهای صنعتی
                </Text>
                {renderBulletList(element.applications.industrial, theme.colors.accent)}
              </View>
            ) : null}

            {element.applications.scientific.length > 0 ? (
              <View style={styles.appGroup}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.oceanBlue },
                  ]}
                >
                  کاربردهای علمی و پژوهشی
                </Text>
                {renderBulletList(element.applications.scientific, theme.colors.oceanBlue)}
              </View>
            ) : null}

            {element.applications.medical && element.applications.medical.length > 0 ? (
              <View style={styles.appGroup}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.purple },
                  ]}
                >
                  کاربردهای پزشکی و زیستی
                </Text>
                {renderBulletList(element.applications.medical, theme.colors.purple)}
              </View>
            ) : null}

            {element.applications.everyday.length > 0 ? (
              <View style={styles.appGroup}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.goldenAccent },
                  ]}
                >
                  کاربردهای روزمره
                </Text>
                {renderBulletList(element.applications.everyday, theme.colors.goldenAccent)}
              </View>
            ) : null}
          </Card>

          <Card variant="outlined" padding="lg">
            {renderSectionHeading('حقایق جالب و نکات آموزشی', 'bulb-outline', theme.colors.goldenAccent)}
            {renderBulletList(
              element.additionalContent.funFactsFa,
              theme.colors.goldenAccent,
              'نکته‌ای ثبت نشده است.'
            )}

            {element.additionalContent.educationalNotesFa ? (
              <View
                style={[
                  styles.noteCallout,
                  {
                    backgroundColor: theme.colors.accentSoft,
                    borderStartColor: theme.colors.accent,
                    borderColor: theme.colors.accentBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.accent },
                  ]}
                >
                  نکته مفهومی و آموزشی
                </Text>
                <Text
                  style={[
                    theme.typography.bodyMedium,
                    styles.narrativeText,
                    { color: theme.colors.primaryText },
                  ]}
                >
                  {element.additionalContent.educationalNotesFa}
                </Text>
              </View>
            ) : null}
          </Card>
        </View>
      ) : null}

      {/* TAB 4: Isotopes & Safety */}
      {activeTab === 'safety' ? (
        <View style={styles.tabContent}>
          <Card variant="outlined" padding="lg">
            {renderSectionHeading('ایزوتوپ‌ها و پایداری هسته‌ای', 'git-network-outline', theme.colors.purple)}
            <PropertyRow
              label="تعداد ایزوتوپ‌های پایدار"
              value={
                element.isotopes.stableCount > 0
                  ? `${toPersianDigits(element.isotopes.stableCount)} ایزوتوپ پایدار`
                  : 'فاقد ایزوتوپ پایدار (پرتوزا)'
              }
            />
            <PropertyRow
              label="پایدارترین ایزوتوپ"
              value={element.isotopes.mostStableIsotope || 'نامشخص'}
              isMono={Boolean(element.isotopes.mostStableIsotope)}
            />
            <PropertyRow
              label="نیمه‌عمر"
              value={element.isotopes.halfLife || 'پایدار'}
              isLast={element.isotopes.commonIsotopes.length === 0}
            />

            {element.isotopes.commonIsotopes.length > 0 ? (
              <View style={[styles.subBlock, { borderTopColor: theme.colors.separator }]}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    styles.subHeading,
                    { color: theme.colors.secondaryText },
                  ]}
                >
                  ایزوتوپ‌های شناخته‌شده
                </Text>
                <View style={styles.isotopesChipsRow}>
                  {element.isotopes.commonIsotopes.map((iso, idx) => (
                    <View
                      key={`iso-${idx}`}
                      style={[
                        styles.isotopeChip,
                        {
                          backgroundColor: theme.colors.surfaceSubtle,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.isotopeChipText,
                          {
                            color: theme.colors.primaryText,
                            fontFamily: theme.fontFamily.persianMedium,
                          },
                        ]}
                      >
                        {iso}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </Card>

          <Card
            variant="outlined"
            accentColor={
              element.safety.radioactivity
                ? theme.colors.semantic.warning
                : theme.colors.semantic.success
            }
            accentPosition="start"
            padding="lg"
          >
            {renderSectionHeading(
              'ایمنی، پرتوزایی و خطرات',
              'shield-checkmark-outline',
              element.safety.radioactivity
                ? theme.colors.semantic.warning
                : theme.colors.semantic.success
            )}
            <PropertyRow
              label="وضعیت پرتوزایی"
              value={
                element.safety.radioactivity
                  ? 'پرتوزا (رادیواکتیو)'
                  : 'غیرپرتوزا'
              }
            />
            {showRadiationType ? (
              <PropertyRow
                label="نوع تابش"
                value={element.safety.radiationType}
              />
            ) : null}
            <PropertyRow label="سمیت" value={element.safety.toxicityFa} />

            <View style={[styles.subBlock, { borderTopColor: theme.colors.separator }]}>
              <Text
                style={[
                  theme.typography.subtitle,
                  styles.subHeading,
                  { color: theme.colors.semantic.error },
                ]}
              >
                خطرات عمده
              </Text>
              <Text
                style={[
                  theme.typography.bodyMedium,
                  styles.narrativeText,
                  { color: theme.colors.primaryText },
                ]}
              >
                {element.safety.hazardsFa}
              </Text>
            </View>

            <View style={[styles.subBlock, { borderTopColor: theme.colors.separator }]}>
              <Text
                style={[
                  theme.typography.subtitle,
                  styles.subHeading,
                  { color: theme.colors.accent },
                ]}
              >
                تدابیر ایمنی و نگهداری
              </Text>
              <Text
                style={[
                  theme.typography.bodyMedium,
                  styles.narrativeText,
                  { color: theme.colors.primaryText },
                ]}
              >
                {element.safety.precautionsFa}
              </Text>
            </View>
          </Card>
        </View>
      ) : null}

      <View style={styles.bottomActions}>
        <Button
          title="مقایسه یا مشاهده جدول تناوبی"
          variant="secondary"
          size="md"
          onPress={() => router.replace('/')}
          icon={<Ionicons name="grid-outline" size={17} color={theme.colors.accent} />}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  containerPadding: {
    padding: 16,
    paddingBottom: 36,
  },
  topRightActions: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    gap: 8,
  },
  pageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
  },
  pageBtnEnd: {
    justifyContent: 'flex-end',
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageBtnText: {
    fontSize: 11.5,
  },
  pageCenterBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  heroCard: {
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroTile: {
    width: 90,
    height: 108,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tileHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    direction: 'ltr',
  },
  heroSymbol: {
    fontSize: 32,
    lineHeight: 36,
  },
  heroInfo: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 4,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    gap: 5,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryPillText: {
    fontSize: 10.5,
  },
  heroNameFa: {
    fontSize: 22,
    lineHeight: 30,
  },
  enPhoneticRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  coordRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  coordBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  coordText: {
    fontSize: 10.5,
  },
  heroSummaryBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 6,
  },
  heroSummaryText: {
    textAlign: 'right',
    lineHeight: 22,
  },
  heroSecondaryDesc: {
    textAlign: 'right',
    lineHeight: 19,
  },
  tabsBar: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 3,
  },
  tabText: {
    fontSize: 10,
    textAlign: 'center',
  },
  tabContent: {
    gap: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subBlock: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  subHeading: {
    marginBottom: 6,
    textAlign: 'right',
  },
  narrativeText: {
    textAlign: 'right',
    lineHeight: 22,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginVertical: 3,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
    textAlign: 'right',
    lineHeight: 21,
  },
  appGroup: {
    marginTop: 10,
  },
  noteCallout: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderStartWidth: 3,
  },
  isotopesChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  isotopeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  isotopeChipText: {
    fontSize: 11.5,
  },
  bottomActions: {
    marginTop: 20,
  },
});
