// =============================================
//  AddScreen.tsx v2 — 主题 + 无人称代词
// =============================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, Platform,
  KeyboardAvoidingView
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Person } from '../types';
import { loadPeople, addRecord, addPerson } from '../storage';
import { useTheme } from '../ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Add'>;
  route: RouteProp<RootStackParamList, 'Add'>;
};

const CATEGORIES = ['吃饭', '帮忙', '钱', '礼物', '其他'] as const;

export default function AddScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const [people, setPeople] = useState<Person[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string>(route.params?.personId || '');
  const [newPersonName, setNewPersonName] = useState('');
  const [isNewPerson, setIsNewPerson] = useState(false);
  const [direction, setDirection] = useState<'i_owe' | 'they_owe'>('i_owe');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('吃饭');
  const [description, setDescription] = useState('');

  useEffect(() => { loadPeople().then(setPeople); }, []);

  async function handleSave() {
    let personId = selectedPersonId;
    if (isNewPerson) {
      const name = newPersonName.trim();
      if (!name) { Alert.alert('请输入名字'); return; }
      const person = await addPerson(name);
      personId = person.id;
    } else if (!personId) {
      Alert.alert('请选择一个人'); return;
    }
    if (!description.trim()) { Alert.alert('请描述一下这个人情'); return; }

    await addRecord(personId, {
      direction, category,
      description: description.trim(),
      date: new Date().toISOString().slice(0, 10),
      settled: false,
    });
    navigation.goBack();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.bg }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 顶部 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backBtn, { color: theme.textMuted }]}>← 返回</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>记一笔</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: theme.accent }]}>保存</Text>
          </TouchableOpacity>
        </View>

        {/* 方向 */}
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>这笔人情是</Text>
        <View style={styles.directionRow}>
          <TouchableOpacity
            style={[
              styles.dirBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
              direction === 'i_owe' && { borderColor: theme.red, backgroundColor: theme.redGlow },
            ]}
            onPress={() => setDirection('i_owe')}
          >
            <Text style={styles.dirEmoji}>😅</Text>
            <Text style={[styles.dirLabel, { color: theme.text }]}>欠出</Text>
            <Text style={[styles.dirSub, { color: theme.textMuted }]}>我欠对方</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.dirBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
              direction === 'they_owe' && { borderColor: theme.green, backgroundColor: theme.greenGlow },
            ]}
            onPress={() => setDirection('they_owe')}
          >
            <Text style={styles.dirEmoji}>😊</Text>
            <Text style={[styles.dirLabel, { color: theme.text }]}>待收</Text>
            <Text style={[styles.dirSub, { color: theme.textMuted }]}>对方欠我</Text>
          </TouchableOpacity>
        </View>

        {/* 选人 */}
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>对象是谁</Text>
        {!isNewPerson && (
          <ScrollView
            horizontal showsHorizontalScrollIndicator={false}
            style={styles.peopleScroll}
            contentContainerStyle={styles.peopleScrollContent}
          >
            {people.map(p => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.personChip,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  selectedPersonId === p.id && { borderColor: theme.accent, backgroundColor: theme.accentGlow },
                ]}
                onPress={() => setSelectedPersonId(p.id)}
              >
                <Text style={[styles.personChipAvatar, { color: theme.accent }]}>{p.avatar}</Text>
                <Text style={[
                  styles.personChipName,
                  { color: theme.textMuted },
                  selectedPersonId === p.id && { color: theme.accent, fontWeight: '700' },
                ]}>
                  {p.name}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.newPersonBtn, { borderColor: theme.border }]}
              onPress={() => { setIsNewPerson(true); setSelectedPersonId(''); }}
            >
              <Text style={[styles.newPersonBtnText, { color: theme.textMuted }]}>＋ 新联系人</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
        {isNewPerson && (
          <View style={styles.newPersonInput}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
              placeholder="输入名字"
              placeholderTextColor={theme.textMuted}
              value={newPersonName}
              onChangeText={setNewPersonName}
              autoFocus maxLength={10}
            />
            <TouchableOpacity onPress={() => setIsNewPerson(false)}>
              <Text style={[styles.cancelNewPersonText, { color: theme.accent }]}>从已有联系人选</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 分类 */}
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>类型</Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c}
              style={[
                styles.catBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
                category === c && { borderColor: theme.accent, backgroundColor: theme.accentGlow },
              ]}
              onPress={() => setCategory(c)}
            >
              <Text style={[styles.catText, { color: theme.textMuted }, category === c && { color: theme.accent, fontWeight: '700' }]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 描述 */}
        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>具体是什么</Text>
        <TextInput
          style={[styles.input, styles.descInput, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
          placeholder={`例如：${category === '吃饭' ? '请了顿火锅' : category === '帮忙' ? '帮忙搬家' : category === '钱' ? '借了500块' : '送了生日礼物'}`}
          placeholderTextColor={theme.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline maxLength={50}
          textAlignVertical="top"
        />
        <Text style={[styles.charCount, { color: theme.textDim }]}>{description.length}/50</Text>

        <TouchableOpacity style={[styles.saveButton, { backgroundColor: theme.accent }]} onPress={handleSave}>
          <Text style={styles.saveButtonText}>记下来</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: Platform.OS === 'ios' ? 72 : 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  backBtn: { fontSize: 15 },
  title: { fontSize: 18, fontWeight: '700' },
  saveBtn: { fontSize: 15, fontWeight: '700' },
  sectionLabel: { fontSize: 11, letterSpacing: 3, marginBottom: 12, marginTop: 4 },

  directionRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  dirBtn: {
    flex: 1, padding: 18, borderRadius: 16,
    borderWidth: 1, alignItems: 'center', gap: 4,
  },
  dirEmoji: { fontSize: 28 },
  dirLabel: { fontSize: 16, fontWeight: '700' },
  dirSub: { fontSize: 11 },

  peopleScroll: { marginBottom: 28, marginHorizontal: -24 },
  peopleScrollContent: { paddingHorizontal: 24, gap: 10 },
  personChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 24, paddingVertical: 10, paddingHorizontal: 16,
  },
  personChipAvatar: { fontSize: 16, fontWeight: '700' },
  personChipName: { fontSize: 14 },
  newPersonBtn: {
    borderWidth: 1, borderStyle: 'dashed', borderRadius: 24,
    paddingVertical: 10, paddingHorizontal: 16, justifyContent: 'center',
  },
  newPersonBtnText: { fontSize: 13 },
  newPersonInput: { marginBottom: 28, gap: 10 },
  cancelNewPersonText: { fontSize: 13 },

  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 },
  catBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  catText: { fontSize: 14 },

  input: { borderRadius: 14, padding: 16, fontSize: 16, borderWidth: 1 },
  descInput: { height: 100, marginBottom: 6 },
  charCount: { fontSize: 11, textAlign: 'right', marginBottom: 28 },
  saveButton: { borderRadius: 16, padding: 18, alignItems: 'center', marginTop: 8 },
  saveButtonText: { fontSize: 16, fontWeight: '700', color: '#000', letterSpacing: 2 },
});
