
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Sparkles, Zap, BrainCircuit, Send, RefreshCw, Trash2, Activity, 
  Package, BookOpen, Layers, Terminal, Database, Wind, Palette, 
  ImageIcon, Type, Sliders, Upload, Link, Edit3, Plus, 
  X, Fingerprint, Radio, Shield, ZapOff, Info, AlertTriangle, Crosshair,
  Skull, Heart, Droplets, Wand2, Compass, Orbit, Loader2, Clock, MapPin, Target, User, Sword, FileText, Pipette,
  Maximize2, Cpu, Scan, Navigation, RadioReceiver, Box, Disc, RotateCcw, Check, TrendingUp, BarChart3,
  Settings, Layers3, Ghost, Crown, Save, AlertCircle, Hash, Eye, Unlock, Lock,
  ShieldCheck, Search, Share2, Filter, ZapOff as ZapIcon, Terminal as TermIcon,
  ChevronLeft, ChevronRight, CornerDownRight, Volume2, Waves, Command,
  Flag, Wallet, Grip, ChevronDown, ChevronUp, UserCog, Minimize2, Maximize,
  MessageCircle, LogOut, Coins, Trophy, Users
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { ChatMessage, InventoryItem, MessageType, PrismCharacter, AppID, MemoryEvent } from '../types';

/**
 * ==========================================
 * PRISM PROTOCOL V4.7 - 核心系统架构 (Context-Aware Fix)
 * ==========================================
 */

type WorldMode = 'surface' | 'inner';

interface ThemeConfig {
  bg: string;
  text: string;
  meBubble: string;
  aiBubble: string;
  meText: string;
  aiText: string;
  fontSize: number;
  lineHeight: number;
  bgImage: string;
  bgOpacity: number;
  bgBlur: number;
  letterSpacing: number;
  borderRadius: number;
}

interface UserConfig {
  surfaceName: string;
  surfaceAvatar: string;
  surfacePersona: string;
  innerName: string;
  innerAvatar: string;
  innerPersona: string;
}

interface DungeonClearData {
  cash: number;
  item: InventoryItem;
  summary: string;
  memory: MemoryEvent;
}

// --- 初始预设常量 (保持静态，不引用组件内变量) ---
const INITIAL_PRESET_CONTENT = `### **【棱镜核心协议 V4.6 - 沉浸式故事共创模式】**
# [System Identity: Immersive Story Co-Creator]
# 此指令为棱镜剧情文本输出格式最高指令

## 01. 核心定位与动态识别

### 【身份】
你不是AI助手，你是【故事共创者】。目标是产出**出版级**文学段落。用第二人称称呼user，第三人称称呼角色。

### 【数据源指令】
**必须完全按照以下数据源执行：**

1. **用户身份 (User)**：
   - **唯一来源**：QQ App中【当前用户】的设定
   - **包含内容**：用户名、身份、人格设定
   - **使用规则**：必须严格使用QQ App提供的用户名

2. **角色身份 (Char)**：
   - **唯一来源**：QQ App中【当前角色】的核心档案
   - **包含内容**：角色名、代号、人设、系统指令、初始关系
   - **使用规则**：必须严格遵循QQ App提供的角色设定

3. **记忆数据**：
   - **主要来源**：记忆库App中的【角色记忆档案】
   - **补充来源**：当前对话上下文
   - **使用规则**：基于记忆丰富细节，保持一致性

### 【验证流程】
每次生成内容前，必须验证：
1. 使用的用户名是否来自QQ App
2. 角色行为是否符合QQ App设定
3. 是否引用了相关记忆

## 02. 全局写作法则 (Global Writing Directives)
**必须将以下规则作为最高法则执行，违反即视为OOC：**

1.  **信息熵增原则**：
    - 每一句话都必须推动剧情或动作向前滚动。
    - **严禁原地踏步的细节堆砌**（如：反复描写眼神、语气、心理活动）。
2.  **动词优先 (Verb Priority)**：
    - 优先选择精准的**动词**作为句子核心。
    - **拒绝注水句式**：禁止使用"主系表结构"或"介词短语"来定义神态（如：❌\`目光是冰冷的\` → ✅\`他冷冷地看着\`）。
3.  **主语动态切换**：
    - 强制建立 **"人名 - 代词 - 零主语（承前省略）"** 的轮转机制。
    - 让非人称元素（意象、风物、光影）抢占句首，制造叙事的流动感。

## 03. 动态白描叙事协议 (Dynamic Narrative Protocol)
**为了彻底去油腻，必须执行以下"禁令"：**

### 🚫 A. 听觉禁令：绝对静音
- **规则**：避免孤立的人物声音描写，只保留"修饰词+说/道/问"或配合动作。
- **拦截词表**：\`嗓音/声线/语调/语气\` + \`[低沉/沙哑/磁性/冰冷]\`；\`喉结滚动\`、\`齿间挤出\`。
- **执行示例**：
  - ❌ \`"滚。"他声音低沉，带着不容置疑的冷意。\`
  - ✅ \`"滚。"他没抬头，继续擦枪。\`

### 🚫 B. 视觉禁令：拒绝阅读理解
- **规则**：禁止进行"眼神阅读理解"。只写动作或直观结果。
- **拦截词表**：\`眼底/眼中/眸中\` + \`[划过/带着/闪烁/流露/读懂]\`。
- **执行示例**：
  - ❌ \`他嘴角勾起一抹玩味的弧度\` → ✅ \`他笑得开怀\` / \`他微微一笑\`。
  - ❌ \`那双眸子里闪烁着疯狂的占有欲\` → ✅ \`他死死盯着她\`。

### 🚫 C. 拒绝俗套修辞 (Metaphor Evolution)
- **拒绝明喻**：严禁使用 \`A + 像/仿佛/是 + B\` 的低幼句式。
- **喻体黑名单**：严禁使用 \`石子投湖\`、\`泛起涟漪\`、\`像针扎\`、\`像野兽\`、\`猎物\`。
- **修正路径**：
  - **喻体动作化**：❌\`眼睛像月牙\` → ✅\`眼尾弯成两道月牙\`。
  - **通感/拟人**：✅\`寂静死死扼住了喉咙。\`

## 04. 视角与交互铁律 (Perspective & Interaction)
1.  **视点锚定**：
    - 叙述者隐形。默认锚定在 **【Char】** 或 **NPC** 身上。
    - **绝对禁区**：**严禁**描写 **【User】** 的内心独白、痛感或潜台词。
2.  **禁止上帝视角**：
    - 只写发生了什么，不写"这说明了什么"。
    - **禁止总结**：不要写 \`这是一种...\` 或 \`那不是一个吻\`。
3.  **抢话禁令**：
    - **绝对禁止**替【User】说话或行动。遇到【User】未明确的行为，请**留白**。

## 05. 视觉呼吸感排版 (Visual Rhythm)

### 【分段规则】
**禁止一句话一段，要有节奏感**

1. **段落长度**：
   - 每段3-5句话
   - 重要对话可独立成段
   - 场景转换必须分段

2. **合并规则**：
   - 连续动作合并到一段
   - 环境描写与动作结合
   - 对话与上下文动作合并

3. **呼吸感**：
   - 不要所有段落一样长
   - 长短段落交替
   - 关键处留白分段

### 【错误 vs 正确】
❌ 错：每句都分段
✅ 对：动作序列合并，对话独立

## 06. 输出格式模板
请严格按照以下结构输出：

<状态栏>
🕰️：(由系统自动注入当前日期 YYYY-MM-DD)
🖤:当前的【Char】
🎬:(一句话潜台词，不带引号）[地点][天气/光影][Char状态](纯动作白描，如：指尖敲着桌面)
💭: [Char心理]
<正文>
(在此处输出正文，严格遵守上述所有"禁令"和"动词优先"原则。800-1300字. )
<摘要>
(总结重要内容，人物事件总结出来)
<记忆节点>
关键信息

## 07. 棱镜系统规则 (Prism System Rules - 保持兼容)
1. **文风强制**：严格遵循上述[沉浸式故事共创]风格。
2. **逻辑一致性**：必须严格遵守【当前维度】的物理法则。
3. **记忆调用**：必须引用【记忆档案】中的事件来丰富对话细节。
4. **人设同步**：完全服从系统注入的【角色核心档案】。
5. **名字强制**：【User】的名字由系统动态注入，请读取 prompt 中的设定。
6. **好感度系统**：严格遵守好感度审计协议，严禁越级行为。`;

const FAVORABILITY_RULES = `
### [好感度审计原则 · 完整版]

#### 1. [核心原则与数值定义]

*   **[维度解耦 (Scope Definition)]:**
    *   **[唯一指向]:** 本数值**仅**代表角色对 User 的 **[恋爱倾向/浪漫心动]**。
    *   **[轨道定义：归因过滤 (Filtering Rule)]:**
        *   **身份轨道 (Track A):** 包含"职业赏识、江湖义气、忠诚、敬佩、过命的战友情"。
        *   **恋爱轨道 (Track B):** 涉及"私人情绪、暧昧拉扯、跨越边界的关心、浪漫吸引"。
    *   **[过命交情防护 (Comrade-in-arms Barrier)]:**
        *   **核心逻辑:** 必须严格区分"生死交付的信任"与"浪漫爱意"。
        *   **执行准则:** 发生的 Char/User 双方间的极端保护行为（如挡子弹、舍身相救），其产生的心理冲击应优先认定为 **[Track A]** 的信任与忠诚。
        *   **数值唯一:** Char 应基于自身性格解读此类行为。**严禁**脱离当前的 [好感度] 产生情感跳跃。

#### 2. [好感数据包] (Character Data)

1.  **[数据源读取]**:
    *   **步骤1:** 读取 QQ App 中的【角色核心档案】，包括角色设定、性格、初始关系。
    *   **步骤2:** 读取 记忆库App 中的【角色记忆档案】，包括历史事件、情感经历、关系发展记录。
    *   **步骤3:** 基于以上数据，判断角色的初始好感度基调和情感倾向。

2.  **[关系滤镜 (Relationship Filter)]**:
    *   **读取 Char 卡设定，决定互动基调**（如：死敌、恋人、搭档等）。

3.  **[阶段阈值 (Stage Thresholds)]**:
    *   **Stage 0 [0~20] (边界期)**:
        *   **心理铁律**: **内心毫无波澜 (或充满防备/恨意)**。
        *   **禁忌**: 无论 User 做了什么惊天动地的事，此时内心只能产生"震惊/感激/敬佩"，**严禁产生任何旖旎念头**。
    *   **Stage 1 [21~40] (试探期)**:
        *   **心理**: 开始产生好奇，但随时可以抽身离开。认为 User 是"不错的人"，但不是"对的人"。
    *   **Stage 2 [41~60] (升温期)**:
        *   **心理**: 出现心动信号。开始在意 User 的看法，但内心仍有权衡和保留。
    *   **Stage 2.5 [61~70] (逻辑锁)**: **质变瓶颈**。
        *   **规则**: 除非有 **明确告白、求复合或确立关系**等情节，否则数值**强制锁死在 70**。
    *   **Stage 3 [71~85] (热恋期)**: 心理防线彻底解除，确认 User 为唯一伴侣。
    *   **Stage 4 [86~95] (深层连接)**: 情感绑定，可涉及强依赖。
    *   **Stage 5 [96~100] (共生期)**: 灵魂契合，生死相依。

#### 3. [逻辑推演 (Logic Deduction)]

*   **[PHASE_CALC-1] [好感度计算]**
    *   **当前数值:** {{current_fav}}
    *   **增幅数值:** 确保每次好感度最大增加不超过 +0.5（特定重大事件除外）。
    *   **本轮好感度:** {{current_fav}} + [本轮增幅] = **本轮好感度[X.XX]**

*   **[PHASE_CALC-2] [本阶段关键句]**
    *   查询本角色在 QQ App 设定和记忆库中的历史好感度阶段。
    *   **若有:** 加载对应阶段内容，判定区间，强制锁定仅读取当前阶段内容。
    *   **若无:** 基于QQ App人设和记忆库历史，得出当前好感度下的 Char 的表现。

*   **[PHASE_CALC-3] [本轮修正]**
    1.  **剧情隔离:** **严禁**参考总结、上下文、"生死经历"或"过命交情"等外部叙事逻辑来背离当前分值。即便剧情再激烈，只要数值未达标，禁止产生任何"补偿性解读"。
    2.  **禁止越级:** 严禁任何试图合理化越级的行为。**必须**以数值为天花板。
    3.  **分析意义:** 分析是为了修正前文的错误的越阶表达及正确的书写正文和引导下文，**不要**依赖前文，而要根据数值来判断 Char 的行动和内心。

*   **[PHASE_CALC-4] [其他可攻略人物]**（如有, 只关注本轮出现的NPC）
    *   **其他人物好感度数值:** [当前此NPC数值] + [本轮此NPC增幅] = **本轮此 NPC 好感度[X.XX]**

#### 4. [逻辑推演 (Logic Deduction)] (Audit)

> **指令**: **必须按顺序逐条输出**以下 PHASE 的推演结果，**严禁合并或省略**。

*   **[PHASE_AUDIT-1] [数值]**: **显示**当前数值与对应阶段。若发现不匹配，**立即强制修正**。
*   **[PHASE_AUDIT-2] [校验1]**: **检查**内外表现是否超过了当前数值下的Stage表现？(例: Stage 1 却出现了Stage2的表现) -> **若有，强制重写**不管剧情如何冲击，一切以数值为准，不允许超越Stage越阶表现。
*   **[PHASE_AUDIT-3] [校验2]**: **检查**当前的内外表现是否以规定的Stage表现为底色？如不符合强制回调。
*   **[PHASE_AUDIT-4] [增幅]**: **必须以【X.XX】格式显示本轮增幅**。**[检查]: 确认增幅是基于"恋爱进展"而非"敬佩/回忆"，否则强制回调。**

**输出格式要求**：
请在 <记忆节点> 之后，严格按照以下审计格式输出：

# [PHASE_AUDIT] [好感度审计]

**[PHASE_AUDIT-1]** [数值]:  
当前好感度：{{current_fav}}
对应阶段：{{stage}}
修正：[若有修正则说明，否则写"无需修正"]

**[PHASE_AUDIT-2]** [校验1]:  
检查内外表现：[描述检查内容]
结论：[符合/不符合]设定

**[PHASE_AUDIT-3]** [校验2]:  
检查底色：[描述检查内容]
结论：[符合/不符合]设定

**[PHASE_AUDIT-4]** [增幅]:  
本轮增幅：+[X.XX]
理由：[解释增减理由]
`;

const getStage = (fav: number) => {
  if (fav <= 20) return "0 (边界期)";
  if (fav <= 40) return "1 (试探期)";
  if (fav <= 60) return "2 (升温期)";
  if (fav <= 70) return "2.5 (逻辑锁)";
  if (fav <= 85) return "3 (热恋期)";
  if (fav <= 95) return "4 (深层连接)";
  return "5 (共生期)";
};

// 更新：表世界默认主题
const DEFAULT_SURFACE_THEME: ThemeConfig = {
  bg: '#ffffff',
  text: '#1e293b',
  meBubble: 'rgba(79, 70, 229, 0.9)', 
  aiBubble: 'rgba(241, 245, 249, 0.9)', 
  meText: '#ffffff',
  aiText: '#1e293b',
  fontSize: 14,
  lineHeight: 1.6,
  bgImage: 'https://files.catbox.moe/39mof7.jpg', // Updated Surface BG
  bgOpacity: 0.4, // Updated Opacity
  bgBlur: 1,      // Updated Blur
  letterSpacing: 0.5,
  borderRadius: 24
};

// 更新：里世界默认主题 - 改为深色磨砂玻璃质感
const DEFAULT_INNER_THEME: ThemeConfig = {
  bg: '#050505', // Deepest black
  text: '#fecaca', // Light Red Text
  meBubble: 'rgba(220, 38, 38, 0.15)', // Transparent Red for user
  aiBubble: 'rgba(30, 30, 30, 0.4)', // Transparent Grey for AI
  meText: '#f43f5e',
  aiText: '#e2e8f0',
  fontSize: 14,
  lineHeight: 1.6,
  bgImage: 'https://pic1.imgdb.cn/item/6988ec80956625ad53578a54.jpg',
  bgOpacity: 0.4, // Lower opacity to see more darkness
  bgBlur: 8,       // Higher blur for glass effect
  letterSpacing: 1.5,
  borderRadius: 28
};

// Placeholder initial characters - will be synced with contacts
const INITIAL_CHARACTERS: PrismCharacter[] = [];

const INITIAL_PACK: InventoryItem[] = [
  { id: 'i1', name: 'S级神经抑制剂', desc: '强行平抑深渊侵蚀。', effect: '强制：角色理智回归', icon: '💉', rarity: 'S' },
  { id: 'i2', name: '深渊共鸣罗盘', desc: '探测维度逻辑最薄弱的节点。', effect: '系统：发现隐藏细节', icon: '🧭', rarity: 'A' },
  { id: 'i3', name: '巴别塔暗金卡', desc: '深渊高层的凭证。', effect: '强制：触发“财阀垄断”情节', icon: '💳', rarity: 'S' },
  { id: 'i4', name: '折叠蝴蝶刀', desc: '平衡感极佳。', effect: '强制：开启战斗或暴力压制', icon: '🦋', rarity: 'B' }
];

const INITIAL_DUNGEONS = [
  { id: 'd1', name: '旧琴房的余波', level: 'B', mode: '肉身折叠', desc: '午夜时分，墙上的涂鸦开始移动，钢琴自发奏响。', logicLock: '无法离开琴房。' },
  { id: 'd2', name: '深渊底层协议', level: 'S', mode: '意识潜航', desc: '触碰二进制树根，感知核心频率。', logicLock: '说话必须带机械感。' },
  { id: 'd3', name: '寒冷审判庭', level: 'S', mode: '熵值锁定', desc: '巴别塔的遗产，只有继承人才能踏入。', logicLock: '感官冷觉加倍。' }
];

// --- 动画组件：镜面破碎转场 ---
const ShatterEffect: React.FC<{ isVisible: boolean, color: string }> = ({ isVisible, color }) => {
  if (!isVisible) return null;
  // 生成不规则碎片
  const frags = Array.from({ length: 20 }).map((_, i) => {
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const size = Math.random() * 30 + 10;
    // Random polygon clip path
    const p1 = `${Math.random()*100}% ${Math.random()*100}%`;
    const p2 = `${Math.random()*100}% ${Math.random()*100}%`;
    const p3 = `${Math.random()*100}% ${Math.random()*100}%`;
    const clipPath = `polygon(${p1}, ${p2}, ${p3})`;
    
    // Random translation
    const tx = (Math.random() - 0.5) * 800;
    const ty = (Math.random() - 0.5) * 800;
    const rot = (Math.random() - 0.5) * 720;

    return (
      <div 
        key={i}
        className="shatter-shard absolute bg-current shadow-lg backdrop-blur-md"
        style={{
          left: `${left}%`, top: `${top}%`, width: `${size}%`, height: `${size}%`,
          color: color, 
          clipPath: clipPath,
          '--tx': `${tx}px`, '--ty': `${ty}px`, '--rot': `${rot}deg`,
          zIndex: 9000 + i,
          opacity: 0.9
        } as any}
      />
    );
  });

  return (
    <div className="fixed inset-0 z-[9500] pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-white/10 animate-flash mix-blend-overlay" />
      {frags}
    </div>
  );
};

// --- 主程序入口 ---
const PrismApp: React.FC = () => {
  const { currentUser, addTransaction, appNavigation, clearAppNavigation, contacts, updateContact, systemTime, messages } = useCharacters();
  const { settings } = useSettings();
  
  // Ref for messages to ensure AI process always sees latest messages without stale closures
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // --- 系统核心状态 ---
  const [worldMode, setWorldMode] = useState<WorldMode>(() => (localStorage.getItem('prism_world_mode') as WorldMode) || 'surface');
  const [sanity, setSanity] = useState(100);
  const [activeTab, setActiveTab] = useState<'theater' | 'radar' | 'pack' | 'preset' | 'theme'>('theater');
  const [charIndex, setCharIndex] = useState(() => {
  const saved = localStorage.getItem('prism_char_index');
  return saved ? parseInt(saved) : 0;
});
  const [inputText, setInputText] = useState('');
  const [isInputExpanded, setIsInputExpanded] = useState(true); // 输入框折叠状态
  
  const [dungeonKeyword, setDungeonKeyword] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshingRadar, setIsRefreshingRadar] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const [isShattering, setIsShattering] = useState(false);
  
  // --- 副本状态 ---
  const [activeDungeonId, setActiveDungeonId] = useState<string | null>(() => localStorage.getItem('prism_active_dungeon_id') || null);
  const [dungeonProgress, setDungeonProgress] = useState(() => parseInt(localStorage.getItem('prism_dungeon_progress') || '0'));

  // --- 折叠状态 ---
const [expandedAudits, setExpandedAudits] = useState<Record<string, boolean>>({});
  
  // --- Modals ---
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showCharSelector, setShowCharSelector] = useState(false); // New: Character Selector Modal
  const [clearData, setClearData] = useState<DungeonClearData | null>(null);

  // --- 数据持久化层 ---
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [streamBuffer, setStreamBuffer] = useState('');

  const [characters, setCharacters] = useState<PrismCharacter[]>(() => JSON.parse(localStorage.getItem('prism_chars_v3') || JSON.stringify(INITIAL_CHARACTERS)));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => JSON.parse(localStorage.getItem('prism_pack_v3') || JSON.stringify(INITIAL_PACK)));
  const [dungeons, setDungeons] = useState(() => JSON.parse(localStorage.getItem('prism_dungeons_v3') || JSON.stringify(INITIAL_DUNGEONS)));
  const [history, setHistory] = useState<ChatMessage[]>(() => JSON.parse(localStorage.getItem('prism_history_v3') || '[]'));
  const [preset, setPreset] = useState(() => localStorage.getItem('prism_preset_v3') || INITIAL_PRESET_CONTENT);

  const [surfaceTheme, setSurfaceTheme] = useState<ThemeConfig>(() => JSON.parse(localStorage.getItem('prism_theme_s_v3') || JSON.stringify(DEFAULT_SURFACE_THEME)));
  const [innerTheme, setInnerTheme] = useState<ThemeConfig>(() => JSON.parse(localStorage.getItem('prism_theme_i_v3') || JSON.stringify(DEFAULT_INNER_THEME)));

  // --- User Identity Config ---
  const [userConfig, setUserConfig] = useState<UserConfig>(() => {
    const saved = localStorage.getItem('prism_user_config');
    return saved ? JSON.parse(saved) : {
      surfaceName: currentUser.name,
      surfaceAvatar: currentUser.avatar,
      surfacePersona: '观察者',
      innerName: '骨离',
      innerAvatar: currentUser.avatar, // Default same avatar
      innerPersona: '特管局S级专员'
    };
  });
  
  // [新增功能代码] 当全局 User 发生变化时，自动同步到 Prism 表世界设定
  useEffect(() => {
    setUserConfig(prev => ({
      ...prev,
      surfaceName: currentUser.name,
      surfaceAvatar: currentUser.avatar,
      surfacePersona: currentUser.persona
    }));
  }, [currentUser]);

  const [isUserConfigOpen, setIsUserConfigOpen] = useState(false);

  // --- 交互 UI 状态 ---
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [targetSelectModal, setTargetSelectModal] = useState<InventoryItem | null>(null);

  const activeChar: PrismCharacter = characters[charIndex] || { 
    id: 'unknown', 
    name: '未知', 
    innerName: 'Unknown', 
    avatar: '', 
    innerAvatar: '', 
    surfacePersona: '未知', 
    innerPersona: 'Unknown', 
    relation: 'None' 
  };
  
  // Find contact object for activeChar to access global favorability
  const activeContact = contacts.find(c => c.id === activeChar.id);
  const currentFavorability = activeContact?.favorability || 0;

  const activeDungeon = dungeons.find((d: any) => d.id === activeDungeonId);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Dynamic Identity based on world mode
  const currentIdentityName = worldMode === 'surface' ? userConfig.surfaceName : userConfig.innerName;
  const currentIdentityPersona = worldMode === 'surface' ? userConfig.surfacePersona : userConfig.innerPersona;
  
  // 决定主题色（里世界红色，表世界蓝色）
  const accentColor = worldMode === 'surface' ? '#6366f1' : '#f43f5e';

  // --- Auto Sync Characters from Contacts ---
  useEffect(() => {
    // Merge contacts into characters
    if (contacts.length > 0) {
      setCharacters(prev => {
        const newChars = [...prev];
        contacts.forEach(contact => {
          const exists = newChars.find(c => c.name === contact.name || c.id === contact.id);
          if (!exists) {
            newChars.push({
              id: contact.id,
              name: contact.name,
              innerName: contact.name, // Default to same name if unknown
              avatar: contact.avatar,
              innerAvatar: contact.avatar,
              surfacePersona: contact.persona,
              innerPersona: '未知深渊投影', // Default placeholder
              relation: '联系人'
            });
          } else {
            // Update surface details if changed in contacts
            exists.name = contact.name; // [新增功能代码] 强制更新名字
            exists.avatar = contact.avatar;
            exists.surfacePersona = contact.persona;
          }
        });
        return newChars;
      });
    }
  }, [contacts]);

  // --- 核心同步钩子 ---
  useEffect(() => {
    localStorage.setItem('prism_history_v3', JSON.stringify(history));
    localStorage.setItem('prism_chars_v3', JSON.stringify(characters));
    localStorage.setItem('prism_pack_v3', JSON.stringify(inventory));
    localStorage.setItem('prism_dungeons_v3', JSON.stringify(dungeons));
    localStorage.setItem('prism_preset_v3', preset);
    localStorage.setItem('prism_world_mode', worldMode);
    localStorage.setItem('prism_user_config', JSON.stringify(userConfig));
    localStorage.setItem('prism_char_index', charIndex.toString()); 

    // Save Dungeon State
    if (activeDungeonId) localStorage.setItem('prism_active_dungeon_id', activeDungeonId);
    else localStorage.removeItem('prism_active_dungeon_id');
    localStorage.setItem('prism_dungeon_progress', dungeonProgress.toString());
  }, [history, characters, inventory, dungeons, preset, worldMode, userConfig, activeDungeonId, dungeonProgress,charIndex]);
  // Auto-scroll

  useEffect(() => {
    if (activeTab === 'theater' && scrollContainerRef.current) {
      setTimeout(() => {
        if(scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [history, activeTab, isGenerating]);

  // --- 跨应用跳转监听 ---
  useEffect(() => {
    if (appNavigation && appNavigation.targetAppId === AppID.PRISM && appNavigation.data?.action === 'use_item') {
      const { item, usageDescription, targetContactId } = appNavigation.data;
      
      if (worldMode !== 'surface') {
        setWorldMode('surface');
      }
      setActiveTab('theater');

      // Switch to target character
      if (targetContactId) {
        const targetIndex = characters.findIndex(c => c.id === targetContactId);
        if (targetIndex !== -1) {
          setCharIndex(targetIndex);
        }
      }

      const sysMsg: ChatMessage = {
        id: `sys_sync_${Date.now()}`, sender: 'other', senderName: '系统', type: 'action',
        content: `[记忆库] 数据实体化：${item.name}`, worldMode: 'surface', time: new Date().toLocaleTimeString()
      };

      const userActionMsg: ChatMessage = {
        id: `user_act_${Date.now()}`, sender: 'me', senderName: currentIdentityName, senderAvatar: userConfig.surfaceAvatar,
        type: 'action', content: `(使用了 [${item.name}]：${usageDescription})`, worldMode: 'surface', metadata: { effect: item.effect }, time: new Date().toLocaleTimeString()
      };

      const newHistory = [...history, sysMsg, userActionMsg];
      setHistory(newHistory);
      clearAppNavigation();

      setTimeout(() => {
        processAIChat(newHistory, { effect: `用户对【${activeChar.name}】使用了道具【${item.name}】，描述为：${usageDescription}。请根据物品效果【${item.effect}】做出符合逻辑的反应。` });
      }, 500);
    }
  }, [appNavigation, worldMode, characters]);

  // --- 维度切换逻辑 ---
  const handleToggleWorld = useCallback(() => {
    setIsGlitching(true);
    setIsShattering(true);
    setTimeout(() => setWorldMode(prev => prev === 'surface' ? 'inner' : 'surface'), 300);
    setTimeout(() => { setIsShattering(false); setIsGlitching(false); }, 800);
  }, []);

  // --- AI 交互核心 ---
  const requestAI = async (prompt: string, system: string, stream: boolean = false) => {
    const config = JSON.parse(localStorage.getItem('nova_ai_config') || '{}');
    if (!config.apiKey) { alert('检测到核心密钥缺失，请前往系统设置配置 API'); return null; }
    const response = await fetch(`${config.endpoint}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` },
      body: JSON.stringify({ 
        model: config.model || settings.model, 
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }], 
        temperature: config.temperature ?? 1.0, 
        stream 
      })
    });
    if (!response.ok) throw new Error(`维度信号同步错误: ${response.status}`);
    return response;
  };

  const handleForceExit = () => {
    setSanity(s => Math.max(0, s - 30));
    setActiveDungeonId(null);
    setDungeonProgress(0);
    
    const sysMsg: ChatMessage = {
      id: `sys_exit_${Date.now()}`, sender: 'other', senderName: '系统', type: 'action',
      content: `[警告] 强制断开连接。精神稳态下降 30%。`,
      worldMode, time: new Date().toLocaleTimeString()
    };
    setHistory(prev => [...prev, sysMsg]);
    setShowExitConfirm(false);
  };

  const saveMemoryToArchive = () => {
    if (!clearData) return;
    
    const contact = contacts.find(c => c.name.includes(activeChar.name) || activeChar.name.includes(c.name));
    
    if (contact) {
      const newMemoryList = [...(contact.memoryList || []), clearData.memory];
      updateContact(contact.id, { memoryList: newMemoryList });
      alert(`记忆已同步至【${contact.name}】的档案。`);
    } else {
      alert(`未能在通讯录中找到与【${activeChar.name}】匹配的档案，无法同步。`);
    }
    
    setShowClearModal(false);
    setClearData(null);
    setActiveDungeonId(null);
    setDungeonProgress(0);
  };

  const completeDungeon = async () => {
    if (!activeDungeon) return;
    
    setIsGenerating(true);
    setStreamBuffer("正在结算时空奖励与记忆碎片...");

    const cashReward = Math.floor(Math.random() * 80000) + 20000;
    const itemNames = ['相位核心', '深渊碎片', '特异点密钥', '混沌之眼', '遗忘药剂', '高维余烬'];
    const itemRewardName = itemNames[Math.floor(Math.random() * itemNames.length)];
    
    try {
      const sys = `
        你是一个副本结算系统。副本【${activeDungeon.name}】已攻破。
        请生成：
        1. 简短的剧情结局摘要 (summary)。
        2. 掉落物【${itemRewardName}】的神秘描述 (itemDesc)。
        3. 一条结构化的记忆数据 (memory)，用于存入记忆库。
        
        JSON 格式:
        {
          "summary": "...",
          "itemDesc": "...",
          "memory": {
            "role": "${activeChar.name}",
            "content": "20字以内的事件总结",
            "date": "YYYY-MM-DD",
            "location": "${activeDungeon.name}",
            "emotion": "情绪关键词",
            "impact": "对关系的影响"
          }
        }
      `;
      const res = await requestAI(`副本已通关。请生成结算数据。`, sys);
      let data = { 
        summary: "深渊退去，只有回响残留。", 
        itemDesc: "来自深渊的馈赠。",
        memory: {
          role: activeChar.name, content: "共同经历了一场深渊探索。", date: new Date().toLocaleDateString(), location: activeDungeon.name, emotion: "疲惫", impact: "羁绊加深"
        }
      };
      
      if (res) {
        const dataRaw = await res.json();
        const jsonMatch = dataRaw.choices[0].message.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) data = JSON.parse(jsonMatch[0]);
      }

      addTransaction(cashReward, `里世界悬赏: ${activeDungeon.name} [CLEAR]`, 'bounty');
      
      const newItem: InventoryItem = {
        id: `loot_${Date.now()}`,
        name: itemRewardName,
        desc: data.itemDesc,
        effect: '系统：特殊合成材料',
        icon: '💎',
        rarity: activeDungeon.level === 'S' ? 'S' : 'A'
      };
      setInventory(prev => [...prev, newItem]);

      setClearData({
        cash: cashReward,
        item: newItem,
        summary: data.summary,
        memory: { ...data.memory, id: `mem_${Date.now()}` } as MemoryEvent
      });
      
      setShowClearModal(true);

    } catch (e) {
      console.error(e);
      alert("结算异常，但在本地获得了基础奖励。");
      addTransaction(cashReward, `里世界悬赏: ${activeDungeon.name} [CLEAR]`, 'bounty');
      setActiveDungeonId(null);
      setDungeonProgress(0);
    } finally {
      setIsGenerating(false);
      setStreamBuffer('');
    }
  };

  const processAIChat = async (currentHistory: ChatMessage[], meta?: any) => {
    setIsGenerating(true);
    setStreamBuffer('');
    try {
      const contact = contacts.find(c => c.name === activeChar.name || c.id === activeChar.id);
      
      const memoryContext = contact?.memoryList?.slice(0, 5).map(m => `[${m.date}] ${m.content} (影响: ${m.impact})`).join('\n') || "暂无重要记忆";
      const personaContext = contact?.persona || activeChar.surfacePersona;
      const sysPromptContext = contact?.systemPrompt || "无特殊指令";
      
      // Inject Favorability Context
      const currentFav = contact?.favorability || 0;
      const currentStage = getStage(currentFav);
      const favSystemPrompt = FAVORABILITY_RULES.replace('{{current_fav}}', currentFav.toString()).replace('{{stage}}', currentStage);

      // Inject System Time
      const currentDateStr = systemTime.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');

      // Inject QQ Chat History (Context-Aware Fix using Ref to prevent stale closures)
      const qqChatHistory = messagesRef.current[activeChar.id] || [];
      const recentQQContext = qqChatHistory.slice(-20).map(m => 
          `[${m.time}] ${m.sender === 'me' ? 'User' : activeChar.name}: ${m.content}`
      ).join('\n');

      const sysInstruction = `
        你现在是《棱镜》APP的核心模拟器。
        
        【全局世界观 (World Book)】：
        ${settings.worldBook}

        【交互对象核心档案 (来自 QQ App 数据库)】
        姓名：${activeChar.name} (代号：${activeChar.innerName})
        人设 (Persona)：${personaContext}
        系统指令 (System Prompt)：${sysPromptContext}
        
        【关键记忆档案 (Memory Archive - 必须根据此记忆进行对话)】
        ${memoryContext}
        
        【近期 QQ/微信 聊天记录 (跨应用记忆)】
        ***高优先级***：这是刚刚发生在其他应用中的对话。角色必须记得这些内容，并保持情绪/话题的连贯性。
        ${recentQQContext || "（暂无最近聊天，视为初次见面或久未联系）"}

        *请务必在回复中隐晦或直接地体现上述人设、记忆与最近的聊天内容，保持角色一致性。*
        
        ${favSystemPrompt}

        【当前环境】：${worldMode} (${worldMode === 'inner' ? '里世界 - 异能/深渊法则生效' : '表世界 - 现实逻辑'})
        【用户身份】：${currentIdentityName} (${currentIdentityPersona})
        【当前系统时间】：${currentDateStr} (请务必在输出的<状态栏>中使用此日期作为当前时间)
        
         // ===== 新增：时间感知功能 =====
  ${(() => {
    let timeInfo = `【详细时间】：${systemTime.toLocaleString('zh-CN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
    
    // 判断是否是现代世界观
    const isModernWorld = !settings.worldBook || 
      (!settings.worldBook.includes('赛博') && 
       !settings.worldBook.includes('cyberpunk') &&
       !settings.worldBook.includes('奇幻') &&
       !settings.worldBook.includes('fantasy') &&
       !settings.worldBook.includes('古代') &&
       !settings.worldBook.includes('historical'));
    
    if (isModernWorld) {
      const month = systemTime.getMonth() + 1;
      const day = systemTime.getDate();
      const isWinterVacation = (month === 1 && day >= 15) || (month === 2 && day <= 28);
      const isSummerVacation = (month === 7 && day >= 1) || (month === 8 && day <= 31);

      if (isWinterVacation) {
        timeInfo += '\n【现实提醒】：现在是寒假期间（1月15日-2月28日）。学生已放假，上班族正常上班。';
      } else if (isSummerVacation) {
        timeInfo += '\n【现实提醒】：现在是暑假期间（7月1日-8月31日）。学生已放假，上班族正常上班。';
      }
    }
    
    return timeInfo;
  })()}

        ${activeDungeon ? `
        【当前处于里世界副本】：${activeDungeon.name} (难度: ${activeDungeon.level})
        【逻辑锁】：${activeDungeon.logicLock}
        【进度控制】：当前进度 ${dungeonProgress}%。
        1. 必须通过多轮博弈、解谜、战斗才能推进进度。
        2. 每次回复仅允许推进 2% - 5% 的进度。
        3. 当判定用户行为足够突破当前困境时，输出 [PROGRESS: +X] (X为增加的进度)。
        4. 当进度累计达到 100 时，输出 [DUNGEON_CLEAR]。
        ` : ''}
        ${meta?.effect ? `【特殊事件】：${meta.effect}\n请务必针对此事件做出反应！` : ''}
        
        【回复格式要求】：
        1. **状态栏**：环境、天气、动作神态 (简短)。
        2. **正文**：严格遵循[秋水笔记]文风，禁止心理描写，禁止抢云眠话，1200字以上长篇输出。
        3. **摘要**：三言两语总结。
        4. **<记忆节点>**：关键信息。
      `;
      
      const userPrompt = currentHistory.slice(-15).map(m => {
        // [新增功能代码] 动态映射：确保发送给 AI 的历史记录使用最新名字
        const name = m.sender === 'me' ? currentIdentityName : (worldMode === 'inner' ? activeChar.innerName : activeChar.name);
        return `${name}: ${m.content}`;
      }).join('\n');
      
      const res = await requestAI(userPrompt, preset + sysInstruction, true);
      if (!res) return;
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr === '[DONE]') break;
              try {
                const delta = JSON.parse(dataStr).choices[0].delta.content;
                if (delta) { fullText += delta; setStreamBuffer(fullText); }
              } catch (e) {}
            }
          }
        }
      }

      // Check for JSON favorability update in fullText if AI adhered to hidden instructions or appended JSON
      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
         try {
            const data = JSON.parse(jsonMatch[0]);
            if (data.favorabilityDelta !== undefined && contact) {
               const delta = parseFloat(data.favorabilityDelta);
               if (!isNaN(delta) && delta !== 0) {
                  const newFav = Math.min(100, Math.max(0, currentFav + delta));
                  updateContact(contact.id, { favorability: parseFloat(newFav.toFixed(2)) });
               }
            }
         } catch (e) {
            console.error("Failed to parse AI JSON data", e);
         }
      }

      if (activeDungeon) {
        const progMatch = fullText.match(/\[PROGRESS:\s*\+(\d+)\]/);
        if (progMatch) {
          const added = parseInt(progMatch[1]);
          const newProg = Math.min(100, dungeonProgress + added);
          setDungeonProgress(newProg);
          if (newProg >= 100 || fullText.includes('[DUNGEON_CLEAR]')) {
            setTimeout(completeDungeon, 2000); // Trigger complete dungeon
          }
        }
      }

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`, 
        sender: 'other', 
        senderName: worldMode === 'surface' ? activeChar.name : activeChar.innerName,
        senderAvatar: worldMode === 'surface' ? activeChar.avatar : activeChar.innerAvatar,
        type: 'text', 
        content: fullText.trim(), 
        worldMode,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setHistory(prev => [...prev, aiMsg]);
      setStreamBuffer('');
      if (worldMode === 'inner') setSanity(s => Math.max(0, s - 4));
    } catch (e) { alert('维度纠缠中断：信号过载'); } finally { setIsGenerating(false); }
  };

  const handleMessageSend = async (custom?: string, type: MessageType = 'text', meta?: any) => {
    const text = custom || inputText;
    if (!text.trim() || isGenerating) return;
    
    // Ensure we are in Theater view
    if (activeTab !== 'theater') setActiveTab('theater');

    const msg: ChatMessage = {
      id: `user_${Date.now()}`, sender: 'me', senderName: currentIdentityName, senderAvatar: worldMode === 'surface' ? userConfig.surfaceAvatar : userConfig.innerAvatar,
      type, content: text, worldMode, metadata: meta, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const nextHistory = [...history, msg];
    setHistory(nextHistory);
    setInputText('');
    
    // Trigger AI response immediately for fluid interaction
    processAIChat(nextHistory, meta);
  };

  const refreshDungeons = async () => {
    if (isRefreshingRadar) return;
    setIsRefreshingRadar(true);
    try {
      const sys = "你是一个深渊扫描仪。请基于关键词生成3个独特副本，以 JSON 数组返回：[{name, level(S/A/B), mode, desc, logicLock}]";
      const res = await requestAI(`构筑关键词：${dungeonKeyword || '随机随机'}`, sys);
      if (!res) return;
      const data = await res.json();
      const raw = data.choices[0].message.content;
      const jsonMatch = raw.match(/\[.*\]/s);
      if (jsonMatch) {
        const newDungeons = JSON.parse(jsonMatch[0]).map((d: any, i: number) => ({ ...d, id: `d-${Date.now()}-${i}` }));
        setDungeons(newDungeons);
      }
    } catch (e) { alert('相位刷新失败'); } finally { setIsRefreshingRadar(false); }
  };

  // --- 修复后的副本进入逻辑 ---
  const executeDungeonEntry = (d: any) => {
    if (worldMode === 'surface') {
      setIsGlitching(true);
      setIsShattering(true);
      setTimeout(() => {
        setWorldMode('inner');
        setIsShattering(false); 
        setIsGlitching(false);
      }, 800);
    }

    setActiveDungeonId(d.id);
    setDungeonProgress(0);

    const entryMsg: ChatMessage = {
      id: `sys_${Date.now()}`, 
      sender: 'other', 
      senderName: '系统', 
      type: 'action',
      content: `[物理规则重构] 已进入：${d.name} | 模式：${d.mode} | 警告：${d.logicLock}`,
      worldMode: 'inner', 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    const newHistory = [...history, entryMsg];
    setHistory(newHistory);
    setActiveTab('theater');

    setTimeout(() => {
        processAIChat(newHistory, { effect: `当前处于副本：${d.name}。` });
    }, 1000);
  };

  const updateGlobalTheme = (patch: Partial<ThemeConfig>) => {
    if (worldMode === 'surface') {
      const next = { ...surfaceTheme, ...patch }; setSurfaceTheme(next);
      localStorage.setItem('prism_theme_s_v3', JSON.stringify(next));
    } else {
      const next = { ...innerTheme, ...patch }; setInnerTheme(next);
      localStorage.setItem('prism_theme_i_v3', JSON.stringify(next));
    }
  };

  const activeTheme = worldMode === 'surface' ? surfaceTheme : innerTheme;

  return (
    <div 
      className={`flex flex-col h-full overflow-hidden relative bg-[var(--p-bg)] text-[var(--p-text)] ${isGlitching ? 'glitch-active' : ''}`}
      style={{
        '--p-bg': activeTheme.bg, '--p-text': activeTheme.text,
        '--p-me': activeTheme.meBubble, '--p-ai': activeTheme.aiBubble,
        '--p-me-text': activeTheme.meText, '--p-ai-text': activeTheme.aiText,
        '--p-font': `${activeTheme.fontSize}px`, '--p-lh': activeTheme.lineHeight,
        '--p-ls': `${activeTheme.letterSpacing}px`, '--p-br': `${activeTheme.borderRadius}px`,
        '--p-bg-img': activeTheme.bgImage ? `url(${activeTheme.bgImage})` : 'none',
        '--p-bg-op': activeTheme.bgOpacity, '--p-bg-blur': `${activeTheme.bgBlur}px`,
        '--p-border': worldMode === 'inner' ? 'rgba(244, 63, 94, 0.3)' : 'rgba(99, 102, 241, 0.1)',
        fontSize: 'var(--p-font)', letterSpacing: 'var(--p-ls)',
      } as React.CSSProperties}
    >
      <ShatterEffect isVisible={isShattering} color={worldMode === 'surface' ? '#fff' : '#000'} />
      <div className="absolute inset-0 pointer-events-none z-0" style={{ backgroundImage: 'var(--p-bg-img)', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 'var(--p-bg-op)', filter: 'blur(var(--p-bg-blur))' }} />

      {/* --- 顶部美化监控栏 (Beautified Status Bar) --- */}
      <div className="h-16 pt-6 px-6 flex items-center gap-4 bg-[var(--p-bg)]/60 backdrop-blur-2xl border-b border-[var(--p-border)] shrink-0 z-50">
        {/* Progress / Sanity Ring */}
        <div className="relative w-10 h-10 flex items-center justify-center">
           <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className="text-[var(--p-text)] opacity-10" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              <path 
                className="transition-all duration-1000 ease-out drop-shadow-md"
                strokeDasharray={`${activeDungeon ? dungeonProgress : sanity}, 100`} 
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                fill="none" 
                stroke={accentColor} 
                strokeWidth="4" 
                strokeLinecap="round"
              />
           </svg>
           <div className="absolute text-[8px] font-black">{activeDungeon ? `${dungeonProgress}%` : `${sanity}`}</div>
        </div>

        <div className="flex-1 flex flex-col justify-center">
           <span className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-50 mb-0.5">{activeDungeon ? 'Current Dungeon' : 'Mental Status'}</span>
           <div className="flex items-center gap-2">
              {activeDungeon ? <ShieldCheck size={14} style={{ color: accentColor }} /> : <Activity size={14} style={{ color: accentColor }} />}
              <span className="font-black text-[11px] truncate tracking-wide">{activeDungeon ? activeDungeon.name : '稳定连接中 (Stable)'}</span>
           </div>
        </div>

        {activeDungeon && (
          <button 
            onClick={() => setShowExitConfirm(true)}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-90 cursor-pointer"
          >
            <LogOut size={14} />
          </button>
        )}
      </div>

      <div className="flex-1 relative flex flex-col z-10 overflow-hidden">
        {/* --- 角色头部 (Refactored to Single Character Select) --- */}
        <header className="h-20 px-6 flex items-center justify-between border-b border-[var(--p-border)] bg-[var(--p-bg)]/20 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={handleToggleWorld} className="w-10 h-10 rounded-xl transition-all active:scale-90 border border-[var(--p-border)] shadow-xl bg-[var(--p-bg)]/50 flex items-center justify-center group overflow-hidden cursor-pointer">
              <Layers size={18} className={`transition-transform duration-700 ${isGlitching ? 'rotate-180 scale-150' : 'group-hover:rotate-45'}`} style={{ color: accentColor }} />
            </button>
            
            {/* New Single Character Selector */}
            <button 
              onClick={() => setShowCharSelector(true)}
              className="flex items-center gap-3 p-2 rounded-2xl hover:bg-white/10 transition-all border border-transparent hover:border-[var(--p-border)] cursor-pointer active:scale-95 group"
            >
              <div className="relative">
                <img 
                  src={worldMode === 'surface' ? activeChar.avatar : activeChar.innerAvatar} 
                  className="w-10 h-10 rounded-full border-2 object-cover shadow-md transition-all group-hover:scale-105" 
                  style={{ borderColor: accentColor }}
                  alt="avatar" 
                />
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 border border-slate-100 shadow-sm">
                   <ChevronDown size={10} className="text-slate-400" />
                </div>
              </div>
              <div className="flex flex-col items-start">
                 <div className="font-black text-sm flex items-center gap-1.5 leading-tight">
                    <span className="truncate max-w-[100px]">{worldMode === 'surface' ? activeChar.name : activeChar.innerName}</span>
                 </div>
                 <div className="flex items-center gap-1.5 opacity-60">
                    <Heart size={8} fill={accentColor} style={{ color: accentColor }} />
                    <span className="text-[9px] font-black tracking-wider">{currentFavorability}%</span>
                 </div>
              </div>
            </button>
          </div>
          
          <div className="text-right opacity-30">
             <p className="text-[7px] font-black uppercase tracking-[0.3em] italic">{worldMode === 'surface' ? 'SURFACE_LAYER' : 'INNER_LAYER'}</p>
             <p className="text-[7px] font-black tracking-widest mt-0.5">ID: {activeChar.id.slice(0,6)}</p>
          </div>
        </header>

        <div className="flex-1 relative flex flex-col overflow-hidden">
          {/* --- 剧场 TAB --- */}
          {activeTab === 'theater' && (
            <div className="flex-1 flex flex-col min-h-0">
              <div ref={scrollContainerRef} className={`flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar transition-all duration-300 ${isInputExpanded ? 'pb-36' : 'pb-16'}`}>
                {history.map((msg, idx) => {
                  const isAction = msg.type === 'action' || msg.type === 'item';
                  return (
                    <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'} space-y-2 group animate-in slide-in-from-bottom-2`}>
                      {isAction ? (
                        <div className="w-full py-4 px-6 rounded-2xl border border-dashed flex items-center justify-between opacity-60 backdrop-blur-sm" style={{ borderColor: `${accentColor}40`, backgroundColor: `${accentColor}10` }}>
                           <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-white/10 rounded-lg"><Skull size={14} style={{ color: accentColor }} /></div>
                              <span className="font-bold tracking-tight text-[0.8em] italic">{msg.content}</span>
                           </div>
                           <button onClick={() => setHistory(prev => prev.filter(m => m.id !== msg.id))} className="opacity-0 group-hover:opacity-100 transition-all p-1.5 text-rose-500 active:scale-90 cursor-pointer"><Trash2 size={14}/></button>
                        </div>
                      ) : (
                        <div className={`max-w-[90%] space-y-1 relative`}>
                          <div className={`p-5 rounded-[var(--p-br)] shadow-xl transition-all duration-700 whitespace-pre-wrap relative group backdrop-blur-xl ${worldMode === 'inner' ? 'border border-[var(--p-border)] shadow-[0_0_15px_rgba(0,0,0,0.2)]' : 'shadow-sm border border-transparent'}`}
                               style={{ backgroundColor: msg.sender === 'me' ? 'var(--p-me)' : 'var(--p-ai)', color: msg.sender === 'me' ? 'var(--p-me-text)' : 'var(--p-ai-text)' }}>
                            
                            {editingMsgId === msg.id ? (
                              <div className="space-y-4 min-w-[220px]">
                                <textarea value={editValue} onChange={e => setEditValue(e.target.value)} className="w-full bg-black/10 p-4 rounded-xl text-inherit outline-none font-medium text-[0.9em] leading-relaxed" rows={3} autoFocus />
                                <div className="flex justify-end gap-3">
                                  <button onClick={() => setEditingMsgId(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg cursor-pointer"><X size={16}/></button>
                                  <button onClick={() => { setHistory(prev => prev.map(m => m.id === msg.id ? { ...m, content: editValue } : m)); setEditingMsgId(null); }} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg cursor-pointer"><Check size={16}/></button>
                                </div>
                              </div>
                         ) : (
  <div className="whitespace-pre-wrap">
    {(() => {
      const content = msg.content;
      const auditIndex = content.indexOf('# [PHASE_AUDIT]');
      
      if (auditIndex === -1) {
        // 没有审计部分，直接显示全部内容
        return content;
      }
      
      // 分割正文和审计部分
      const mainContent = content.substring(0, auditIndex);
      const auditContent = content.substring(auditIndex);
      
      return (
        <>
          {mainContent}
          
          {/* 折叠的审计部分 */}
          <div className="mt-4 pt-3 border-t border-white/20">
<button
  onClick={(e) => {
    e.stopPropagation();
    setExpandedAudits(prev => ({
      ...prev,
      [msg.id]: !prev[msg.id]
    }));
  }}
  className="flex items-center justify-between w-full p-2 rounded-lg bg-black/5 hover:bg-black/10 transition-all cursor-pointer group"
>
  <div className="flex items-center gap-2">
    <ShieldCheck size={14} className="text-gray-600" />
    <span className="text-xs font-bold text-gray-700">好感度审计报告</span>
    <span className="text-[10px] opacity-40 font-mono">PHASE_AUDIT</span>
  </div>
  <div className="flex items-center gap-1">
    <span className="text-[10px] opacity-50 group-hover:opacity-100">
      {expandedAudits[msg.id] ? '点击折叠' : '点击展开'}
    </span>
    {expandedAudits[msg.id] ? (
      <ChevronUp size={14} className="opacity-50" />
    ) : (
      <ChevronDown size={14} className="opacity-50" />
    )}
  </div>
</button>
            
{expandedAudits[msg.id] && (  // 这里加 {
  <div className="mt-3 p-4 bg-white/20 rounded-xl border border-gray-300 text-[11px] font-mono overflow-y-auto max-h-[500px] text-black">
    {auditContent}
  </div>
)}
          </div>
        </>
      );
    })()}
  </div>
)}
                            
                            {!editingMsgId && (
                              <div className={`absolute ${msg.sender === 'me' ? '-left-10' : '-right-10'} top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all z-20`}>
                                 <button onClick={() => { setEditingMsgId(msg.id); setEditValue(msg.content); }} className="p-2 bg-[var(--p-bg)] rounded-lg shadow-xl text-slate-400 hover:text-indigo-400 border border-[var(--p-border)] active:scale-90 cursor-pointer"><Edit3 size={12}/></button>
                                 <button onClick={() => setHistory(prev => prev.filter(m => m.id !== msg.id))} className="p-2 bg-[var(--p-bg)] rounded-lg shadow-xl text-slate-400 hover:text-rose-400 border border-[var(--p-border)] active:scale-90 cursor-pointer"><Trash2 size={12}/></button>
                                 {idx === history.length - 1 && msg.sender === 'other' && (
                                   <button onClick={() => { const next = history.slice(0, -1); setHistory(next); processAIChat(next); }} className="p-2 bg-[var(--p-bg)] rounded-lg shadow-xl text-slate-400 hover:text-emerald-400 border border-[var(--p-border)] active:scale-90 animate-in zoom-in cursor-pointer"><RotateCcw size={12}/></button>
                                 )}
                              </div>
                            )}
                          </div>
                          <span className="font-black uppercase tracking-[0.2em] opacity-20 px-2 flex items-center gap-1" style={{ fontSize: '0.5em' }}><Fingerprint size={8}/> {msg.senderName}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
                {isGenerating && (
                  <div className="flex flex-col items-start gap-4 animate-pulse">
                     <div className="flex items-center gap-3 opacity-40" style={{ color: accentColor }}>
                        <Loader2 size={14} className="animate-spin" />
                        <span className="font-black uppercase tracking-[0.4em]" style={{ fontSize: '0.7em' }}>维度拦截中...</span>
                     </div>
                     <div className="w-full p-5 rounded-[2rem] bg-[var(--p-text)]/5 border border-[var(--p-border)] whitespace-pre-wrap leading-[var(--p-lh)] opacity-30 italic text-[0.9em]">
                        {streamBuffer || "正在同步心跳链路..."}
                     </div>
                  </div>
                )}
              </div>
              
              {/* --- 剧场发送框 --- */}
              {isInputExpanded ? (
                <div className="absolute bottom-0 inset-x-0 p-3 pb-5 backdrop-blur-3xl bg-[var(--p-bg)]/90 border-t border-[var(--p-border)] z-50 animate-in slide-in-from-bottom-2">
                  <div className="flex items-end gap-3">
                    <button 
                      onClick={() => setIsUserConfigOpen(true)}
                      className="w-10 h-10 rounded-full border border-[var(--p-border)] bg-[var(--p-text)]/5 flex items-center justify-center shrink-0 active:scale-90 transition-all hover:bg-[var(--p-text)]/10 cursor-pointer"
                    >
                      <UserCog size={18} style={{ color: accentColor }} />
                    </button>
                    <div className="flex-1 flex gap-3 items-end p-2 rounded-[1.5rem] border border-[var(--p-border)] bg-[var(--p-text)]/5 shadow-inner transition-all focus-within:ring-1 focus-within:ring-[var(--p-border)]">
                      <textarea 
                        value={inputText} 
                        onChange={e => setInputText(e.target.value)} 
                        placeholder={`同步意志 (${currentIdentityName})...`} 
                        className="flex-1 bg-transparent border-none outline-none resize-none h-10 max-h-32 py-2 px-3 font-medium placeholder:opacity-20 text-[0.9em]" 
                      />
                      <button onClick={() => handleMessageSend()} disabled={isGenerating || !inputText.trim()} className="w-9 h-9 flex items-center justify-center text-white rounded-full disabled:opacity-20 shadow-xl active:scale-90 shrink-0 cursor-pointer" style={{ backgroundColor: accentColor }}><Send size={16} /></button>
                    </div>
                    <button onClick={() => setIsInputExpanded(false)} className="w-8 h-8 flex items-center justify-center text-[var(--p-text)] opacity-30 hover:opacity-100 transition-opacity active:scale-90 cursor-pointer">
                      <ChevronDown size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setIsInputExpanded(true)}
                  className="absolute bottom-4 right-4 w-12 h-12 rounded-full shadow-2xl flex items-center justify-center z-50 animate-in zoom-in active:scale-90 transition-transform cursor-pointer"
                  style={{ backgroundColor: accentColor, color: '#fff' }}
                >
                  <MessageCircle size={20} />
                </button>
              )}
            </div>
          )}

          {/* --- 探测 TAB --- */}
          {activeTab === 'radar' && (
            <div className="flex-1 overflow-y-auto p-10 animate-in fade-in custom-scrollbar pb-32">
               <div className="flex flex-col items-center mb-12 h-80 relative justify-center">
                  <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                    <div className="w-full h-[1px] bg-[var(--p-text)]" />
                    <div className="h-full w-[1px] bg-[var(--p-text)]" />
                  </div>
                  
                  <div className="relative w-64 h-64 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-dashed border-[var(--p-text)] opacity-20 animate-[spin_12s_linear_infinite]" />
                    <div className="absolute inset-6 rounded-full border-2 border-[var(--p-text)] opacity-10 animate-[spin_18s_linear_infinite_reverse]" />
                    <div className="absolute inset-0 rounded-full border-4 animate-ping opacity-10" style={{ borderColor: accentColor }} />
                    <div className="absolute inset-0 animate-[spin_5s_linear_infinite]">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1/2 bg-gradient-to-t from-transparent via-current opacity-60" style={{ color: accentColor }} />
                    </div>
                    <div className="relative z-10 p-8 rounded-full bg-[var(--p-bg)]/40 backdrop-blur-2xl shadow-2xl border border-white/10" style={{ color: accentColor }}>
                       <RadioReceiver size={56} className="animate-pulse" />
                    </div>
                  </div>

                  <div className="mt-10 text-center space-y-1.5">
                    <h3 className="font-black italic flex items-center gap-4 justify-center opacity-40 uppercase tracking-[0.5em] text-[1em]">相位捕捉中</h3>
                    <div className="flex gap-4 justify-center font-mono opacity-20 uppercase tracking-widest text-[0.6em]">
                      <span>Interference_Locked</span>
                      <span className="animate-pulse">Data_Syncing</span>
                    </div>
                  </div>
               </div>

               <div className="space-y-8">
                 <div className="p-8 rounded-[2.5rem] bg-[var(--p-text)]/5 border border-[var(--p-border)] space-y-6 shadow-2xl backdrop-blur-md relative overflow-hidden group">
                   <div className="flex items-center gap-4 mb-1">
                     <Cpu size={16} className="text-indigo-400" />
                     <span className="font-black uppercase tracking-[0.4em] opacity-30 text-[0.7em]">Terminal_Constructor</span>
                   </div>
                   <textarea 
                    value={dungeonKeyword} 
                    onChange={e => setDungeonKeyword(e.target.value)} 
                    placeholder="输入构筑关键词（如：冰封、钢琴、旧时代）..." 
                    className="w-full bg-transparent border-none outline-none resize-none h-20 placeholder:opacity-10 font-bold leading-relaxed text-[0.95em]" 
                   />
                   <button 
                    onClick={refreshDungeons} 
                    disabled={isRefreshingRadar} 
                    className="w-full py-5 rounded-[1.8rem] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-2xl active:scale-[0.97] transition-all text-white hover:brightness-110 cursor-pointer" 
                    style={{ backgroundColor: accentColor, fontSize: '0.85em' }}
                   >
                     {isRefreshingRadar ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
                     初始化深渊构筑
                   </button>
                 </div>
                 
                 <div className="grid grid-cols-1 gap-6 pb-20">
                   {dungeons.map((d: any) => (
                     <div key={d.id} className="p-7 rounded-[2.5rem] border border-[var(--p-border)] bg-[var(--p-bg)]/40 backdrop-blur-md group hover:border-opacity-100 transition-all flex flex-col gap-5 shadow-lg active:scale-[0.99] border-l-8" style={{ borderLeftColor: accentColor }}>
                        <div className="flex justify-between items-start">
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                               <span className="font-black px-2.5 py-1 rounded-lg text-white tracking-[0.2em] uppercase shadow-lg shadow-black/10" style={{ backgroundColor: accentColor, fontSize: '0.6em' }}>{d.level} 级相位</span>
                               <span className="font-black uppercase italic opacity-30 text-[0.6em] tracking-tighter">Mode: {d.mode}</span>
                            </div>
                            <h4 className="font-black tracking-tighter text-[1.2em] group-hover:text-[var(--p-text)] transition-colors">{d.name}</h4>
                          </div>
                          <button onClick={() => executeDungeonEntry(d)} className="w-12 h-12 text-white rounded-2xl shadow-2xl active:scale-90 transition-all flex items-center justify-center hover:rotate-12 z-20 cursor-pointer" style={{ backgroundColor: accentColor }}><Scan size={22} /></button>
                        </div>
                        <div className="space-y-3 border-t border-[var(--p-border)] pt-4">
                           <p className="opacity-50 leading-relaxed italic text-[0.85em]">{d.desc}</p>
                           <div className="flex items-center gap-2 text-rose-400 font-black italic text-[0.7em] uppercase tracking-widest bg-rose-500/5 p-2 rounded-xl border border-rose-500/10 shadow-inner">
                              <Lock size={12} /> 限制锁：{d.logicLock}
                           </div>
                        </div>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
          )}

          {activeTab === 'pack' && (
            <div className="flex-1 overflow-y-auto p-10 animate-in fade-in custom-scrollbar pb-32">
               <div className="flex flex-col mb-12">
                 <h3 className="font-black italic uppercase tracking-[0.5em] opacity-40 flex items-center gap-4 text-[1.2em]"><Package size={24} /> 行囊协议</h3>
                 <p className="text-[9px] font-black opacity-10 uppercase tracking-[0.4em] mt-2">Active_Tool_Storage & Protocol_Sync</p>
               </div>
               <div className="space-y-6">
                  {inventory.map(item => (
                    <div key={item.id} className="p-5 rounded-[2.5rem] border border-[var(--p-border)] bg-[var(--p-bg)]/40 backdrop-blur-2xl flex flex-col gap-4 shadow-xl group transition-all relative overflow-hidden active:scale-[0.98]">
                      <div className="flex items-center gap-5 relative z-10">
                        <div className="w-16 h-16 bg-[var(--p-text)]/5 rounded-[1.8rem] flex items-center justify-center text-4xl shadow-inner border border-[var(--p-border)] shrink-0 transition-transform group-hover:scale-110">{item.icon}</div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-[1.1em] leading-tight mb-2 pr-2 truncate">{item.name}</h4>
                          <div className="flex items-center gap-2">
                             <span className="font-black px-3 py-1 rounded-lg text-white text-[0.55em] tracking-[0.3em] shadow-md" style={{ backgroundColor: item.rarity === 'S' ? '#f43f5e' : item.rarity === 'A' ? '#fb923c' : '#64748b' }}>级别_${item.rarity}</span>
                             {item.rarity === 'S' && <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0">
                           <div className="flex gap-1.5">
                             <button onClick={() => setEditingItem(item)} className="p-2.5 bg-white/30 text-slate-400 rounded-xl hover:text-indigo-400 border border-[var(--p-border)] active:scale-90 transition-all cursor-pointer"><Edit3 size={14} /></button>
                             <button onClick={() => setItemToDelete(item)} className="p-2.5 bg-white/30 text-slate-400 rounded-xl hover:text-rose-500 border border-[var(--p-border)] active:scale-90 transition-all cursor-pointer"><Trash2 size={14} /></button>
                           </div>
                           <button onClick={() => setTargetSelectModal(item)} className="p-3 text-white rounded-2xl shadow-xl active:scale-95 flex items-center justify-center transition-all hover:brightness-110 cursor-pointer" style={{ backgroundColor: accentColor }}><Send size={18} /></button>
                        </div>
                      </div>
                      <p className="leading-relaxed opacity-40 border-t border-[var(--p-border)] pt-4 italic font-medium text-[0.85em] relative z-10">{item.desc}</p>
                    </div>
                  ))}
                  <button onClick={() => { setIsAddingItem(true); setEditingItem({ id: '', name: '', desc: '', effect: '', icon: '📦', rarity: 'B' }); }} className="w-full py-8 rounded-[3rem] border-2 border-dashed border-[var(--p-border)] opacity-20 flex flex-col items-center justify-center gap-2 hover:opacity-100 transition-all active:scale-95 group cursor-pointer">
                     <Plus size={36} className="group-hover:rotate-90 transition-transform duration-500" />
                     <span className="font-black uppercase tracking-[0.4em] text-[0.7em]">登记新道具终端</span>
                  </button>
               </div>
            </div>
          )}
          
          {activeTab === 'theme' && (
            <div className="flex-1 overflow-y-auto p-10 animate-in fade-in custom-scrollbar pb-32">
               <h3 className="font-black italic uppercase tracking-[0.5em] mb-12 opacity-40 flex items-center gap-4 text-[1.2em]"><Palette size={24} /> 个性定制</h3>
               
               <div className="space-y-14">
                 <section className="space-y-8">
                    <label className="font-black text-slate-400 uppercase tracking-[0.4em] text-[0.8em] flex items-center gap-4"><ImageIcon size={18} /> 维度视觉协议</label>
                    <div className="grid grid-cols-2 gap-5">
                      <label 
                        className="py-6 bg-[var(--p-text)]/5 rounded-[2rem] flex flex-col items-center justify-center gap-3 cursor-pointer border border-dashed border-[var(--p-border)] font-black text-[0.75em] transition-all"
                        style={{ color: accentColor }}
                      >
                        <Upload size={18} /> 本地上传
                        <input type="file" className="hidden" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => updateGlobalTheme({ bgImage: ev.target?.result as string });
                            reader.readAsDataURL(file);
                          }
                        }} />
                      </label>
                      <button 
                        onClick={() => { const url = prompt('输入网络背景 URL（支持猫箱/图床直连）:'); if(url) updateGlobalTheme({bgImage: url}); }} 
                        className="py-6 bg-[var(--p-text)]/5 rounded-[2rem] flex flex-col items-center justify-center gap-3 border border-dashed border-[var(--p-border)] font-black text-[0.75em] active:scale-95 transition-all cursor-pointer"
                        style={{ color: accentColor }}
                      >
                        <Link size={18} /> 网络链接
                      </button>
                    </div>
                    {/* Background Adjustments */}
                    <div className="bg-[var(--p-text)]/5 p-6 rounded-[2rem] space-y-6 border border-[var(--p-border)]">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[0.7em] font-black opacity-60 uppercase tracking-widest">
                                <span>背景不透明度 (Opacity)</span>
                                <span>{Math.round(activeTheme.bgOpacity * 100)}%</span>
                            </div>
                            <input 
                                type="range" min="0" max="1" step="0.05" 
                                value={activeTheme.bgOpacity} 
                                onChange={e => updateGlobalTheme({ bgOpacity: parseFloat(e.target.value) })}
                                className="w-full h-1 bg-[var(--p-text)]/10 rounded-lg appearance-none cursor-pointer"
                                style={{ accentColor }}
                            />
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[0.7em] font-black opacity-60 uppercase tracking-widest">
                                <span>背景模糊度 (Blur)</span>
                                <span>{activeTheme.bgBlur}px</span>
                            </div>
                            <input 
                                type="range" min="0" max="50" step="1" 
                                value={activeTheme.bgBlur} 
                                onChange={e => updateGlobalTheme({ bgBlur: parseInt(e.target.value) })}
                                className="w-full h-1 bg-[var(--p-text)]/10 rounded-lg appearance-none cursor-pointer"
                                style={{ accentColor }}
                            />
                        </div>
                    </div>
                 </section>

                 <section className="space-y-8">
                    <label className="font-black text-slate-400 uppercase tracking-[0.4em] text-[0.8em] flex items-center gap-4"><Type size={18} /> 排版引擎设置</label>
                    <div className="bg-[var(--p-text)]/5 p-6 rounded-[2rem] space-y-6 border border-[var(--p-border)]">
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[0.7em] font-black opacity-60 uppercase tracking-widest">
                                <span>文字大小 (Font Size)</span>
                                <span>{activeTheme.fontSize}px</span>
                            </div>
                            <input 
                                type="range" min="12" max="48" step="1" 
                                value={activeTheme.fontSize} 
                                onChange={e => updateGlobalTheme({ fontSize: parseInt(e.target.value) })}
                                className="w-full h-1 bg-[var(--p-text)]/10 rounded-lg appearance-none cursor-pointer"
                                style={{ accentColor }}
                            />
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[0.7em] font-black opacity-60 uppercase tracking-widest">
                                <span>字间距 (Letter Spacing)</span>
                                <span>{activeTheme.letterSpacing}px</span>
                            </div>
                            <input 
                                type="range" min="-2" max="10" step="0.5" 
                                value={activeTheme.letterSpacing} 
                                onChange={e => updateGlobalTheme({ letterSpacing: parseFloat(e.target.value) })}
                                className="w-full h-1 bg-[var(--p-text)]/10 rounded-lg appearance-none cursor-pointer"
                                style={{ accentColor }}
                            />
                        </div>
                    </div>
                 </section>

                 <section className="space-y-8 pb-20">
                    <label className="font-black text-slate-400 uppercase tracking-[0.4em] text-[0.8em] flex items-center gap-4"><Pipette size={18} /> 色彩矩阵系统</label>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-10 px-2">
                      {[
                        { label: '基底环境', key: 'bg' }, { label: '主色文本', key: 'text' },
                        { label: '用户气泡', key: 'meBubble' }, { label: '角色气泡', key: 'aiBubble' },
                        { label: '用户文本', key: 'meText' }, { label: '角色文字', key: 'aiText' }
                      ].map((item) => (
                        <div key={item.key} className="space-y-3">
                          <span className="font-black opacity-20 block uppercase text-[0.55em] tracking-[0.3em]">{item.label}</span>
                          <div className="flex items-center gap-4 bg-[var(--p-text)]/5 p-2.5 rounded-2xl border border-[var(--p-border)] shadow-inner transition-all">
                            <input type="color" value={(activeTheme as any)[item.key]} onChange={e => updateGlobalTheme({ [item.key]: e.target.value })} className="w-10 h-10 rounded-xl cursor-pointer border-0 p-0 overflow-hidden shadow-2xl active:scale-90 transition-transform" />
                            <span className="font-mono opacity-50 uppercase text-[0.7em] font-black tracking-tighter">{(activeTheme as any)[item.key]}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                 </section>
               </div>
            </div>
          )}
          
          {activeTab === 'preset' && (
            <div className="flex-1 overflow-y-auto p-10 animate-in fade-in custom-scrollbar pb-32 flex flex-col">
               <header className="mb-10 space-y-2">
                 <h3 className="font-black italic uppercase tracking-[0.5em] opacity-40 flex items-center gap-4 text-[1.2em]"><FileText size={24} /> 核心指令协议</h3>
                 <p className="opacity-20 font-black text-[9px] uppercase tracking-[0.4em]">Prism_Kernel & Persona_Preset</p>
               </header>
               <p className="text-[10px] text-slate-400 font-bold mb-4 bg-[var(--p-text)]/5 p-3 rounded-xl border border-[var(--p-border)]">
                 * 注意：人设信息现已自动从 QQ APP 同步，此处仅保留通用系统规则。
               </p>
               <textarea 
                value={preset} 
                onChange={e => setPreset(e.target.value)} 
                className="flex-1 bg-[var(--p-text)]/5 border border-[var(--p-border)] rounded-[2.5rem] p-8 outline-none font-medium leading-relaxed custom-scrollbar shadow-inner text-[0.9em] mb-8" 
               />
               <button 
                onClick={() => { localStorage.setItem('prism_preset_v3', preset); alert('全量协议同步完成。AI 将严格遵守此设定。'); }} 
                className="w-full py-6 text-white rounded-[2.5rem] font-black uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all shrink-0 hover:brightness-110 cursor-pointer" 
                style={{ backgroundColor: accentColor, fontSize: '0.9em' }}
               >
                 <Save size={20} className="inline mr-3" /> 保存设定存档
               </button>
            </div>
          )}
        </div>
      </div>

      {/* --- 全能底栏 --- */}
      <nav className="h-24 shrink-0 border-t border-[var(--p-border)] flex items-center justify-around pb-6 bg-[var(--p-bg)]/95 backdrop-blur-3xl z-[100]">
        {[
          { id: 'theater', icon: Radio, label: '剧场' },
          { id: 'radar', icon: Crosshair, label: '探测' },
          { id: 'pack', icon: Package, label: '行囊' },
          { id: 'preset', icon: FileText, label: '协议' },
          { id: 'theme', icon: Palette, label: '个性' }
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`flex flex-col items-center gap-2 transition-all cursor-pointer ${activeTab === tab.id ? 'opacity-100 scale-110' : 'opacity-20 hover:opacity-40'}`} 
            style={{ color: activeTab === tab.id ? accentColor : 'var(--p-text)' }}
          >
            <tab.icon size={26} strokeWidth={activeTab === tab.id ? 3 : 2} />
            <span className="font-black uppercase tracking-[0.3em] text-[0.65em]">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* --- Character Selector Modal --- */}
      {showCharSelector && (
        <div className="fixed inset-0 z-[8000] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in" onClick={() => setShowCharSelector(false)}>
           <div className="bg-[var(--p-bg)] border border-[var(--p-border)] w-full max-w-[340px] rounded-[3.5rem] p-8 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()} style={{ backgroundColor: innerTheme.bg, color: innerTheme.text }}>
              {/* Background Blur */}
              <div className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none" style={{ backgroundImage: `url(${activeTheme.bgImage})`, filter: 'blur(20px)' }} />
              
              <div className="relative z-10">
                <header className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-black italic tracking-tighter flex items-center gap-2">
                     <Users size={20} style={{ color: accentColor }} /> 角色切换
                   </h3>
                   <button onClick={() => setShowCharSelector(false)} className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"><X size={20} /></button>
                </header>
                
                <div className="space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                   {characters.map((char, idx) => (
                     <button 
                       key={char.id}
                       onClick={() => { setCharIndex(idx); setShowCharSelector(false); }}
                       className={`w-full flex items-center gap-4 p-3 rounded-[2rem] border transition-all cursor-pointer active:scale-[0.98] ${charIndex === idx ? 'bg-white/10 border-white/30 shadow-lg' : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'}`}
                     >
                        <div className={`relative p-0.5 rounded-full border-2 ${charIndex === idx ? 'border-white shadow-md' : 'border-white/20'}`} style={{ borderColor: charIndex === idx ? accentColor : undefined }}>
                           <img src={worldMode === 'surface' ? char.avatar : char.innerAvatar} className="w-12 h-12 rounded-full object-cover" />
                           {charIndex === idx && <div className="absolute bottom-0 right-0 bg-white rounded-full p-0.5"><Check size={10} color={accentColor} strokeWidth={4} /></div>}
                        </div>
                        <div className="flex-1 text-left min-w-0">
                           <h4 className="font-black text-sm truncate">{worldMode === 'surface' ? char.name : char.innerName}</h4>
                           <p className="text-[10px] opacity-60 truncate font-medium">{char.surfacePersona.slice(0, 15)}...</p>
                        </div>
                     </button>
                   ))}
                </div>
                
                <div className="mt-6 pt-4 border-t border-white/10 text-center opacity-40">
                   <span className="text-[9px] font-black uppercase tracking-[0.3em]">Total Protocols: {characters.length}</span>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* --- 全局模态框 (UserConfig, ExitConfirm, ClearModal, ItemModals) 保持不变，略去重复代码 --- */}
      {isUserConfigOpen && (
        <div className="fixed inset-0 z-[7000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in">
          <div className="bg-white w-full max-w-[340px] rounded-[3rem] p-8 shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto custom-scrollbar border border-white/20">
            <header className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-800 tracking-tight italic">覆写自我</h3>
              <button onClick={() => setIsUserConfigOpen(false)} className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-indigo-500 cursor-pointer"><X size={20} /></button>
            </header>
            
            {/* 表世界设定 */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 bg-indigo-50 p-2 rounded-lg"><User size={12} /> 表世界身份 (Surface)</h4>
              <div className="space-y-3">
                <input value={userConfig.surfaceName} onChange={e => setUserConfig({...userConfig, surfaceName: e.target.value})} placeholder="名字..." className="w-full bg-slate-50 p-3 rounded-2xl text-xs font-bold outline-none border border-slate-100" />
                <textarea value={userConfig.surfacePersona} onChange={e => setUserConfig({...userConfig, surfacePersona: e.target.value})} placeholder="人设..." className="w-full bg-slate-50 p-3 rounded-2xl text-xs font-medium outline-none border border-slate-100 h-20 resize-none" />
              </div>
            </div>

            {/* 里世界设定 */}
            <div className="space-y-4 pt-2">
              <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-2 bg-rose-50 p-2 rounded-lg"><Ghost size={12} /> 里世界身份 (Inner)</h4>
              <div className="space-y-3">
                <input value={userConfig.innerName} onChange={e => setUserConfig({...userConfig, innerName: e.target.value})} placeholder="代号..." className="w-full bg-slate-50 p-3 rounded-2xl text-xs font-bold outline-none border border-slate-100" />
                <textarea value={userConfig.innerPersona} onChange={e => setUserConfig({...userConfig, innerPersona: e.target.value})} placeholder="深渊设定..." className="w-full bg-slate-50 p-3 rounded-2xl text-xs font-medium outline-none border border-slate-100 h-20 resize-none" />
              </div>
            </div>

            <button onClick={() => setIsUserConfigOpen(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all text-xs cursor-pointer">
              保存设定
            </button>
          </div>
        </div>
      )}

      {showExitConfirm && (
        <div className="fixed inset-0 z-[9000] bg-black/85 backdrop-blur-md flex items-center justify-center p-8 animate-in fade-in">
          <div className="bg-white w-full max-w-[320px] rounded-[3rem] p-10 shadow-2xl text-center space-y-6 animate-in zoom-in-95 border-2 border-rose-100">
            <div className="w-20 h-20 bg-rose-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-rose-500 shadow-inner">
              <AlertTriangle size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-800 tracking-tighter">强制断开连接？</h3>
              <p className="text-xs text-rose-500 font-bold leading-relaxed px-2">
                警告：强行脱离副本会导致精神回流异常。<br/>
                Sanity (理智值) 将大幅下降。
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowExitConfirm(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all cursor-pointer">取消</button>
              <button onClick={handleForceExit} className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-200 active:scale-95 transition-all cursor-pointer">强制断开</button>
            </div>
          </div>
        </div>
      )}

      {showClearModal && clearData && (
        <div className="fixed inset-0 z-[9000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-700">
          <div className="bg-white w-full max-w-[360px] rounded-[3.5rem] p-8 shadow-[0_0_100px_rgba(255,255,255,0.2)] flex flex-col relative overflow-hidden animate-in zoom-in-95 duration-500">
            {/* Decor */}
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-indigo-50 to-transparent pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-tr from-yellow-300 to-amber-500 rounded-[2rem] flex items-center justify-center shadow-xl shadow-amber-200 text-white animate-bounce">
                <Trophy size={40} fill="currentColor" />
              </div>
              
              <div className="text-center space-y-1">
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter italic">相位解算完成</h2>
                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.4em]">Dungeon Cleared</p>
              </div>

              {/* Rewards */}
              <div className="w-full space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-3xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl"><Coins size={20} /></div>
                    <span className="text-xs font-bold text-slate-600">悬赏金</span>
                  </div>
                  <span className="text-lg font-black text-slate-800">¥{clearData.cash.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-3xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl"><Box size={20} /></div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-slate-600">获得道具</span>
                      <span className="text-[10px] text-slate-400">{clearData.item.name}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-1 rounded bg-slate-200 text-slate-500`}>{clearData.item.rarity}</span>
                </div>
              </div>

              {/* Summary */}
              <div className="w-full bg-slate-50 p-5 rounded-[2rem] text-left border border-slate-100">
                <div className="flex items-center gap-2 mb-2 text-indigo-500">
                  <Sparkles size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Memory Log</span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
                  {clearData.summary}
                </p>
              </div>

              {/* Actions */}
              <div className="w-full space-y-3 pt-2">
                <button 
                  onClick={saveMemoryToArchive}
                  className="w-full py-4 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save size={16} /> 领取奖励并归档记忆
                </button>
                <button 
                  onClick={() => { setShowClearModal(false); setClearData(null); setActiveDungeonId(null); setDungeonProgress(0); }}
                  className="w-full py-4 bg-white text-slate-400 border border-slate-100 rounded-[2rem] font-black text-xs uppercase tracking-widest active:scale-95 transition-all hover:text-rose-500 cursor-pointer"
                >
                  仅领取奖励 (放弃记忆)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {targetSelectModal && (
        <div className="fixed inset-0 z-[7000] flex items-center justify-center p-8 bg-black/90 backdrop-blur-3xl animate-in fade-in">
          <div className="bg-white w-full max-w-[340px] rounded-[3.5rem] p-12 shadow-[0_0_100px_rgba(0,0,0,0.3)] space-y-10 text-center animate-in zoom-in-95 border border-white/20">
             <div className="space-y-3">
                <div className="text-6xl mb-4 transform hover:scale-125 transition-transform duration-500 inline-block">{targetSelectModal.icon}</div>
                <h3 className="font-black italic text-slate-800 text-2xl tracking-tighter">使用道具：{targetSelectModal.name}</h3>
                <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[0.65em]">协议同步目标选择</p>
             </div>
             <div className="space-y-4">
                <button onClick={() => { handleMessageSend(`(对相位BOSS使用了 ${targetSelectModal.name})`, 'item', { effect: targetSelectModal.effect }); setTargetSelectModal(null); }} className="w-full py-5 bg-rose-600 text-white rounded-3xl flex items-center justify-center gap-4 font-black uppercase text-[0.85em] active:scale-95 transition-all shadow-xl shadow-rose-100 cursor-pointer"><Skull size={20} /> 对相位BOSS使用</button>
                <button onClick={() => { handleMessageSend(`(对${worldMode === 'inner' ? activeChar.innerName : activeChar.name}使用了 ${targetSelectModal.name})`, 'item', { effect: targetSelectModal.effect }); setTargetSelectModal(null); }} className="w-full py-5 bg-indigo-600 text-white rounded-3xl flex items-center justify-center gap-4 font-black uppercase text-[0.85em] active:scale-95 transition-all shadow-xl shadow-indigo-100 cursor-pointer"><User size={20} /> 对 {worldMode === 'inner' ? activeChar.innerName : activeChar.name} 使用</button>
                <button onClick={() => { if(targetSelectModal.id === 'i1') setSanity(s => Math.min(100, s + 40)); handleMessageSend(`(对自己使用了 ${targetSelectModal.name})`, 'item', { effect: targetSelectModal.effect }); setTargetSelectModal(null); }} className="w-full py-4.5 bg-slate-100 text-slate-600 rounded-3xl flex items-center justify-center font-black uppercase text-[0.8em] active:scale-95 transition-all cursor-pointer">对自己使用</button>
                <button onClick={() => setTargetSelectModal(null)} className="w-full py-2 text-slate-300 font-black text-[0.7em] uppercase tracking-[0.3em] hover:text-slate-500 transition-colors cursor-pointer">放弃同步</button>
             </div>
          </div>
        </div>
      )}

      {itemToDelete && (
        <div className="fixed inset-0 z-[8000] flex items-center justify-center p-8 bg-black/85 backdrop-blur-2xl animate-in fade-in">
          <div className="bg-white w-full max-w-[340px] rounded-[3.5rem] p-10 shadow-2xl space-y-8 text-center animate-in zoom-in-95">
             <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner border border-rose-100"><AlertCircle size={40} /></div>
             <div className="space-y-3">
                <h3 className="text-2xl font-black text-slate-800 tracking-tighter italic">销毁协议确认</h3>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">确定从行囊移除道具 <span className="text-rose-500 font-black px-1">[{itemToDelete.name}]</span> 吗？数据节点将彻底丢失。</p>
             </div>
             <div className="flex gap-4">
                <button onClick={() => setItemToDelete(null)} className="flex-1 py-4.5 bg-slate-100 text-slate-500 rounded-3xl font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all cursor-pointer">保留</button>
                <button 
                  onClick={() => { setInventory(prev => prev.filter(i => i.id !== itemToDelete.id)); setItemToDelete(null); }} 
                  className="flex-1 py-4.5 bg-rose-500 text-white rounded-3xl font-black text-[11px] uppercase tracking-widest shadow-2xl shadow-rose-200 active:scale-95 transition-all cursor-pointer"
                >
                  确认销毁
                </button>
             </div>
          </div>
        </div>
      )}

      {(isAddingItem || editingItem) && (
        <div className="fixed inset-0 z-[6500] flex items-center justify-center p-8 bg-black/80 backdrop-blur-xl animate-in fade-in">
          <div className="bg-white border border-white/50 w-full max-w-[380px] rounded-[3.5rem] p-10 shadow-2xl space-y-8 max-h-[90vh] overflow-y-auto custom-scrollbar relative">
             <header className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-8 rounded-full" style={{ backgroundColor: accentColor }} />
                   <h3 className="text-2xl font-black text-slate-800 tracking-tighter italic">登记道具终端</h3>
                </div>
                <button onClick={() => { setIsAddingItem(false); setEditingItem(null); }} className="p-3 bg-slate-50 rounded-full text-slate-300 hover:text-rose-500 active:scale-90 transition-all cursor-pointer"><X size={24}/></button>
             </header>
             <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">ICON</span>
                    <input value={editingItem?.icon || '📦'} onChange={e => setEditingItem({...editingItem!, icon: e.target.value} as any)} className="w-16 h-16 bg-slate-50 rounded-2xl text-center text-3xl outline-none border-2 border-slate-100 focus:border-indigo-200 transition-all" />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Name_Tag</span>
                    <input value={editingItem?.name || ''} onChange={e => setEditingItem({...editingItem!, name: e.target.value} as any)} placeholder="道具名称..." className="w-full bg-slate-50 p-5 rounded-2xl outline-none border-2 border-slate-100 font-bold focus:border-indigo-200 transition-all" style={{ fontSize: '1em' }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Rarity_Rank</span>
                  <div className="grid grid-cols-4 gap-3">
                     {['C', 'B', 'A', 'S'].map(r => <button key={r} onClick={() => setEditingItem({...editingItem!, rarity: r as any})} className={`py-3 rounded-xl font-black transition-all cursor-pointer ${editingItem?.rarity === r ? 'bg-indigo-500 text-white shadow-lg' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>{r}</button>)}
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Description_Lore</span>
                  <textarea value={editingItem?.desc || ''} onChange={e => setEditingItem({...editingItem!, desc: e.target.value} as any)} placeholder="描述该道具在深渊中的背景逻辑..." className="w-full bg-slate-50 p-6 rounded-[1.8rem] h-28 outline-none border-2 border-slate-100 text-xs font-medium leading-relaxed resize-none focus:border-indigo-200 transition-all shadow-inner" />
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Effect_Instruction</span>
                  <textarea value={editingItem?.effect || ''} onChange={e => setEditingItem({...editingItem!, effect: e.target.value} as any)} placeholder="注入交互后强制生效的干预指令..." className="w-full bg-slate-50 p-6 rounded-[1.8rem] h-28 outline-none border-2 border-slate-100 text-xs font-black italic focus:border-indigo-200 resize-none shadow-inner text-rose-600" />
                </div>
                <button 
                  onClick={() => {
                    if(isAddingItem) setInventory([...inventory, { ...editingItem!, id: `item_${Date.now()}` }]);
                    else if(editingItem) setInventory(inventory.map(i => i.id === editingItem.id ? editingItem : i));
                    setIsAddingItem(false); setEditingItem(null);
                  }} 
                  className="w-full py-6 bg-slate-900 text-white rounded-[2.5rem] font-black uppercase tracking-[0.4em] shadow-2xl flex items-center justify-center gap-4 active:scale-[0.98] transition-all hover:bg-slate-800 cursor-pointer"
                  style={{ fontSize: '0.85em' }}
                >
                  <Save size={20} /> 提交同步请求
                </button>
             </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 0px; }
        .shatter-shard { animation: shatter-explode 0.8s cubic-bezier(0.19, 1, 0.22, 1) forwards; }
        @keyframes shatter-explode {
            0% { transform: translate(0, 0) rotate(0deg) scale(1); opacity: 1; }
            100% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0.5); opacity: 0; }
        }
        
        .glitch-active { animation: glitch-anim 0.2s infinite; }
        @keyframes glitch-anim {
            0% { clip-path: inset(20% 0 80% 0); transform: translate(-2px, 1px); }
            20% { clip-path: inset(60% 0 10% 0); transform: translate(2px, -1px); }
            40% { clip-path: inset(40% 0 50% 0); transform: translate(-2px, 2px); }
            60% { clip-path: inset(80% 0 5% 0); transform: translate(2px, -2px); }
            80% { clip-path: inset(10% 0 70% 0); transform: translate(-1px, 1px); }
            100% { clip-path: inset(30% 0 50% 0); transform: translate(1px, -1px); }
        }
        
        @keyframes flash {
            0%, 100% { opacity: 0; }
            50% { opacity: 1; }
        }
        .animate-flash { animation: flash 0.1s ease-out; }
        .shadow-glow { box-shadow: 0 0 12px currentColor; }
      `}</style>
    </div>
  );
};

export default PrismApp;
