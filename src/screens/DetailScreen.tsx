// =============================================
//  DetailScreen.tsx v2 — 主题 + 无人称代词
// =============================================

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Person, Record } from '../types';
import { loadPeople, settleRecord, deleteRecord, getSummary } from '../storage';
import { useTheme } from '../ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Detail'>;
  route: RouteProp<RootStackParamList, 'Detail'>;
};

const CATEGORY_EMOJI: Record<string, string> = {
  '吃饭': '🍜', '帮忙': '🤝', '钱': '💰', '礼物': '🎁', '其他': '📝',
};

export default function DetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const [person, setPerson] = useState<Person | null>(null);
  const [showSettled, setShowSettled] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadPeople().then(people => {
        setPerson(people.find(p => p.id === route.params.personId) || null);
      });
    }, [route.params.personId])
  );

  async function reload() {
    const people = await loadPeople();
    setPerson(people.find(p => p.id === route.params.personId) || null);
  }

  function handleSettle(record: Record) {
    Alert.alert('标记为已还清', `「${record.description}」这笔人情已经还了？`, [
      { text: '还没', style: 'cancel' },
      { text: '是的，两清了', onPress: async () => { await settleRecord(person!.id, record.id); await reload(); } },
    ]);
  }

  function handleDelete(record: Record) {
    Alert.alert('删除这条记录', `确定删除「${record.description}」？`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: async () => { await deleteRecord(person!.id, record.id); await reload(); } },
    ]);
  }

  if (!person) return null;

  const summary = getSummary(person);
  const activeRecords = person.records.filter(r => !r.settled);
  const settledRecords = person.records.filter(r => r.settled);
  const displayRecords = showSettled ? settledRecords : activeRecords;

  function renderRecord({ item }: { item: Record }) {
    const isOwe = item.direction === 'i_owe';
    return (
      <View style={[styles.recordCard, { backgroundColor: theme.surface, borderColor: theme.border }, item.settled && { opacity: 0.45 }]}>
        <Text style={styles.recordEmoji}>{CATEGORY_EMOJI[item.category] || '📝'}</Text>
        <View style={styles.recordContent}>
          <View style={styles.recordTopRow}>
            <View style={[
              styles.dirTag,
              { backgroundColor: isOwe ? theme.redGlow : theme.greenGlow },
            ]}>
              <Text style={[styles.dirTagText, { color: isOwe ? theme.red : theme.green }]}>
                {isOwe ? '欠出' : '待收'}
              </Text>
            </View>
            <Text style={[styles.recordCategory, { color: theme.textMuted }]}>{item.category}</Text>
          </View>
          <Text style={[styles.recordDesc, { color: theme.text }, item.settled && { textDecorationLine: 'line-through', color: theme.textMuted }]}>
            {item.description}
          </Text>
          <Text style={[styles.recordDate, { color: theme.textDim }]}>
            {item.settled ? `${item.date} 记录 · ${item.settledDate} 两清 ✓` : item.date}
          </Text>
        </View>
        {!item.settled && (
          <View style={styles.recordActions}>
            <TouchableOpacity
              style={[styles.settleBtn, { borderColor: theme.accent, backgroundColor: theme.accentGlow }]}
              onPress={() => handleSettle(item)}
            >
              <Text style={[styles.settleBtnText, { color: theme.accent }]}>还清</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item)}>
              <Text style={[styles.deleteBtn, { color: theme.border }]}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* 顶部 */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.textMuted }]}>← 返回</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.accent }]}
          onPress={() => navigation.navigate('Add', { personId: person.id })}
        >
          <Text style={styles.addBtnText}>＋ 记一笔</Text>
        </TouchableOpacity>
      </View>

      {/* 人物卡 */}
      <View style={[styles.personCard, { borderBottomColor: theme.border }]}>
        <View style={[styles.personAvatar, { backgroundColor: theme.surface, borderColor: theme.accent }]}>
          <Text style={[styles.personAvatarText, { color: theme.accent }]}>{person.avatar}</Text>
        </View>
        <View style={styles.personInfo}>
          <Text style={[styles.personName, { color: theme.text }]}>{person.name}</Text>
          <View style={styles.statsRow}>
            {summary.iOwe > 0 && <Text style={[styles.statOwe, { color: theme.red }]}>欠出 {summary.iOwe} 笔</Text>}
            {summary.theyOwe > 0 && <Text style={[styles.statCredit, { color: theme.green }]}>待收 {summary.theyOwe} 笔</Text>}
            {summary.total === 0 && <Text style={[styles.statClear, { color: theme.textDim }]}>目前两清 ✓</Text>}
          </View>
        </View>
      </View>

      {/* 标签页 */}
      <View style={[styles.tabRow, { borderBottomColor: theme.border }]}>
        <TouchableOpacity style={[styles.tab, !showSettled && { borderBottomColor: theme.accent, borderBottomWidth: 2 }]} onPress={() => setShowSettled(false)}>
          <Text style={[styles.tabText, { color: !showSettled ? theme.accent : theme.textMuted }, !showSettled && { fontWeight: '700' }]}>
            未还清 {activeRecords.length > 0 ? `(${activeRecords.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, showSettled && { borderBottomColor: theme.accent, borderBottomWidth: 2 }]} onPress={() => setShowSettled(true)}>
          <Text style={[styles.tabText, { color: showSettled ? theme.accent : theme.textMuted }, showSettled && { fontWeight: '700' }]}>
            已还清 {settledRecords.length > 0 ? `(${settledRecords.length})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 记录列表 */}
      {displayRecords.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.textDim }]}>
            {showSettled ? '还没有还清的记录' : '和对方目前两清了 ✓'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayRecords}
          keyExtractor={item => item.id}
          renderItem={renderRecord}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  backBtn: { fontSize: 15 },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { color: '#000', fontSize: 13, fontWeight: '700' },

  personCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    paddingHorizontal: 24, paddingVertical: 20, borderBottomWidth: 1,
  },
  personAvatar: {
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2,
  },
  personAvatarText: { fontSize: 24, fontWeight: '700' },
  personInfo: { gap: 6 },
  personName: { fontSize: 22, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statOwe: { fontSize: 13 },
  statCredit: { fontSize: 13 },
  statClear: { fontSize: 13 },

  tabRow: {
    flexDirection: 'row', paddingHorizontal: 24, paddingTop: 12,
    gap: 4, borderBottomWidth: 1,
  },
  tab: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, marginBottom: -1 },
  tabText: { fontSize: 13, letterSpacing: 0.5 },

  list: { padding: 16 },
  recordCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, gap: 12,
  },
  recordEmoji: { fontSize: 26 },
  recordContent: { flex: 1, gap: 5 },
  recordTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dirTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  dirTagText: { fontSize: 11, fontWeight: '700' },
  recordCategory: { fontSize: 11 },
  recordDesc: { fontSize: 15, fontWeight: '500' },
  recordDate: { fontSize: 11 },
  recordActions: { alignItems: 'center', gap: 10 },
  settleBtn: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  settleBtnText: { fontSize: 12, fontWeight: '600' },
  deleteBtn: { fontSize: 16 },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 15, letterSpacing: 0.5 },
});
