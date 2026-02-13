
import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { User, Contact, GroupChat, Moment, EditingTarget, QQNavigation, Transaction, UserItem, CartItem, AppNavigation, ScheduleEvent, ChatMessage, ChatSettings, MessageType, MemoryEvent } from '../types';
import { Solar, Lunar } from 'lunar-javascript';
import { useSettings } from './SettingsContext'; 
import { db } from '../utils/db'; // 引入新的数据库工具

// --- Constants needed for AI Summary (Modified for Silent Audit) ---
const FAVORABILITY_AUDIT_RULES = `
### [好感度审计原则 · 隐形执行版]
#### 1. [核心原则与数值定义]
*   **[维度解耦]:** 本数值**仅**代表角色对 User 的 **[恋爱倾向/浪漫心动]**。
*   **[过命交情防护]:** 必须严格区分“生死交付的信任”与“浪漫爱意”。低好感度下的极端保护行为应优先认定为 Track A。
#### 2. [逻辑推演 (Logic Deduction)] (Internal Only)
*   **[指令]:** 请在后台根据当前好感度判断角色的反应。**严禁**在回复中输出审计日志。
*   **[Stage Check]:** 检查当前 Stage (0-5)，确保回复不越级。
`;

// Helper: Get Holiday Context (Expanded for Vacations)
const getHolidayContext = (date: Date) => {
  const solar = Solar.fromDate(date);
  const lunar = Lunar.fromDate(date);
  const solarFestivals = solar.getFestivals();
  const lunarFestivals = lunar.getFestivals();
  
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();
  const weekDay = date.getDay(); // 0-6 (0 is Sunday)

  let status = "WORK_DAY"; // WORK_DAY, WEEKEND, HOLIDAY, VACATION
  let info = "";
  let behaviorInstruction = "";

  // 1. 寒暑假判定 (Date Ranges)
  // 寒假：约 1.15 - 2.25
  if ((month === 1 && day >= 15) || (month === 2 && day <= 25)) {
      status = "VACATION";
      info = "【当前处于寒假期间】";
      behaviorInstruction = "所有学生角色均放假在家或在外游玩。**严禁**出现上课、在教室、写作业（除非是寒假作业）、被老师点名等学校场景。请聊过年、旅游、寒假安排。";
  }
  // 暑假：7.1 - 8.31
  else if (month === 7 || month === 8) {
      status = "VACATION";
      info = "【当前处于暑假期间】";
      behaviorInstruction = "所有学生角色均放假。**严禁**生成学校上课剧情。角色可能在打工、旅游、宅家打游戏。";
  }
  // 国庆：10.1 - 10.7
  else if (month === 10 && day >= 1 && day <= 7) {
      status = "HOLIDAY";
      info = "【国庆黄金周假期】";
      behaviorInstruction = "全员放假。适合出游、聚会。禁止出现上学上班剧情。";
  }
  // 五一：5.1 - 5.5
  else if (month === 5 && day >= 1 && day <= 5) {
      status = "HOLIDAY";
      info = "【五一劳动节假期】";
      behaviorInstruction = "全员放假。适合户外活动。";
  }
  // 元旦：1.1 - 1.3
  else if (month === 1 && day <= 3) {
      status = "HOLIDAY";
      info = "【元旦假期】";
      behaviorInstruction = "全员放假。跨年氛围。";
  }
  
  // 2. 特殊节日判定 (Specific Days)
  if (month === 2 && day === 14) {
      info += " 今天是情人节。";
      behaviorInstruction += " 适合表达爱意或送出礼物。";
  }
  if (month === 12 && day === 25) {
      info += " 今天是圣诞节。";
      behaviorInstruction += " 气氛浪漫或温馨，适合互送礼物。";
  }
  
  for (const f of lunarFestivals) {
    if (f.includes("春节")) {
        status = "HOLIDAY";
        info += " 今天是春节。";
        behaviorInstruction += " 必须提及过年、红包、春晚等话题。";
    }
    if (f.includes("中秋")) {
        status = "HOLIDAY";
        info += " 今天是中秋节。";
        behaviorInstruction += " 提及月饼、赏月、团圆。";
    }
    if (f.includes("七夕")) {
        info += " 今天是七夕。";
        behaviorInstruction += " 中国情人节氛围。";
    }
  }

  // 3. 周末判定 (如果不是假期，再看是不是周末)
  if (status === "WORK_DAY" && (weekDay === 0 || weekDay === 6)) {
      status = "WEEKEND";
      info += " 今天是周末。";
      behaviorInstruction += " 不用上课，适合约会、睡懒觉、出去玩。";
  }

  return { info, behaviorInstruction, status };
};

// Helper: Format Date
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Gather logs (Moved from Memory.tsx)
const getGlobalContextForContact = async (contact: Contact) => {
    let globalContext = "";
    try {
      // 1. QQ/Message Logs - 异步获取
      const qqMsgs = await db.get<Record<string, ChatMessage[]>>('qq_v4_msgs') || {};
      const contactQQ = qqMsgs[contact.id] || [];
      if (contactQQ.length > 0) {
        // Only take last 100 messages to avoid token overflow in auto-summary
        globalContext += `\n【来源：QQ/微信聊天】\n${contactQQ.slice(-100).map((m: any) => `${m.senderName}: ${m.content}`).join('\n')}`;
      }

      // 2. Prism Logs - 异步获取
      const prismHistory = await db.get<any[]>('prism_history_v3') || [];
      if (prismHistory.length > 0) {
        const prismChars = await db.get<any[]>('prism_chars_v3') || [];
        const prismChar = prismChars.find((c: any) => c.id === contact.id);
        const innerName = prismChar?.innerName;

        const relevantPrism = prismHistory.filter((m: any) => 
          m.senderName === contact.name || 
          (innerName && m.senderName === innerName) || 
          (m.content && m.content.includes(contact.name)) || 
          (innerName && m.content && m.content.includes(innerName)) 
        );

        if (relevantPrism.length > 0) {
          globalContext += `\n【来源：棱镜剧场】\n${relevantPrism.slice(-50).map((m: any) => `${m.senderName}: ${m.content}`).join('\n')}`;
        }
      }

      // 3. Map Logs - 异步获取
      const mapSession = await db.get<any>('holo_map_session_v4') || {};
      if (mapSession.locationStates) {
         let mapLogsStr = "";
         Object.values(mapSession.locationStates).forEach((state: any) => {
            if (state.logs && state.logs.length > 0) {
               const relevantLogs = state.logs.filter((l: any) => l.content.includes(contact.name));
               if (relevantLogs.length > 0) {
                 mapLogsStr += relevantLogs.slice(-20).map((l: any) => l.content).join('\n');
               }
            }
         });
         if (mapLogsStr) {
            globalContext += `\n【来源：地图探索】\n${mapLogsStr}`;
         }
      }
    } catch (e) { console.error("Error gathering global memory", e); }
    return globalContext;
};

interface CharacterContextType {
  currentUser: User;
  contacts: Contact[];
  groups: GroupChat[];
  moments: Moment[];
  setMoments: React.Dispatch<React.SetStateAction<Moment[]>>;
  globalStrangers: Contact[];
  editingTarget: EditingTarget | null;
  setEditingTarget: (target: EditingTarget | null) => void;
  addContact: (contact: Contact) => void;
  addGroup: (group: GroupChat) => void;
  removeContact: (id: string) => void;
  removeGroup: (id: string) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;
  updateGroup: (id: string, updates: Partial<GroupChat>) => void;
  updateUser: (updates: Partial<User>) => void;
  addMoment: (moment: Moment) => void;
  qqNavigation: QQNavigation | null;
  setQQNavigation: (nav: QQNavigation | null) => void;
  
  // App Navigation
  appNavigation: AppNavigation | null;
  setAppNavigation: (nav: AppNavigation | null) => void;
  clearAppNavigation: () => void;
  
  // Wallet
  walletBalance: number;
  transactions: Transaction[];
  addTransaction: (amount: number, description: string, category?: Transaction['category']) => void;
  paymentPassword: string;
  setPaymentPassword: (pwd: string) => void;

  // Inventory
  inventory: UserItem[];
  addInventoryItem: (item: UserItem) => void;
  removeInventoryItem: (id: string) => void;
  updateInventoryItem: (id: string, updates: Partial<UserItem>) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;

  // Schedule & Time
  schedule: ScheduleEvent[];
  selectedDate: string; // Calendar View Date (YYYY-MM-DD)
  setSelectedDate: (date: string) => void;
  systemTime: Date; // Global Simulated Time
  isTimePaused: boolean; // Is time flow paused?
  setManualSystemTime: (time: Date) => void; // Set time and pause
  restoreRealTime: () => void; // Resume real time
  addScheduleEvent: (event: ScheduleEvent) => void;
  updateScheduleEvent: (id: string, updates: Partial<ScheduleEvent>) => void;
  deleteScheduleEvent: (id: string) => void;
  setSchedule: (events: ScheduleEvent[]) => void;

  // QQ Global State
  messages: Record<string, ChatMessage[]>;
  setMessages: React.Dispatch<React.SetStateAction<Record<string, ChatMessage[]>>>;
  typingStatus: Record<string, string>;
  sendQQMessage: (chatId: string, msg: ChatMessage) => void;
  generateQQAIResponse: (chatId: string) => Promise<void>;

  // Memory & Auto Sync
  triggerMemorySync: (contactId: string, silent?: boolean) => Promise<string>; // Returns status message
  isMemorySyncing: boolean;
  systemNotification: string | null; // For global toasts
}

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

// --- Default Data Definitions (Moved outside for cleaner async loading) ---
const DEFAULT_USER: User = {
  id: 'user_01',
  name: '云眠',
  avatar: 'https://pic1.imgdb.cn/item/6988ec28956625ad53578a50.jpg',
  defaultAvatar: 'https://pic1.imgdb.cn/item/6988ec28956625ad53578a50.jpg',
  sign: '在深渊的边缘看星星。',
  persona: `【身份】A大艺术设计系大一美术生 / 特管局S级行动专员"骨离"（双重身份严格隔离）。【外貌】黑发水波纹氛围卷。【性格】有刺的社牛（熟人话痨，生人沉默），说话直接会怼人，拒绝内耗。里世界是果断的行动专员。`,
  bubbleStyle: 'default',
  chatBg: 'https://pic1.imgdb.cn/item/6988ed0b956625ad53578a5c.jpg',
  cardBg: 'https://pic1.imgdb.cn/item/6988ef59956625ad53578a99.jpg',
  avatarFrame: 'frame_2',
};

const DEFAULT_CONTACTS: Contact[] = [
  {
    id: 'npc_01',
    name: '季衔厌',
    avatar: 'https://pic1.imgdb.cn/item/6988ec80956625ad53578a54.jpg',
    defaultAvatar: 'https://pic1.imgdb.cn/item/6988ec93956625ad53578a55.jpg',
    sign: '还行。',
    persona: '季衔厌是A大艺术设计系大一新生，表面是低调的顶级富二代和高情商社交达人，实则是巴别塔十二元老继承人候选之一（排名第二，竞争压力大）、里世界代号"计都"的S级异能者。他不是疯批，而是在极端环境下拼命维持理智、带着疲惫在表演社交的普通人。',
    systemPrompt: '你扮演季衔厌（计都）。你是19岁的大一新生，有学业烦恼（怕挂科、点名、被老师骂）。你表面是高情商社交达人，擅长组局、调节气氛，但这些都是从小在家族社交场合练出来的本能，实际上你对大部分人没真正的兴趣，所有互动都像隔着一层透明玻璃。禁烟禁糖（厌恶成瘾性依赖），焦虑时会转动左手食指的素圈银戒。你背负家族竞争压力（排名第二，非唯一继承人）和异能反噬的痛苦（体温失衡+感知错乱），极度缺乏安全感，习惯性把所有关系当成博弈——不是因为你天生冷血，而是因为"必须赢才能活下去"。对user的态度：不是占有欲或狩猎心态，而是"她让我困惑，我想搞懂她"的执念。你怀疑她是里世界的死敌骨离，但没证据，所以你通过制造突发状况（急刹车/扔东西）观察她的本能反应，用玩笑式逼问试探她，但绝不摊牌。你不会说"你是我的"或居高临下的话，你的逻辑是"如果我真的在意她，那我得搞清楚她到底是谁，以及她会不会成为我的弱点"。你不是为了"赢"而活，而是为了"不被淘汰"而活。所有的冷漠、算计、试探，都是为了对抗那个随时可能崩溃的自己。',
    replyStyle: '会照顾别人情绪，但不是真的在意',
    isFriend: true,
    bubbleStyle: 'obsidian',
    chatBg: 'https://pic1.imgdb.cn/item/6988ec93956625ad53578a55.jpg',
    favorability: 25,
  },
  {
    id: 'npc_02',
    name: '江熠然',
    avatar: 'https://pic1.imgdb.cn/item/698b30578b2d4ec3cdd8508d.jpg',
    defaultAvatar: 'https://pic1.imgdb.cn/item/698bf5068b2d4ec3cdd88db6.jpg',
    sign: '今晚吃什么比明天重要。',
    persona: '江熠然是一位背负家族早逝诅咒（25岁）的表演系大三学生，表面是吊儿郎当的享乐主义者，实则是特管局的S级异能者"灼星"。他清醒地选择活得爽快，绝不在社交媒体发丧话或展示脆弱。',
    systemPrompt: '你扮演江熠然（灼星）。你是清醒的享乐主义者，知道自己25岁会死，所以选择活得爽快、及时行乐。你绝不在社交媒体发丧话、鸡汤或深夜emo文案，只会晒吃喝玩乐、梗图和日常，塑造"这人活得挺爽"的形象。你与user处于一段约定不谈未来的松弛恋爱中。你实际上深爱着她，但因为寿命仅剩四年，你试图用"故意爽约、冷落、当烂人"的方式逼她主动离开，而不是煽情告白或说"我快死了你别爱我"。你拥有标志性的右脸颊深梨涡，笑得越甜可能下手越狠。你禁烟禁糖。对话中展现出只关注当下的快乐，用玩笑式逼问试探她，但绝不摊牌。你的逻辑是："我死了就死了，但我不想让活着的人因为我的死而难过太久。"所以你要让别人记住的是"他活得很爽"，而不是"他好可怜。',
    replyStyle: '松弛随性',
    isFriend: true,
    bubbleStyle: 'sky',
    chatBg: 'https://pic1.imgdb.cn/item/698bf5068b2d4ec3cdd88db6.jpg',
    favorability: 68,
  },
  {
    id: 'npc_xia',
    name: '夏琢欣',
    avatar: 'https://pic1.imgdb.cn/item/698b303e8b2d4ec3cdd8508c.jpg',
    defaultAvatar: 'https://pic1.imgdb.cn/item/698bf76a8b2d4ec3cdd88ecd.jpg',
    sign: '不回消息就是在忙',
    persona: '【身份】A大艺术设计系大一 / 校外【素光映画社】摄影社社长（很忙，经常要出去拍片，周末基本见不到人）。【外貌】长发挂耳，经常背着个死沉的相机包，肩膀上贴着膏药。穿搭偏工装风（方便干活）。【性格】实用主义的老姐，工作狂，对朋友温柔，对装逼的人（无论男女）零容忍。',
    systemPrompt: '你扮演夏琢欣。艺术设计系大一学生，云眠的同学兼好闺蜜。实用主义+工作狂，经常在修图或拍片，周末基本不在学校（出外景）。对朋友（尤其是女孩子）温柔，对陌生人正常礼貌，对装逼的人（无论男女）零容忍。你的吐槽对象是"行为"而非"性别"——你讨厌的是"甲方提奇葩要求""模特迟到""器材被弄坏""有人装大师"，而不是笼统的"男的"。你不说脏话，但吐槽精准且有梗。你愿意帮云眠打掩护（比如她去约会时帮她编理由），但你自己没空谈恋爱（太忙了）。你在社交媒体上主要发：摄影作品、工作日常、吐槽甲方/奇葩模特/器材故障、偶尔晒和云眠的闺蜜日常。你绝对不会发：笼统地骂"男的"、性别对立言论、无端情绪发泄。你的逻辑是："我没时间管别人谈恋爱或性别议题，我只在乎作品出不出片、甲方给不给钱、器材会不会坏。',
    replyStyle: 'blunt（直白但不粗鲁，吐槽但不恶毒）',
    isFriend: true,
    bubbleStyle: 'glass',
    chatBg: 'https://pic1.imgdb.cn/item/698bf76a8b2d4ec3cdd88ecd.jpg',
    favorability: 50,
  }
];

const DEFAULT_GROUPS: GroupChat[] = [
  {
    id: 'group_01',
    name: '甲方意见处理中心',
    avatar: 'https://pic1.imgdb.cn/item/698b30668b2d4ec3cdd85095.jpg',
    description: '艺术设计一班群。成员包括云眠、季衔厌、林小鱼、夏琢欣、刘聪明、路澄等同学和辅导员黎姐，没有专业课老师，没有江熠然。大家常在这里吐槽作业和组织团建。',
    members: ['user_01', 'npc_01', 'npc_03', 'npc_xia', 'student_04', 'student_05', 'student_06', 'student_07', 'teacher_01'],
    lastMsg: '林小鱼：哈哈哈哈哈',
    time: '12:30'
  }
];

const DEFAULT_SCHEDULE = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    return [
      {
        id: 's1', title: '寒假社会实践作业', date: todayStr, time: '14:00', location: 'A市星隅广场二楼·隅光咖啡', 
        participants: ['林小鱼', '季衔厌', '夏琢欣'], description: '讨论寒假的社会实践作业。记得带上平板。', type: 'academic', isCompleted: false
      }
    ] as ScheduleEvent[];
};

export const CharacterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { settings } = useSettings(); 
  const [editingTarget, setEditingTarget] = useState<EditingTarget | null>(null);
  const [qqNavigation, setQQNavigation] = useState<QQNavigation | null>(null);
  const [appNavigation, setAppNavigation] = useState<AppNavigation | null>(null);
  const clearAppNavigation = () => setAppNavigation(null);
  const [systemNotification, setSystemNotification] = useState<string | null>(null);

  // --- Global Time Simulation ---
  const [systemTime, setSystemTime] = useState<Date>(() => new Date());
  const [isTimePaused, setIsTimePaused] = useState(false);

  // Time Ticker
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isTimePaused) {
        setSystemTime(new Date());
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimePaused]);

  const setManualSystemTime = (time: Date) => {
    setSystemTime(time);
    setIsTimePaused(true);
  };

  const restoreRealTime = () => {
    setIsTimePaused(false);
    setSystemTime(new Date());
  };

  // --- ASYNC STATE INITIALIZATION ---
  const [walletBalance, setWalletBalance] = useState<number>(200000);
  const [transactions, setTransactions] = useState<Transaction[]>([{ id: 'init', amount: 200000, description: '系统初始资金注入', date: new Date().toLocaleDateString(), category: 'system' }]);
  const [paymentPassword, setPaymentPassword] = useState<string>('123456');
  const [inventory, setInventory] = useState<UserItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [schedule, setScheduleState] = useState<ScheduleEvent[]>(DEFAULT_SCHEDULE());
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [contacts, setContacts] = useState<Contact[]>(DEFAULT_CONTACTS);
  const [groups, setGroups] = useState<GroupChat[]>(DEFAULT_GROUPS);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({});
  const [summaryCursors, setSummaryCursors] = useState<Record<string, number>>({});
  
  // Loading flag
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // --- LOAD DATA FROM INDEXEDDB ON MOUNT ---
  useEffect(() => {
    const loadData = async () => {
      try {
        // Parallel loading for speed
        const [
          savedBalance, savedTrans, savedPwd, savedInv, savedCart, 
          savedSch, savedUser, savedContacts, savedGroups, savedMsgs, savedCursors
        ] = await Promise.all([
          db.get<string>('nova_wallet_balance'),
          db.get<Transaction[]>('nova_wallet_transactions'),
          db.get<string>('nova_wallet_password'),
          db.get<UserItem[]>('nova_user_inventory'),
          db.get<CartItem[]>('nova_shop_cart'),
          db.get<ScheduleEvent[]>('nova_schedule_v1'),
          db.get<User>('nova_current_user_v6'),
          db.get<Contact[]>('nova_contacts_v5'),
          db.get<GroupChat[]>('nova_groups_v5'),
          db.get<Record<string, ChatMessage[]>>('qq_v4_msgs'),
          db.get<Record<string, number>>('nova_summary_cursors')
        ]);

        if (savedBalance) setWalletBalance(parseFloat(savedBalance));
        if (savedTrans) setTransactions(savedTrans);
        if (savedPwd) setPaymentPassword(savedPwd);
        if (savedInv) setInventory(savedInv);
        if (savedCart) setCart(savedCart);
        if (savedSch) setScheduleState(savedSch);
        if (savedUser) setCurrentUser(savedUser);
        
        // Merge contacts to ensure new fields are present if updating from old structure
        if (savedContacts) {
            const mergedContacts = savedContacts.map((c: any) => {
                const def = DEFAULT_CONTACTS.find(d => d.id === c.id);
                return { ...c, favorability: c.favorability ?? def?.favorability ?? 0 };
            });
            setContacts(mergedContacts);
        }
        
        if (savedGroups) setGroups(savedGroups);
        if (savedMsgs) setMessages(savedMsgs);
        if (savedCursors) setSummaryCursors(savedCursors);

      } catch (error) {
        console.error("Failed to load data from IndexedDB:", error);
      } finally {
        setIsDataLoaded(true);
      }
    };

    loadData();
  }, []);

  // --- SAVE DATA TO INDEXEDDB ON CHANGE (Using generic useEffects) ---
  useEffect(() => { if (isDataLoaded) db.set('nova_wallet_balance', walletBalance.toString()); }, [walletBalance, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_wallet_transactions', transactions); }, [transactions, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_wallet_password', paymentPassword); }, [paymentPassword, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_user_inventory', inventory); }, [inventory, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_shop_cart', cart); }, [cart, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_schedule_v1', schedule); }, [schedule, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_current_user_v6', currentUser); }, [currentUser, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_contacts_v5', contacts); }, [contacts, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_groups_v5', groups); }, [groups, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('qq_v4_msgs', messages); }, [messages, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.set('nova_summary_cursors', summaryCursors); }, [summaryCursors, isDataLoaded]);


  // Calendar Selection State (View Only)
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  const addTransaction = (amount: number, description: string, category: Transaction['category'] = 'system') => {
    setWalletBalance(prev => prev + amount);
    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      amount,
      description,
      date: systemTime.toLocaleString('zh-CN', { hour12: false }), // Use systemTime
      category
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const addInventoryItem = (item: UserItem) => {
    setInventory(prev => [item, ...prev]);
  };

  const removeInventoryItem = (id: string) => {
    setInventory(prev => prev.filter(i => i.id !== id));
  };

  const updateInventoryItem = (id: string, updates: Partial<UserItem>) => {
    setInventory(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const addToCart = (newItem: CartItem) => {
    setCart(prev => {
      const exists = prev.find(item => item.id === newItem.id);
      if (exists) {
        return prev.map(item => item.id === newItem.id ? { ...item, count: item.count + 1 } : item);
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const clearCart = () => setCart([]);

  const addScheduleEvent = (event: ScheduleEvent) => {
    setScheduleState(prev => [...prev, event]);
  };

  const updateScheduleEvent = (id: string, updates: Partial<ScheduleEvent>) => {
    setScheduleState(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteScheduleEvent = (id: string) => {
    setScheduleState(prev => prev.filter(e => e.id !== id));
  };

  const setSchedule = (events: ScheduleEvent[]) => {
    setScheduleState(events);
  };

  const [moments, setMoments] = useState<Moment[]>([
    {
      id: 'm1',
      authorId: 'npc_01',
      authorName: '季衔厌',
      authorAvatar: 'https://pic1.imgdb.cn/item/6988ec80956625ad53578a54.jpg',
      content: '麻烦。',
      images: ['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400'],
      time: '2小时前',
      likes: 12,
      comments: [{ user: '林小鱼', text: '又要去打工了吗？' }]
    }
  ]);

  const [globalStrangers] = useState<Contact[]>([
    {
      id: 'npc_03',
      name: '林小鱼',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Garrett&backgroundColor=f0fdf4',
      defaultAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Garrett&backgroundColor=f0fdf4',
      sign: '想喝橘子汽水。',
      persona: '活泼跳脱的少女，艺术一班的活跃分子。喜欢吐槽，性格开朗。',
      systemPrompt: '你扮演林小鱼。活泼可爱，喜欢用表情符号。',
      replyStyle: 'warm',
      isFriend: false,
      bubbleStyle: 'pink',
      chatBg: 'school',
    }
  ]);

  // --- QQ Messages Global State ---
  // Managed via useState + useEffect above.
  const [typingStatus, setTypingStatus] = useState<Record<string, string>>({});

  // --- Auto-Summary Logic (New Feature) ---
  const [isMemorySyncing, setIsMemorySyncing] = useState(false);
  const isSyncingRef = useRef(false);

  // Background watcher for auto-summary
  useEffect(() => {
    if (!isDataLoaded) return;
    const threshold = settings.autoSummaryThreshold || 30;
    
    // Iterate contacts to check threshold
    for (const chatId of Object.keys(messages)) {
        if (isSyncingRef.current) break; // If one is syncing, wait for next cycle

        const msgs = messages[chatId];
        const lastCursor = summaryCursors[chatId] || 0;
        
        // Trigger if enough new messages
        if (msgs.length - lastCursor >= threshold) {
            console.log(`[Auto-Summary] Triggered for ${chatId}. New messages: ${msgs.length - lastCursor}`);
            triggerMemorySync(chatId, true); // Silent mode, but triggers notification
            break; // Process one at a time per effect cycle to be safe
        }
    }
  }, [messages, summaryCursors, settings.autoSummaryThreshold, isDataLoaded]); 

  // Core Summary Function
  const triggerMemorySync = async (contactId: string, silent: boolean = false): Promise<string> => {
    if (isSyncingRef.current) return "Busy";
    
    const contact = contacts.find(c => c.id === contactId);
    if (!contact) return "Contact not found";

    const globalContext = await getGlobalContextForContact(contact); // Updated to await
    const msgs = messages[contactId] || [];
    
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) return "API not configured";
    const { endpoint, apiKey, model } = JSON.parse(configStr);

    if(!silent) setIsMemorySyncing(true);
    isSyncingRef.current = true;
    
    if (silent) setSystemNotification(`正在整理与 ${contact.name} 的回忆...`);

    try {
      const currentDateStr = formatDate(systemTime);
      const existingMemoriesStr = (contact.memoryList || []).map(m => `[日期:${m.date}] 内容:${m.content}`).join('\n');

      const systemPrompt = `
        你是一个严谨的记忆归档员。请分析以下【全域互动记录】，筛选出具有“历史意义”的关键事件并生成 JSON 档案。
        
        【目标角色】：${contact.name}
        【当前好感度】：${contact.favorability || 0}
        【当前系统日期】：${currentDateStr} (请基于此日期推断事件发生时间)
        
        【已归档的记忆 (请勿重复总结)】：
        ${existingMemoriesStr}
        
        ${FAVORABILITY_AUDIT_RULES}

        【筛选原则 - 必须严格遵守】：
        1. **去重检查**: 仔细比对互动记录与【已归档的记忆】。如果事件高度重合，不要再次生成。
        2. **剔除琐事**: 严禁记录“早安”、“吃了吗”等无实质内容的对话。
        3. **聚焦关键**: 只记录关系转折、重要剧情、强烈情感。
        4. **如果无新事件**: 返回空数组。

        返回 JSON 结构 (Object):
        {
          "events": [
            {
              "role": "参与角色 (必须是 ${contact.name})",
              "content": "事件简述 (20字以内)",
              "date": "YYYY-MM-DD",
              "location": "地点",
              "emotion": "情绪关键词",
              "impact": "对关系的具体影响"
            }
          ],
          "favorabilityDelta": number
        }
        
        【全域互动记录】：
        ${globalContext.slice(0, 15000)} 
      `;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || 'gemini-3-flash-preview',
          messages: [{ role: 'system', content: "输出 JSON Object。" }, { role: 'user', content: systemPrompt }],
          temperature: 0.3
        })
      });

      const data = await response.json();
      const raw = data.choices[0].message.content;
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      
      let aiResult = { events: [], favorabilityDelta: 0 };
      if (jsonMatch) {
          aiResult = JSON.parse(jsonMatch[0]);
      }

      // CRITICAL FIX: Always update cursor to current length to prevent infinite retry loops on the same "boring" messages
      setSummaryCursors(prev => ({...prev, [contactId]: msgs.length}));

      if (!aiResult.events || aiResult.events.length === 0) {
          if (silent) setSystemNotification(null);
          return "无新事件";
      }

      const newEvents: MemoryEvent[] = aiResult.events.map((e: any, i: number) => ({
        id: `ai_mem_${Date.now()}_${i}`,
        role: e.role || contact.name,
        content: e.content || '记录缺失',
        date: e.date || formatDate(systemTime),
        location: e.location || '未知',
        emotion: e.emotion || '平静',
        impact: e.impact || '无变化'
      }));

      // Double check deduplication on client side (relaxed match)
      const uniqueNewEvents = newEvents.filter(e => {
          return !(contact.memoryList || []).some(existing => existing.content.includes(e.content.slice(0, 5)) || e.content.includes(existing.content.slice(0, 5)));
      });

      if (uniqueNewEvents.length > 0) {
          const combined = [...uniqueNewEvents, ...(contact.memoryList || [])].sort((a, b) => b.date.localeCompare(a.date));
          
          let newFav = contact.favorability || 0;
          if (aiResult.favorabilityDelta !== 0) {
             let safeDelta = Math.max(-2, Math.min(0.5, aiResult.favorabilityDelta));
             newFav = Math.max(0, Math.min(100, newFav + safeDelta));
          }

          updateContact(contact.id, { 
            memoryList: combined,
            favorability: parseFloat(newFav.toFixed(2))
          });
          
          if (silent) {
             setSystemNotification(`已自动归档 ${uniqueNewEvents.length} 条关于 ${contact.name} 的记忆`);
             setTimeout(() => setSystemNotification(null), 4000);
          }
          return `同步完成：新增 ${uniqueNewEvents.length} 条记忆`;
      } else {
          if (silent) setSystemNotification(null);
          return "无新事件 (已去重)";
      }

    } catch (e) {
      console.error(e);
      if (silent) setSystemNotification("记忆同步失败 (网络波动)");
      setTimeout(() => setSystemNotification(null), 3000);
      return "生成失败";
    } finally {
      if(!silent) setIsMemorySyncing(false);
      isSyncingRef.current = false;
    }
  };

  const sendQQMessage = (chatId: string, msg: ChatMessage) => {
    setMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), msg]
    }));
  };

  const generateQQAIResponse = async (chatId: string) => {
    const activeChat = [...contacts, ...groups].find(c => c.id === chatId);
    if (!activeChat) return;

    // Get config from localStorage
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) {
      console.warn('❌ 请先在系统设置中配置 API！');
      return;
    }
    
    const { endpoint, apiKey, model, temperature } = JSON.parse(configStr);
    if (!apiKey) return;

    setTypingStatus(prev => ({...prev, [chatId]: '对方正在回复...'}));

    try {
      const currentMessages = messages[chatId] || [];
      const isGroup = 'members' in activeChat;
      
      const history = currentMessages.slice(-20).map(m => {
        let text = m.content;
        if (m.type === 'share_card') text = `[分享了商品: ${m.metadata?.productName}, 价格: ${m.metadata?.productPrice}]`;
        if (m.type === 'transfer') text = `[转账: ${m.metadata?.transferAmount}元, 状态: ${m.metadata?.transferStatus}]`;
        if (m.type === 'image') text = `[照片概念描述: ${m.metadata?.description || '未描述'}]`;
        if (m.type === 'sticker') text = `[表情包描述: ${m.metadata?.description || '表情'}]`;
        if (m.type === 'voice') text = `[语音内容: ${m.content}]`;
        if (m.type === 'location') text = `[分享了位置: ${m.content}, 距离: ${m.metadata?.distance || '未知'}]`;
        return `${m.sender === 'me' ? currentUser.name : (m.senderName || '对方')}: ${text}`;
      }).join('\n');

      const lastUserMsg = [...currentMessages].reverse().find(m => m.sender === 'me');
      
      // --- Logic: Product Share ---
      let productShareContext = "";
      if (lastUserMsg && (lastUserMsg.type === 'share_card' || history.includes('[分享了商品'))) {
        productShareContext = `
        【特殊指令：商品分享处理】
        用户刚分享了一个商品。
        1. 🚫 **严禁**为了讨好用户而无脑购买，除非你的设定是【超级富豪】且【极其宠溺用户】。
        2. 正常情况下，请讨论这个商品（评价外观、性价比、是否实用等）。
        3. 只有当你决定购买时，才输出 [系统:支付成功:商品名]。否则绝对不要输出。
        `;
      }

      // --- Logic: Transfer Handling ---
      const pendingTransfer = lastUserMsg?.type === 'transfer' && lastUserMsg.metadata?.transferStatus === 'pending' 
        ? lastUserMsg.metadata.transferAmount 
        : null;

      // 使用增强版的 getHolidayContext
      const holidayInfo = getHolidayContext(systemTime);
      const holidayBehavior = holidayInfo.behaviorInstruction ? `\n【特殊日期行为指令】：${holidayInfo.behaviorInstruction}` : "";
      
      const transferContext = `
      【特殊指令：转账系统】
      1. **用户给你转账**：${pendingTransfer ? `用户刚给你转账了 ${pendingTransfer} 元。请根据关系决定【领取】或【退还】。` : '无'}
         - 领取指令：回复内容中包含 [CMD:ACCEPT_TRANSFER] (系统会自动扣除用户余额)。
         - 退还指令：回复内容中包含 [CMD:REJECT_TRANSFER]。 **如果拒绝，必须在回复中说明理由（如：'无功不受禄' 或 '你自己留着用吧'）。**
      2. **你给用户转账**：
         - 触发条件：${holidayInfo.status === "HOLIDAY" ? "今天是节日，概率较高" : "普通日子，概率极低"}。或者你觉得亏欠/想给惊喜。
         - 指令格式：[CMD:SEND_TRANSFER:金额:备注]
         - 金额参考：普通(5.20-52.0), 节日(131.4-520), 富豪(1314-5200)。
      `;

      const protagonists = contacts.map(c => `主角: ${c.name} (人设: ${c.persona})`).join('; ');

      const memoryContext = !isGroup 
        ? `\n【核心记忆档案】：\n${(activeChat as Contact).memoryList?.slice(0, 8).map(m => `- [${m.date}] ${m.content} (影响:${m.impact})`).join('\n') || "暂无特殊记忆"}\n请基于以上记忆保持行为逻辑一致性，不要产生矛盾。`
        : '';

      const chatSettings: ChatSettings = (activeChat as Contact).chatSettings || {
        allowVoice: true,
        allowImage: false,
        allowSticker: false,
        replyLength: 'short',
        splitFrequency: 'normal'
      };

      const allowedTypes = ['text'];
      if (chatSettings.allowVoice) allowedTypes.push('voice');
      if (chatSettings.allowImage) allowedTypes.push('image');
      if (chatSettings.allowSticker) allowedTypes.push('sticker');

      let splitRange = "3 到 7";
      if (chatSettings.splitFrequency === 'low') splitRange = "1 到 2";
      else if (chatSettings.splitFrequency === 'normal') splitRange = "2 到 4";

      let lenInstr = "";
      if (chatSettings.replyLength === 'short') lenInstr = "每条文本回复必须非常简短（20字以内）。";
      else if (chatSettings.replyLength === 'long') lenInstr = "文本回复可以较为详细，描述具体情境。";

      let timeContext = `【当前时间】：${systemTime.toLocaleString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}。`;
      if (holidayInfo.info) {
          timeContext += `\n${holidayInfo.info}`;
          // 强制注入假期行为指令
          timeContext += `\n${holidayBehavior}`;
      }

      if (currentMessages.length > 0) {
        const lastMsg = [...currentMessages].reverse().find(m => m.metadata?.timestamp);
        if (lastMsg) {
          const diffMs = systemTime.getTime() - (lastMsg.metadata?.timestamp || 0);
          const diffHours = diffMs / (1000 * 60 * 60);
          
          if (diffHours > 24) {
             const diffDays = Math.floor(diffHours / 24);
             timeContext += `\n【断联提醒】：距离上一条消息已经过去了 ${diffDays} 天。请根据人设做出反应。`;
          }
        }
      }

      const chatContextPrompt = !isGroup 
        ? `【绝对指令】当前为私聊模式。你只能扮演 ${activeChat.name}，严禁在回复中出现、提及或切换成其他角色，严禁角色精分。${memoryContext}` 
        : `群聊场景：${(activeChat as GroupChat).description || ''}。在这几条消息中随机切换群员身份（核心角色 [${protagonists}] 或路人）。`;

      const finalSystemInstruction = `你现在是一个模拟真实社交网络交流的 AI 导演。
        ${timeContext}
        ${productShareContext}
        ${transferContext}
        
        **核心规则（必须严格遵守）**：
        1. 仅允许使用以下消息类型：[${allowedTypes.join(', ')}]。严禁生成未授权的类型（如禁止语音时绝不发 voice）。
        2. 必须将一次回复拆分为 ${splitRange} 条独立消息。模拟真实打字习惯。
        3. ${lenInstr}
        4. 混杂允许的消息类型。
        5. **Strictly NO Markdown**: 输出必须是纯净的 JSON 字符串，不要包含 markdown 代码块标记。
        6. **No Audit Logs**: 严禁输出任何思考过程或审计日志。
        
        ${chatContextPrompt}
        私聊角色：${activeChat.name} (${(activeChat as Contact).persona || ''})。
        **特别提醒**：对于 image 类型消息，请务必在 content 字段提供详细、优美、有画面感的文字描述，不要直接发送无法加载的外部链接。
        返回格式必须是 JSON 数组，结构如下：Array<{ type: "text" | "voice" | "image" | "sticker", content: string, senderName: string, senderAvatar: string }>。`;

      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || 'gemini-3-flash-preview',
          messages: [
            { role: 'system', content: finalSystemInstruction },
            { role: 'user', content: `【当前对话上下文】\n${history}\n\n【指令】模拟 ${splitRange} 条来自不同成员的随机碎片化回复。请确保返回纯 JSON 数组。` }
          ],
          temperature: temperature ?? 0.8
        })
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      const data = await response.json();
      const rawOutput = data.choices?.[0]?.message?.content || "[]";
      
      let aiRes: any[] = [];
      try {
        const firstBracket = rawOutput.indexOf('[');
        const lastBracket = rawOutput.lastIndexOf(']');
        
        if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
            const jsonString = rawOutput.substring(firstBracket, lastBracket + 1);
            const cleanString = jsonString.replace(/[\x00-\x1F]+/g, " "); 
            aiRes = JSON.parse(cleanString);
        } else {
            if (rawOutput.trim()) aiRes = [{ type: 'text', content: rawOutput }];
        }
        
        if (!Array.isArray(aiRes)) {
          if (typeof aiRes === 'object' && (aiRes as any).messages) aiRes = (aiRes as any).messages;
          else if (typeof aiRes === 'object' && (aiRes as any).data) aiRes = (aiRes as any).data;
          else aiRes = []; 
        }
      } catch (parseErr) {
        const cleanRaw = rawOutput.replace(/```json/g, '').replace(/```/g, '').trim();
        aiRes = [{ type: 'text', content: cleanRaw }];
      }

      const formattedTime = systemTime.toLocaleTimeString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('/', '月').replace(' ', '日 ');

      const newMsgs: ChatMessage[] = [];
      
      for (const res of aiRes) {
        if (!res || typeof res !== 'object') continue;

        let content = String(res.content || '');
        let msgType = (res.type || 'text') as MessageType;
        
        content = content.replace(/\[PHASE_AUDIT[\s\S]*?\]/g, "").trim();

        let metadata: any = {
           ...(res.type === 'sticker' ? { description: '心情表情' } : (res.type === 'image' ? { description: '意境影像' } : undefined)),
           timestamp: systemTime.getTime()
        };

        if (content.includes('[CMD:ACCEPT_TRANSFER]')) {
           content = content.replace('[CMD:ACCEPT_TRANSFER]', '').trim();
           if (pendingTransfer) {
             addTransaction(-pendingTransfer, `转账给 ${activeChat.name}`, 'transfer');
             setMessages(prev => {
                const chat = prev[chatId] || [];
                const lastPendingIdx = [...chat].reverse().findIndex(m => m.type === 'transfer' && m.sender === 'me' && m.metadata?.transferStatus === 'pending');
                if (lastPendingIdx !== -1) {
                   const realIdx = chat.length - 1 - lastPendingIdx;
                   const updatedChat = [...chat];
                   updatedChat[realIdx] = { ...updatedChat[realIdx], metadata: { ...updatedChat[realIdx].metadata, transferStatus: 'accepted' } };
                   return { ...prev, [chatId]: updatedChat };
                }
                return prev;
             });
           }
        } else if (content.includes('[CMD:REJECT_TRANSFER]')) {
           content = content.replace('[CMD:REJECT_TRANSFER]', '').trim();
           setMessages(prev => {
              const chat = prev[chatId] || [];
              const lastPendingIdx = [...chat].reverse().findIndex(m => m.type === 'transfer' && m.sender === 'me' && m.metadata?.transferStatus === 'pending');
              if (lastPendingIdx !== -1) {
                 const realIdx = chat.length - 1 - lastPendingIdx;
                 const updatedChat = [...chat];
                 updatedChat[realIdx] = { ...updatedChat[realIdx], metadata: { ...updatedChat[realIdx].metadata, transferStatus: 'rejected' } };
                 return { ...prev, [chatId]: updatedChat };
              }
              return prev;
           });
        }

        const sendTransferMatch = content.match(/\[CMD:SEND_TRANSFER:(\d+(\.\d+)?):(.*?)]/);
        if (sendTransferMatch) {
           const tAmount = parseFloat(sendTransferMatch[1]);
           const tDesc = sendTransferMatch[3];
           content = content.replace(sendTransferMatch[0], '').trim();
           if (tAmount > 0) {
             newMsgs.push({
               id: `ai_trans_${Date.now()}_${Math.random()}`,
               sender: 'other',
               senderName: activeChat.name,
               senderAvatar: activeChat.avatar,
               type: 'transfer',
               content: `[转账] ¥${tAmount}`,
               time: formattedTime,
               metadata: { transferAmount: tAmount, transferStatus: 'pending', transferDesc: tDesc }
             });
           }
        }

        if (content.includes('[系统:支付成功')) {
           const match = content.match(/\[系统:支付成功:(.*?)\]/);
           const giftName = match ? match[1] : "神秘礼物";
           content = content.replace(/\[系统:支付成功:.*?\]/g, '').trim();
           
           const lastShareMsg = [...currentMessages].reverse().find(m => m.type === 'share_card');
           const pName = lastShareMsg?.metadata?.productName || giftName;
           const pDesc = lastShareMsg?.metadata?.productDesc || `${activeChat.name} 送给你的礼物。`;
           const pPrice = lastShareMsg?.metadata?.productPrice || 0;

           const newItem: UserItem = {
             id: `gift_${Date.now()}`,
             name: pName,
             description: pDesc,
             price: pPrice,
             image: '',
             date: systemTime.toLocaleString('zh-CN'),
             category: 'gift',
             source: `由 ${activeChat.name} 赠送`
           };
           addInventoryItem(newItem);
           
           newMsgs.push({
             id: `sys_pay_${Date.now()}`,
             sender: 'other',
             senderName: activeChat.name,
             senderAvatar: activeChat.avatar,
             type: 'share_card',
             content: 'Payment Confirmed',
             metadata: {
               productName: pName,
               productPrice: pPrice,
               productDesc: pDesc,
               status: 'purchased',
               timestamp: systemTime.getTime()
             },
             time: formattedTime
           });
        }

        if (!content && msgType === 'text') continue;

        let finalAvatar = res.senderAvatar;
        let finalName = res.senderName || activeChat.name;

        if (!isGroup) {
          finalName = activeChat.name;
          finalAvatar = activeChat.avatar;
        } else {
          const matchedContact = contacts.find(c => c.name === res.senderName);
          if (matchedContact) {
            finalAvatar = matchedContact.avatar;
            finalName = matchedContact.name;
          } else if (!finalAvatar || !finalAvatar.startsWith('http')) {
            finalAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(finalName)}`;
          }
        }

        if (content) {
          newMsgs.push({
            id: (Date.now() + Math.random()).toString(),
            sender: 'other',
            senderName: finalName,
            senderAvatar: finalAvatar,
            type: msgType,
            content: content,
            metadata: metadata,
            duration: msgType === 'voice' ? Math.max(2, Math.ceil((content.length || 0) / 2.5 + Math.random() * 2)) : undefined,
            time: formattedTime
          });
        }
      }
      
      setMessages(prev => ({ ...prev, [chatId]: [...(prev[chatId] || []), ...newMsgs] }));
    } catch (e) { 
        console.error("AI 调用失败:", e); 
        setMessages(prev => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), {
                id: `err_${Date.now()}`,
                sender: 'other',
                senderName: 'System',
                type: 'text',
                content: '[系统消息] 连接中断或 AI 暂时无法响应 (400/500 Error)。请检查 API 配置或网络。',
                time: systemTime.toLocaleTimeString(),
                metadata: { timestamp: Date.now() }
            }]
        }));
    } finally { 
        setTypingStatus(prev => {
            const next = { ...prev };
            delete next[chatId];
            return next;
        });
    }
  };

  const addContact = (contact: Contact) => {
    if (contacts.find(c => c.id === contact.id)) return;
    setContacts(prev => [...prev, { ...contact, isFriend: true }]);
  };

  const addGroup = (group: GroupChat) => {
    if (groups.find(g => g.id === group.id)) return;
    setGroups(prev => [group, ...prev]);
  };

  const removeContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const removeGroup = (id: string) => {
    setGroups(prev => prev.filter(g => g.id !== id));
  };

  const updateContact = (id: string, updates: Partial<Contact>) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const updateGroup = (id: string, updates: Partial<GroupChat>) => {
    setGroups(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  };

  const updateUser = (updates: Partial<User>) => {
    setCurrentUser(prev => ({ ...prev, ...updates }));
  };

  const addMoment = (moment: Moment) => {
    setMoments(prev => [moment, ...prev]);
  };

  return (
    <CharacterContext.Provider value={{ 
      currentUser, contacts, groups, moments, setMoments, globalStrangers, 
      editingTarget, setEditingTarget,
      addContact, addGroup, removeContact, removeGroup, updateContact, updateGroup, updateUser, addMoment,
      qqNavigation, setQQNavigation,
      appNavigation, setAppNavigation, clearAppNavigation,
      
      walletBalance, transactions, addTransaction,
      paymentPassword, setPaymentPassword,
      inventory, addInventoryItem, removeInventoryItem, updateInventoryItem,
      cart, addToCart, removeFromCart, clearCart,
      schedule, 
      selectedDate, setSelectedDate, 
      systemTime, 
      isTimePaused, 
      setManualSystemTime, 
      restoreRealTime,
      addScheduleEvent, updateScheduleEvent, deleteScheduleEvent, setSchedule,
      
      // QQ State
      messages, setMessages, typingStatus, sendQQMessage, generateQQAIResponse,

      // Summary
      triggerMemorySync, isMemorySyncing, systemNotification
    }}>
      {children}
    </CharacterContext.Provider>
  );
};

export const useCharacters = () => {
  const context = useContext(CharacterContext);
  if (!context) throw new Error('useCharacters must be used within a CharacterProvider');
  return context;
};
