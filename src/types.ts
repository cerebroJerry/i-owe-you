// =============================================
//  types.ts — 数据结构定义
//  整个App用到的所有数据类型都在这里
// =============================================

// 一条人情记录
export type Record = {
  id: string;           // 唯一ID，用时间戳生成
  direction: 'i_owe' | 'they_owe';  // 我欠他 or 他欠我
  category: '吃饭' | '帮忙' | '钱' | '礼物' | '其他';
  description: string;  // 具体描述，比如「帮我搬家」
  date: string;         // 记录日期，格式 2024-01-15
  settled: boolean;     // 是否已还清
  settledDate?: string; // 还清日期（可选）
};

// 一个联系人，包含他所有的人情记录
export type Person = {
  id: string;
  name: string;
  avatar: string;       // 用名字第一个字当头像
  records: Record[];
};

// 导航的页面参数类型
export type RootStackParamList = {
  Home: undefined;
  Add: { personId?: string };   // 可以指定给谁添加记录
  Detail: { personId: string }; // 查看某人的详细记录
  Stats: undefined;             // 统计页
};
