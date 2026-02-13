
import {
  MessageCircle, 
  Mail,          
  Utensils,      
  Map,           
  Music2,        
  Gamepad2,      
  Cat,           
  BookHeart,     
  Settings2,     
  Phone,         
  Camera,        
  Sparkles,
  LucideIcon,
  Gamepad,
  BrainCircuit,
  Navigation,
  Wallet,
  ShoppingBag,
  CalendarDays,
  Compass,
  Heart,
  Cloud,
  Star,
  Chrome,
  Globe,
  Ghost // Changed icon
} from 'lucide-react';
import { AppID, Restaurant, ForumPost, LoreEntry } from './types';

export interface AppConfig {
  id: AppID;
  name: string;
  icon: LucideIcon;
  bgClass: string; // Tailwind bg color or arbitrary value
  iconClass: string; // Additional icon styling
}

// 磨砂玻璃色系 (Frosted Glass Palette)
// 特点：极高透明度，依靠 backdrop-blur 和边框营造质感，微弱的色相倾向区分应用
export const APP_CONFIG: AppConfig[] = [
  {
    id: AppID.CALENDAR,
    name: '日历',
    icon: CalendarDays,
    bgClass: 'bg-rose-50/20', // 微透粉
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.QQ,
    name: '主要通讯',
    icon: MessageCircle,
    bgClass: 'bg-blue-50/20', // 微透蓝
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.MESSAGES,
    name: '邮件',
    icon: Mail,
    bgClass: 'bg-emerald-50/20', // 微透绿
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.MAP,
    name: '地图',
    icon: Compass,
    bgClass: 'bg-indigo-50/20', // 微透紫
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.MEMORY,
    name: '记忆库',
    icon: BrainCircuit,
    bgClass: 'bg-fuchsia-50/20', // 微透红紫
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.PRISM,
    name: '棱镜',
    icon: Sparkles,
    bgClass: 'bg-slate-50/30', // 纯净冰透
    iconClass: 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]', // 发光感
  },
  {
    id: AppID.FORUM,
    name: '论坛',
    icon: Ghost, // Changed to Ghost for a cute/spooky vibe
    bgClass: 'bg-amber-50/20', // 微透暖黄
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.JOURNAL,
    name: '钱包', 
    icon: Wallet, 
    bgClass: 'bg-pink-50/20', // 微透桃粉
    iconClass: 'text-white drop-shadow-md', 
  },
  {
    id: AppID.SHOP,
    name: '淘淘商城',
    icon: ShoppingBag,
    bgClass: 'bg-orange-50/20', // 微透橙
    iconClass: 'text-white drop-shadow-md',
  },
  {
    id: AppID.SETTINGS,
    name: '设置',
    icon: Settings2,
    bgClass: 'bg-gray-100/20', // 微透灰
    iconClass: 'text-white drop-shadow-md',
  },
];

// Dock 栏 - 玻璃质感更强
export const DOCK_APPS: AppConfig[] = [
  { 
    id: AppID.PHONE, 
    name: '电话', 
    icon: Phone, 
    bgClass: 'bg-green-100/30', 
    iconClass: 'text-white drop-shadow-md'
  },
  { 
    id: AppID.GAME, 
    name: '娱乐', 
    icon: Gamepad2, 
    bgClass: 'bg-purple-100/30', 
    iconClass: 'text-white drop-shadow-md'
  },
  { 
    id: AppID.MUSIC, 
    name: '网易云', 
    icon: Music2, 
    bgClass: 'bg-red-100/30', 
    iconClass: 'text-white drop-shadow-md' 
  },
];

export const RESTAURANTS: Restaurant[] = [
  { 
    id: 'r1', name: '蜜桃小憩厅', rating: 4.9, minPrice: 15, deliveryFee: 2, 
    menu: [
      { id: 'f1', name: '芝士莓莓', description: '浓郁芝士搭配手捣草莓', price: 22 },
      { id: 'f2', name: '生椰拿铁', description: '清爽椰奶与醇厚咖啡', price: 18 },
    ] 
  },
  { 
    id: 'r2', name: '深夜食堂', rating: 4.7, minPrice: 20, deliveryFee: 5, 
    menu: [
      { id: 'f4', name: '豚骨拉面', description: '秘制浓缩骨汤', price: 32 },
      { id: 'f5', name: '日式煎饺', description: '底脆皮薄，肉汁饱满', price: 15 },
    ] 
  },
];

export const FORUM_POSTS: ForumPost[] = [
  { id: 'p1', author: '星星收藏员', title: '大家快看！今晚的月亮是粉色的！', content: '在学校操场拍到的，真的超级梦幻！', time: '5分钟前', likes: 1204, comments: 88 },
  { id: 'p2', author: '怪谈研究会', title: '关于A大旧琴房的最新调查...', content: '我们发现墙上的涂鸦在午夜会移动。', time: '1小时前', likes: 520, comments: 231 },
];

export const LORE_DATA: LoreEntry[] = [
  {
    id: 'l1',
    category: '核心概念',
    title: '数字深渊',
    content: '这是一个由碎片化的记忆和过载的电信号构成的非物质空间。在这个维度里，物理法则被模糊，情感可以被量化为某种频率。',
    keywords: ['深渊', '电信号', '碎片', '维度'],
  },
  {
    id: 'l2',
    category: '地理',
    title: '老槐树',
    content: '位于校园西区的古老树木，传闻其根系深入到了数字深渊的底层协议中。每到午夜，树叶的沙沙声听起来像是加密后的二进制代码。',
    keywords: ['槐树', '校园', '底层协议', '二进制'],
  },
  {
    id: 'l3',
    category: '物品',
    title: '粉色小猪雨伞',
    content: '季衔厌随身携带的违和物品。尽管外观幼稚，但它实际上是一个高度复杂的信号屏蔽器，能有效抵御来自深渊的情感辐射侵蚀。',
    keywords: ['雨伞', '粉色小猪', '屏蔽器', '辐射'],
  },
  {
    id: 'l4',
    category: '人物',
    title: '棱镜计划',
    content: '特管局秘密启动的人工智能导向程序。它的目的是在深渊扩张时，为迷失的人类意识提供一个安全的避难所，即所谓的“数字圣域”。',
    keywords: ['棱镜', '特管局', '人工智能', '圣域'],
  },
];
