
export enum AppID {
  QQ = 'qq',
  MAP = 'map',
  MUSIC = 'music',
  FORUM = 'forum',
  SETTINGS = 'settings',
  PHONE = 'phone',
  MESSAGES = 'messages',
  JOURNAL = 'journal', // Keeping ID for compatibility, visually Wallet
  LOREBOOK = 'lorebook',
  MEMORY = 'memory',
  PRISM = 'prism',
  GAME = 'game',
  SHOP = 'shop',
  CALENDAR = 'calendar' // 新增功能代码
}

export type MessageType = 'text' | 'image' | 'voice' | 'sticker' | 'location' | 'action' | 'item' | 'share_card' | 'transfer'; // Added transfer

export interface User {
  id: string;
  name: string;
  avatar: string;
  defaultAvatar?: string;
  sign: string;
  persona: string;
  bubbleStyle?: string;
  chatBg?: string; // 聊天背景
  cardBg?: string; // 新增：名片背景 (Profile Card)
  avatarFrame?: string; // 新增功能代码：头像框
  // 新增功能代码：背景自定义参数
  bgOpacity?: number;
  bgBlur?: number;
  bgMask?: boolean;
}

export interface Transaction {
  id: string;
  amount: number; // Positive for income, negative for expense
  description: string;
  date: string;
  category: 'transfer' | 'exploration' | 'bounty' | 'shopping' | 'system';
}

export interface UserItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  date: string;
  category: string;
  source?: string; // New field: Who gave this item?
}

export interface CartItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  count: number;
  category: string;
}

export interface MemoryEvent {
  id: string;
  role: string;      
  content: string;   
  date: string;      
  location: string;  
  emotion: string;   
  impact: string;    
}

// 新增功能代码：日程事件接口
export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  participants: string[]; // 涉及人物
  description: string;
  type: 'academic' | 'social' | 'personal' | 'work';
  isCompleted: boolean;
}

// 新增功能代码：聊天AI设置接口
export interface ChatSettings {
  allowVoice: boolean;
  allowImage: boolean;
  allowSticker: boolean;
  replyLength: 'short' | 'normal' | 'long'; // 回复字数偏好
  splitFrequency: 'low' | 'normal' | 'high'; // 消息分段频率
}

export interface Contact {
  id: string;
  name: string;
  avatar: string;
  defaultAvatar?: string;
  sign: string;
  persona: string;
  systemPrompt: string;
  replyStyle: string;
  isFriend: boolean;
  bubbleStyle?: string;
  chatBg?: string; // 聊天背景
  cardBg?: string; // 新增：名片背景
  avatarFrame?: string; // 新增功能代码：头像框
  memory?: string; 
  memoryList?: MemoryEvent[]; 
  chatSettings?: ChatSettings; // 新增功能代码：关联AI设置
  isPinned?: boolean; // 置顶功能
  favorability?: number; // 新增功能代码：好感度 (0-100)
  balance?: number; // 新增功能代码：角色钱包余额
  // 新增功能代码：背景自定义参数
  bgOpacity?: number;
  bgBlur?: number;
  bgMask?: boolean;
}

export interface GroupChat {
  id: string;
  name: string;
  avatar: string;
  description: string;
  members: string[];
  lastMsg: string;
  time: string;
  chatBg?: string; // 聊天背景
  cardBg?: string; // 新增：名片背景
  isPinned?: boolean; // 置顶功能
  avatarFrame?: string; // 新增功能代码：头像框 (Fix for TS error)
  chatSettings?: ChatSettings; // 新增：群聊也可设置回复偏好
  // 新增功能代码：背景自定义参数
  bgOpacity?: number;
  bgBlur?: number;
  bgMask?: boolean;
}

export interface Moment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  images?: string[];
  time: string;
  likes: number;
  comments: { user: string; text: string }[];
  isLiked?: boolean;
  metadata?: {
    location?: string;
  };
}

export interface EditingTarget {
  id: string;
  name: string;
  avatar: string;
  chatBg?: string;
  cardBg?: string; // 新增
  field: 'avatar' | 'chatBg' | 'cardBg'; // 新增 cardBg
  type: 'user' | 'contact' | 'group';
  defaultAvatar?: string;
  // 新增功能代码：传递当前背景参数
  bgOpacity?: number;
  bgBlur?: number;
  bgMask?: boolean;
}

export interface QQNavigation {
  view: 'list' | 'chat' | 'info' | 'profile' | 'moments' | 'contacts';
  activeChatId?: string;
}

// 新增功能代码
export interface AppNavigation {
  targetAppId: string;
  data?: any; // 新增：用于传递跨应用数据
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  }

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  minPrice: number;
  deliveryFee: number;
  menu: FoodItem[];
}

export interface ForumPost {
  id: string;
  author: string;
  title: string;
  content: string;
  time: string;
  likes: number;
  comments: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  senderName?: string;
  senderAvatar?: string;
  type: MessageType;
  content: string; 
  time: string;
  duration?: number;
  worldMode?: 'surface' | 'inner';
  metadata?: {
    moodverse?: string;
    dog?: string;
    core_memory?: string;
    effect?: string;
    description?: string;
    timestamp?: number;
    distance?: string;
    // For share_card
    productName?: string;
    productPrice?: number;
    productDesc?: string;
    status?: string;
    // For Transfer
    transferAmount?: number;
    transferStatus?: 'pending' | 'accepted' | 'rejected';
    transferDesc?: string;
  };
}

export interface PrismCharacter {
  id: string;
  name: string;
  innerName: string;
  avatar: string;
  innerAvatar: string;
  surfacePersona: string; 
  innerPersona: string;   
  relation: string;
}

export interface LoreEntry {
  id: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  desc: string;
  effect: string;
  icon: string;
  rarity: 'C' | 'B' | 'A' | 'S';
}

export interface PrismPreset {
  systemBase: string;
  writingStyle: string;
  bannedWords: string[];
}
