// =============================================
//  HomeScreen.tsx v4
//  主题切换 + 无人称代词
// =============================================

import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, TextInput, Modal,
  StatusBar, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Person } from '../types';
import { loadPeople, addPerson, deletePerson, getSummary } from '../storage';
import { checkAndScheduleReminders } from '../notifications';
import { useTheme } from '../ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

export default function HomeScreen({ navigation }: Props) {
  const { theme, isDark, toggleTheme } = useTheme();
  const [people, setPeople] = useState<Person[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadPeople().then(data => {
        setPeople(data);
        checkAndScheduleReminders(data);
      });
    }, [])
  );

  async function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    await addPerson(name);
    setNewName('');
    setModalVisible(false);
    setPeople(await loadPeople());
  }

  function handleLongPress(person: Person) {
    Alert.alert(
      `删除「${person.name}」`,
      '会同时删除这个人的所有记录，确定吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除', style: 'destructive',
          onPress: async () => {
            await deletePerson(person.id);
            setPeople(prev => prev.filter(p => p.id !== person.id));
          },
        },
      ]
    );
  }

  const today = new Date();
  const totalIOwe = people.reduce((acc, p) =>
    acc + p.records.filter(r => !r.settled && r.direction === 'i_owe').length, 0);
  const totalTheyOwe = people.reduce((acc, p) =>
    acc + p.records.filter(r => !r.settled && r.direction === 'they_owe').length, 0);
  const overdueCount = people.reduce((acc, p) =>
    acc + p.records.filter(r => {
      if (r.settled) return false;
      const days = Math.floor((today.getTime() - new Date(r.date).getTime()) / 86400000);
      return days >= 30;
    }).length, 0);

  function renderPerson({ item }: { item: Person }) {
    const summary = getSummary(item);
    const hasOverdue = item.records.some(r => {
      if (r.settled) return false;
      const days = Math.floor((today.getTime() - new Date(r.date).getTime()) / 86400000);
      return days >= 30;
    });

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
        onPress={() => navigation.navigate('Detail', { personId: item.id })}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.avatar, { backgroundColor: theme.surface2 }]}>
          <Text style={[styles.avatarText, { color: theme.accent }]}>{item.avatar}</Text>
          {hasOverdue && (
            <View style={[styles.overdueDot, { borderColor: theme.bg }]} />
          )}
        </View>

        <View style={styles.cardContent}>
          <Text style={[styles.personName, { color: theme.text }]}>{item.name}</Text>
          <View style={styles.summaryRow}>
            {summary.iOwe > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.redGlow, borderColor: theme.redBorder }]}>
                <Text style={[styles.badgeText, { color: theme.textMuted }]}>欠出 {summary.iOwe} 笔</Text>
              </View>
            )}
            {summary.theyOwe > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.greenGlow, borderColor: theme.greenBorder }]}>
                <Text style={[styles.badgeText, { color: theme.textMuted }]}>待收 {summary.theyOwe} 笔</Text>
              </View>
            )}
            {summary.total === 0 && (
              <Text style={[styles.clearedText, { color: theme.textDim }]}>两清了 ✓</Text>
            )}
            {hasOverdue && (
              <View style={[styles.badge, { backgroundColor: theme.accentGlow, borderColor: theme.accent }]}>
                <Text style={[styles.badgeText, { color: theme.textMuted }]}>⏰ 逾期</Text>
              </View>
            )}
          </View>
        </View>

        <Text style={[styles.arrow, { color: theme.border }]}>›</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.statusBar} />

      {/* 顶部 */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.headerTitle, { color: theme.accent }]}>我欠你一个</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textMuted }]}>
            {people.length} 个人情往来
          </Text>
        </View>
        <View style={styles.headerRight}>
          {/* 主题切换按钮 */}
          <TouchableOpacity style={[styles.themeBtn, { backgroundColor: theme.surface2 }]} onPress={toggleTheme}>
            <Text style={styles.themeBtnText}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          {/* 添加按钮 */}
          <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.accent }]} onPress={() => setModalVisible(true)}>
            <Text style={styles.addButtonText}>＋</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 中间列表 */}
      {people.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🤝</Text>
          <Text style={[styles.emptyTitle, { color: theme.textMuted }]}>还没有记录</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textDim }]}>
            点右上角 ＋ 添加第一个人{'\n'}开始记录你们之间的人情
          </Text>
          <TouchableOpacity style={[styles.emptyBtn, { backgroundColor: theme.accent }]} onPress={() => setModalVisible(true)}>
            <Text style={styles.emptyBtnText}>添加第一个人</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={people}
          keyExtractor={item => item.id}
          renderItem={renderPerson}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          style={styles.flatList}
        />
      )}

      {/* 底部统计栏 */}
      {people.length > 0 && (
        <View style={[styles.bottomBar, { borderTopColor: theme.border, backgroundColor: theme.bg }]}>
          <View style={[styles.statsRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TouchableOpacity style={styles.statItem} onPress={() => navigation.navigate('Stats')}>
              <Text style={[styles.statNumber, { color: theme.red }]}>{totalIOwe}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>欠出</Text>
            </TouchableOpacity>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity style={styles.statItem} onPress={() => navigation.navigate('Stats')}>
              <Text style={[styles.statNumber, { color: theme.green }]}>{totalTheyOwe}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>待收</Text>
            </TouchableOpacity>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity style={styles.statItem} onPress={() => navigation.navigate('Stats')}>
              <Text style={[styles.statNumber, { color: overdueCount > 0 ? theme.accent : theme.textDim }]}>
                {overdueCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>逾期</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.recordBtn, { backgroundColor: theme.accent }]}
            onPress={() => navigation.navigate('Add', {})}
          >
            <Text style={styles.recordBtnText}>✏️  记一笔</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 弹窗 */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>添加联系人</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.bg, color: theme.text, borderColor: theme.border }]}
              placeholder="输入名字"
              placeholderTextColor={theme.textMuted}
              value={newName}
              onChangeText={setNewName}
              autoFocus
              onSubmitEditing={handleAdd}
              returnKeyType="done"
              maxLength={10}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancel, { borderColor: theme.border }]}
                onPress={() => { setModalVisible(false); setNewName(''); }}
              >
                <Text style={[styles.modalCancelText, { color: theme.textMuted }]}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, { backgroundColor: newName.trim() ? theme.accent : theme.surface2 }]}
                onPress={handleAdd}
              >
                <Text style={styles.modalConfirmText}>添加</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 72 : 40,
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 26, fontWeight: '700', letterSpacing: 1 },
  headerSubtitle: { fontSize: 12, marginTop: 3, letterSpacing: 1 },
  headerRight: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  themeBtn: {
    width: 38, height: 38, borderRadius: 19,
    justifyContent: 'center', alignItems: 'center',
  },
  themeBtnText: { fontSize: 16 },
  addButton: {
    width: 42, height: 42, borderRadius: 21,
    justifyContent: 'center', alignItems: 'center',
  },
  addButtonText: { fontSize: 22, color: '#000', fontWeight: '300', lineHeight: 26 },

  flatList: { flex: 1 },
  list: { padding: 16, paddingBottom: 8 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 16,
    borderWidth: 1, gap: 14, marginBottom: 10,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700' },
  overdueDot: {
    position: 'absolute', top: 0, right: 0,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#f5c518',
    borderWidth: 2,
  },
  cardContent: { flex: 1, gap: 6 },
  personName: { fontSize: 17, fontWeight: '600' },
  summaryRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, borderWidth: 1 },
  badgeText: { fontSize: 11 },
  clearedText: { fontSize: 12 },
  arrow: { fontSize: 22 },

  emptyState: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    gap: 12, paddingHorizontal: 40, paddingBottom: 60,
  },
  emptyEmoji: { fontSize: 56, marginBottom: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '600' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  emptyBtnText: { color: '#000', fontWeight: '700', fontSize: 15 },

  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 20, paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    gap: 14,
  },
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1, borderRadius: 16, paddingVertical: 16,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statNumber: { fontSize: 28, fontWeight: '700' },
  statLabel: { fontSize: 10, letterSpacing: 1 },
  statDivider: { width: 1, height: 32 },
  recordBtn: { borderRadius: 14, padding: 16, alignItems: 'center' },
  recordBtnText: { fontSize: 16, fontWeight: '700', color: '#000', letterSpacing: 1 },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  modalBox: { width: '100%', borderRadius: 20, padding: 24, borderWidth: 1, gap: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  modalInput: { borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1 },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalCancel: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  modalCancelText: { fontSize: 15 },
  modalConfirm: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  modalConfirmText: { color: '#000', fontSize: 15, fontWeight: '700' },
});
