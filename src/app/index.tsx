import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ElementOfTheDayCard, ScreenContainer } from '@/components';
import {
  PeriodicHeader,
  PeriodicLegend,
  PeriodicMatrix,
} from '@/features/periodic-table';
import { elementRepository } from '@/services/elementService';
import { ElementBase, ElementCategory } from '@/types';

export default function PeriodicTableScreen() {
  const router = useRouter();

  // Load all 118 elements from local offline repository
  const allElements = useMemo(() => elementRepository.getAllBaseElements(), []);

  // Category filter & active selected tile state
  const [selectedCategory, setSelectedCategory] = useState<ElementCategory | null>(null);
  const [lastSelectedAtomicNumber, setLastSelectedAtomicNumber] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const el of allElements) {
      counts[el.category] = (counts[el.category] ?? 0) + 1;
    }
    return counts;
  }, [allElements]);

  const filteredCount = useMemo(() => {
    if (!selectedCategory) return allElements.length;
    return categoryCounts[selectedCategory] ?? 0;
  }, [allElements.length, categoryCounts, selectedCategory]);

  const handleSelectElement = (element: ElementBase) => {
    setLastSelectedAtomicNumber(element.atomicNumber);
    router.push({
      pathname: '/element/[id]',
      params: { id: String(element.atomicNumber) },
    });
  };

  return (
    <ScreenContainer scrollable={true} contentContainerStyle={styles.containerPadding}>
      {/* Compact Header with Brand Identity, Search Trigger & Navigation */}
      <PeriodicHeader
        totalElementsCount={allElements.length}
        filteredCount={filteredCount}
        onSearchPress={() => router.push('/search')}
        onLearningPress={() => router.push('/learning')}
        onPersonalPress={() => router.push('/personal')}
        onToolsPress={() => router.push('/tools')}
        onCreatorPress={() => router.push('/creator')}
      />

      {/* Compact Single-Rail Category Legend & Filter */}
      <PeriodicLegend
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        elementCountsByCategory={categoryCounts}
      />

      {/* Visually Dominant 18-Group, 7-Period + F-Block Periodic Table */}
      <View style={styles.matrixSection}>
        <PeriodicMatrix
          elements={allElements}
          onSelectElement={handleSelectElement}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedElementNumber={lastSelectedAtomicNumber}
          cellSize={64}
        />
      </View>

      {/* Featured Element of the Day Spotlight Below Matrix */}
      <View style={styles.dailySection}>
        <ElementOfTheDayCard />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  containerPadding: {
    padding: 0,
    paddingBottom: 28,
  },
  matrixSection: {
    marginTop: 4,
  },
  dailySection: {
    marginTop: 12,
  },
});
