// =============================================
//  storage.ts — 本地存储逻辑
//  所有读写数据的操作都在这里
//  用 AsyncStorage 存到手机本地
// =============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Person, Record } from './types';

const STORAGE_KEY = 'iou_people';

// ----- 读取所有联系人 -----
export async function loadPeople(): Promise<Person[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    console.error('读取失败', e);
    return [];
  }
}

// ----- 保存所有联系人（覆盖写入）-----
export async function savePeople(people: Person[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(people));
  } catch (e) {
    console.error('保存失败', e);
  }
}

// ----- 添加一个新联系人 -----
export async function addPerson(name: string): Promise<Person> {
  const people = await loadPeople();
  const newPerson: Person = {
    id: Date.now().toString(),
    name,
    avatar: name.charAt(0).toUpperCase(),
    records: [],
  };
  people.push(newPerson);
  await savePeople(people);
  return newPerson;
}

// ----- 给某人添加一条人情记录 -----
export async function addRecord(
  personId: string,
  record: Omit<Record, 'id'>
): Promise<void> {
  const people = await loadPeople();
  const person = people.find(p => p.id === personId);
  if (!person) return;

  person.records.push({
    ...record,
    id: Date.now().toString(),
  });

  await savePeople(people);
}

// ----- 标记一条记录为已还清 -----
export async function settleRecord(
  personId: string,
  recordId: string
): Promise<void> {
  const people = await loadPeople();
  const person = people.find(p => p.id === personId);
  if (!person) return;

  const record = person.records.find(r => r.id === recordId);
  if (!record) return;

  record.settled = true;
  record.settledDate = new Date().toISOString().slice(0, 10);

  await savePeople(people);
}

// ----- 删除一条记录 -----
export async function deleteRecord(
  personId: string,
  recordId: string
): Promise<void> {
  const people = await loadPeople();
  const person = people.find(p => p.id === personId);
  if (!person) return;

  person.records = person.records.filter(r => r.id !== recordId);

  // 如果这个人没有任何记录了，也把人删掉
  const updatedPeople = person.records.length === 0
    ? people.filter(p => p.id !== personId)
    : people;

  await savePeople(updatedPeople);
}

// ----- 删除一个联系人（和他所有记录）-----
export async function deletePerson(personId: string): Promise<void> {
  const people = await loadPeople();
  await savePeople(people.filter(p => p.id !== personId));
}

// ----- 统计某人的欠账情况 -----
export function getSummary(person: Person) {
  const active = person.records.filter(r => !r.settled);
  const iOwe = active.filter(r => r.direction === 'i_owe').length;
  const theyOwe = active.filter(r => r.direction === 'they_owe').length;
  return { iOwe, theyOwe, total: active.length };
}
