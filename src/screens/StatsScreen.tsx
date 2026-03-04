// =============================================
//  StatsScreen.tsx v2 — 主题 + 无人称代词
// =============================================

import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Person } from '../types';
import { loadPeople } from '../storage';
import { useTheme } from '../ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Stats'>;
};

export default function StatsScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [people, setPeople] = useState<Person[]>([]);

  useFocusEffect(useCallback(() => { loadPeople().then(setPeople); }, []));

  const today = new Date();
  const allRecords = people.flatMap(p => p.records);
  const activeRecords = allRecords.filter(r => !r.settled);
  const settledRecords = allRecords.filter(r => r.settled);
  const totalIOwe = activeRecords.filter(r => r.direction === 'i_owe').length;
  const totalTheyOwe = activeRecords.filter(r => r.direction === 'they_owe').length;

  const categories = ['吃饭', '帮忙', '钱', '礼物', '其他'];
  const categoryEmoji: Record<string, string> = { '吃饭': '🍜', '帮忙': '🤝', '钱': '💰', '礼物': '🎁', '其他': '📝' };
  const categoryCounts = categories
    .map(c => ({ name: c, emoji: categoryEmoji[c], count: activeRecords.filter(r => r.category === c).length }))
    .filter(c => c.count > 0)
    .sort((a, b) => b.count - a.count);

  const overdueRecords = people.flatMap(p =>
    p.records
      .filter(r => {
        if (r.settled) return false;
        return Math.floor((today.getTime() - new Date(r.date).getTime()) / 86400000) >= 30;
      })
      .map(r => ({
        ...r,
        personName: p.name,
        personId: p.id,
        days: Math.floor((today.getTime() - new Date(r.date).getTime()) / 86400000),
      }))
  );

  const busyPeople = [...people]
    .map(p => ({ ...p, activeCount: p.records.filter(r => !r.settled).length }))
    .filter(p => p.activeCount > 0)
    .sort((a, b) => b.activeCount - a.activeCount)
    .slice(0, 3);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.textMuted }]}>← 返回</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>统计</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* 总览 */}
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>总览</Text>
        <View style={styles.overviewRow}>
          <View style={[styles.overviewCard, { backgroundColor: theme.surface, borderColor: theme.redBorder }]}>
            <Text style={[styles.overviewNumber, { color: theme.red }]}>{totalIOwe}</Text>
            <Text style={[styles.overviewLabel, { color: theme.textMuted }]}>欠出</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: theme.surface, borderColor: theme.greenBorder }]}>
            <Text style={[styles.overviewNumber, { color: theme.green }]}>{totalTheyOwe}</Text>
            <Text style={[styles.overviewLabel, { color: theme.textMuted }]}>待收</Text>
          </View>
          <View style={[styles.overviewCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.overviewNumber, { color: theme.textMuted }]}>{settledRecords.length}</Text>
            <Text style={[styles.overviewLabel, { color: theme.textMuted }]}>已两清</Text>
          </View>
        </View>

        {/* 逾期 */}
        {overdueRecords.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>⏰ 超过30天未还</Text>
            {overdueRecords.map(r => (
              <TouchableOpacity
                key={r.id}
                style={[styles.overdueCard, { backgroundColor: theme.accentGlow, borderColor: `${theme.accent}44` }]}
                onPress={() => navigation.navigate('Detail', { personId: r.personId })}
              >
                <View style={styles.overdueLeft}>
                  <Text style={[styles.overdueWho, { color: theme.accent }]}>{r.personName}</Text>
                  <Text style={[styles.overdueDesc, { color: theme.textMuted }]}>{r.description}</Text>
                </View>
                <View style={styles.overdueDays}>
                  <Text style={[styles.overdueDaysNum, { color: theme.accent }]}>{r.days}</Text>
                  <Text style={[styles.overdueDaysLabel, { color: theme.textMuted }]}>天</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* 分类 */}
        {categoryCounts.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>分类分布</Text>
            <View style={[styles.categorySection, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              {categoryCounts.map(c => (
                <View key={c.name} style={styles.categoryRow}>
                  <Text style={styles.categoryEmoji}>{c.emoji}</Text>
                  <Text style={[styles.categoryName, { color: theme.textMuted }]}>{c.name}</Text>
                  <View style={[styles.categoryBarTrack, { backgroundColor: theme.surface2 }]}>
                    <View style={[styles.categoryBar, { width: `${(c.count / categoryCounts[0].count) * 100}%`, backgroundColor: theme.accent }]} />
                  </View>
                  <Text style={[styles.categoryCount, { color: theme.textMuted }]}>{c.count}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* 往来最多 */}
        {busyPeople.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>往来最多</Text>
            {busyPeople.map((p, i) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.busyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
                onPress={() => navigation.navigate('Detail', { personId: p.id })}
              >
                <Text style={[styles.busyRank, { color: theme.textDim }]}>#{i + 1}</Text>
                <View style={[styles.busyAvatar, { backgroundColor: theme.surface2 }]}>
                  <Text style={[styles.busyAvatarText, { color: theme.accent }]}>{p.avatar}</Text>
                </View>
                <Text style={[styles.busyName, { color: theme.text }]}>{p.name}</Text>
                <Text style={[styles.busyCount, { color: theme.textMuted }]}>{p.activeCount} 笔</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {allRecords.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>还没有数据{'\n'}先去记几条人情吧</Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 72 : 40,
    paddingHorizontal: 24, paddingBottom: 16, borderBottomWidth: 1,
  },
  backBtn: { fontSize: 15, width: 48 },
  title: { fontSize: 18, fontWeight: '700' },
  content: { padding: 20 },
  sectionLabel: { fontSize: 11, letterSpacing: 3, marginBottom: 12, marginTop: 24 },

  overviewRow: { flexDirection: 'row', gap: 10 },
  overviewCard: {
    flex: 1, borderWidth: 1, borderRadius: 16,
    padding: 16, alignItems: 'center', gap: 6,
  },
  overviewNumber: { fontSize: 32, fontWeight: '700' },
  overviewLabel: { fontSize: 11, letterSpacing: 1 },

  overdueCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 14, padding: 16, gap: 12, marginBottom: 8,
  },
  overdueLeft: { flex: 1, gap: 4 },
  overdueWho: { fontSize: 14, fontWeight: '700' },
  overdueDesc: { fontSize: 13 },
  overdueDays: { alignItems: 'center' },
  overdueDaysNum: { fontSize: 24, fontWeight: '700' },
  overdueDaysLabel: { fontSize: 11 },

  categorySection: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 14 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  categoryEmoji: { fontSize: 18, width: 24 },
  categoryName: { fontSize: 13, width: 32 },
  categoryBarTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  categoryBar: { height: '100%', borderRadius: 3 },
  categoryCount: { fontSize: 13, width: 20, textAlign: 'right' },

  busyCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 14, padding: 14, gap: 12, marginBottom: 8,
  },
  busyRank: { fontSize: 13, width: 24 },
  busyAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  busyAvatarText: { fontSize: 16, fontWeight: '700' },
  busyName: { flex: 1, fontSize: 15, fontWeight: '600' },
  busyCount: { fontSize: 13 },

  emptyState: { paddingTop: 60, alignItems: 'center', gap: 16 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 24 },
});
