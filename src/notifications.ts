// =============================================
//  notifications.ts — 提醒功能
//  超过30天未还清的记录，发本地通知提醒
// =============================================

import * as Notifications from 'expo-notifications';
import { Person } from './types';

// 设置通知显示方式（有声音、有badge）
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// 请求通知权限
export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// 检查并发送逾期提醒
export async function checkAndScheduleReminders(people: Person[]) {
  const granted = await requestNotificationPermission();
  if (!granted) return;

  const today = new Date();

  // 找出所有超过30天未还清的记录
  const overdueItems: { personName: string; description: string; days: number }[] = [];

  people.forEach(person => {
    person.records.forEach(record => {
      if (record.settled) return;
      const days = Math.floor(
        (today.getTime() - new Date(record.date).getTime()) / 86400000
      );
      if (days >= 30) {
        overdueItems.push({
          personName: person.name,
          description: record.description,
          days,
        });
      }
    });
  });

  if (overdueItems.length === 0) return;

  // 取消之前的所有提醒，避免重复
  await Notifications.cancelAllScheduledNotificationsAsync();

  // 发一条汇总通知
  const title = overdueItems.length === 1
    ? `和${overdueItems[0].personName}的人情超期了`
    : `有 ${overdueItems.length} 笔人情超过30天未还`;

  const body = overdueItems.length === 1
    ? `「${overdueItems[0].description}」已经 ${overdueItems[0].days} 天了`
    : overdueItems.slice(0, 2).map(i => `· ${i.personName}：${i.description}`).join('\n');

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: null, // 立即发送
  });
}
