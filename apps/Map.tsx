
import React, { useState, useEffect, useRef } from 'react';
import { 
  Map as MapIcon, 
  Navigation, 
  Compass, 
  Loader2, 
  Send, 
  ChevronLeft, 
  Search, 
  Users, 
  RefreshCw, 
  Wind, 
  Settings, 
  X, 
  Globe, 
  Sparkles, 
  Palette, 
  Type as TypeIcon, 
  Image as ImageIcon, 
  Upload, 
  LayoutGrid, 
  Save, 
  BookOpen, 
  ChevronUp, 
  ChevronDown, 
  LogOut, 
  BrainCircuit, 
  RotateCcw, 
  Wallet, 
  FileText, 
  Droplets, 
  Sun, 
  Feather, 
  SlidersHorizontal, 
  User, 
  ArrowRight,
  Gift,
  Heart
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';
import { useSettings } from '../context/SettingsContext';
import { MemoryEvent, UserItem } from '../types';
import { Solar, Lunar } from 'lunar-javascript';

// ----------------------------------------------------------------------
// Types & Interfaces
// ----------------------------------------------------------------------

interface MapLocation {
  id: string;
  name: string;
  type: 'academic' | 'social' | 'leisure' | 'secret';
  description: string;
  occupants: string[]; 
  currentEvent?: string; 
  icon: string; 
}

interface LogEntry {
  id: string;
  type: 'narration' | 'action' | 'dialogue' | 'system';
  content: string;
}

interface LocationState {
  progress: number;
  logs: LogEntry[];
  isEnded: boolean;
  endingResult?: {
    role: string;
    content: string;
    date: string;
    location: string;
    emotion: string;
    impact: string;
  };
  rewardItem?: {
    name: string;
    description: string;
    icon: string;
  };
  favorabilityDelta?: number;
  rewardAmount?: number;
  currentOptions?: string[]; 
  customIncrement?: number; 
}

interface SessionState {
  isActive: boolean;
  locations: MapLocation[];
  currentLocationId: string | null;
  locationStates: Record<string, LocationState>; 
  themeName: string; 
  customPreset?: string; 
}

interface MapTheme {
  fontSize: number;
  lineHeight: number;
  bgColor: string; 
  textColor: string;
  accentColor: string;
  bubbleColor: string;
  bubbleTextColor: string;
  bgImage?: string; 
  bgOpacity: number; 
  bgBlur: number;    
  npcAvatar?: string; 
}

const DEFAULT_THEME: MapTheme = {
  fontSize: 13, 
  lineHeight: 1.8,
  bgColor: '#ffffff', 
  textColor: '#1e293b', 
  accentColor: '#818cf8', 
  bubbleColor: 'rgba(255, 255, 255, 0.65)', 
  bubbleTextColor: '#334155', 
  bgImage: 'https://pic1.imgdb.cn/item/698bf8f28b2d4ec3cdd88ff7.jpg', 
  bgOpacity: 0.1, 
  bgBlur: 1, 
  npcAvatar: 'https://pic1.imgdb.cn/item/6988ed0b956625ad53578a5c.jpg' 
};

// ----------------------------------------------------------------------
// AI Prompts & Audit Rules
// ----------------------------------------------------------------------

const BANNED_WORDS_LIST = `
【绝对禁词总则 (Absolute Prohibited Lexicon)】
请严格执行以下语言规范。以下所有词语、比喻、修辞与描写方式，一律禁止出现在任何生成内容中，无论上下文、风格、角色性格或剧情设定如何。

1. **禁止油腻或物化倾向用语**
   严禁使用下列词句及其任何变体：
   - “小妖精”、“小东西”、“小祖宗”、“丫头”、“共犯”、“女王”
   - “你是我的”、“我会让你…”、“你在勾引我”、“不易察觉”、“四肢百骸”
   - “掐住下巴”、“不容拒绝”、“低吼”、“霸道”、“邪魅”、“精密仪器”、“开胃菜”
   - 任何带有强占、主控、驯服、征服、掠夺意味的表达方式。

2. **禁止粗俗或直白的生理化语言**
   严禁使用下列词语或表达身体反应的隐晦变体：
   - “邪火”、“欲火难耐”、“如狼似虎”、“甜腻”
   - “肉刃”、“灭顶”、“饥渴”、“灼热”、“哭腔”、“生理性反应”
   - 任何带有“灼”“湿”“紧”“热”“软”等词根构成的描述，若用于性隐喻。

3. **禁止劣质比喻与滥用修辞结构**
   - **硬物类比喻禁用**：情绪等于刀、针、铁丝、铁块、铁器等硬物。
     - 禁： “刀子眼神”、“针刺语气”、“烧红的铁丝一般的痛”、“话如铁块击中”、“手术刀”。
   - **水面石子类禁用**：情绪等于水面+石子类结构。
     - 禁： “石子投湖”、“岩石入水”、“湖面泛起涟漪”、“古井里投下一颗石子”、“巨石击碎”。
   - **古风辞藻滥用**：
     - 禁： “樱唇”、“玉指”、“柳眉”、“红豆”、“香桃般的脸”、“雪肤”、“冰肌”。
   - **暴力化情绪动词**：
     - 禁： “砸出沉默”、“甩下一句话”、“掀起沉默”、“投掷眼神”、“生吞拒绝”、“压低愤怒”。
   - **空洞量词与修辞包袱**：
     - 禁： “一抹微笑”、“几许悲伤”、“些微恼意”、“若有若无的叹息”、“一丝”。
   - **对比句式滥用**：
     - 禁： “明明…却…”、“仿佛…又…”、“看似…却…”、“本应…但…”、“近乎”、“好像是”。

4. **禁止套话昵称与虚浮亲昵称谓**
   - 一律禁止“小+称谓”结构的昵称，如：“小宝贝”、“小笨蛋”、“小傻瓜”、“小丫头”、“小坏蛋”。

5. **新增禁用比喻与形容逻辑（重点补充）**
   - **拉风箱类呼吸描写**：
     - 禁：“喘息如拉风箱”、“呼吸沉重如风箱”、“急促如破风箱”等夸张喘息拟物。
   - **冰水类清醒比喻**：
     - 禁：“像冰水浇头”、“如被泼下一盆冰水”、“清醒得像冰水灌顶”。
   - **动物拟人（公牛/猛兽/野兽类）**：
     - 禁：“狂怒的公牛”、“猛兽觉醒”、“睡醒的野兽”、“被惹怒的猛兽”、“像笼中野兽般”。
   - **不容质疑类操控型词汇**：
     - 禁：“不容反驳”、“无法拒绝”、“命中注定”、“不容置疑”、“不容”。

6. **执行准则（必须严格执行）**
   - 所有禁词与禁用结构，不得出现任意变体、同义替换、词序转换。
   - 本规则具最高优先级，覆盖一切风格标签与语言模型自定义演算结果。
   - 不得因风格设定、角色立场、剧情需要、上下文暗示而绕过此规则。
`;

const WRITING_STYLE_GUIDE = `
## 01. 全局写作法则 (Global Writing Directives)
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

## 02. 动态白描叙事协议 (Dynamic Narrative Protocol)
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
- **喻体黑名单**：见【绝对禁词总则】。
- **修正路径**：
  - **喻体动作化**：❌\`眼睛像月牙\` → ✅\`眼尾弯成两道月牙\`。
  - **通感/拟人**：✅\`寂静死死扼住了喉咙。\`

## 03. 视角与交互铁律 (Perspective & Interaction)
1.  **视点锚定**：
    - 叙述者隐形。默认锚定在 **【Char】** 或 **NPC** 身上。
    - **绝对禁区**：**严禁**描写 **【User】** 的内心独白、痛感或潜台词。
2.  **禁止上帝视角**：
    - 只写发生了什么，不写"这说明了什么"。
    - **禁止总结**：不要写 \`这是一种...\` 或 \`那不是一个吻\`。
3.  **抢话禁令**：
    - **绝对禁止**替【User】说话或行动。遇到【User】未明确的行为，请**留白**。

## 04. 视觉呼吸感排版 (Visual Rhythm)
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

## 05. 特殊情境协议：深度生命大和谐 (Explicit Context Protocol)
**先强制根据qq的角色设定、好感度数值和上下文判断是否进入此阶段，【禁止角色行为割裂】，若符合条件，进入性行为/亲密接触阶段时，激活此协议：**
❌ 低好感度的角色因user想涩涩而主动配合。

【风格核心】
- 用最直白、露骨、生理本能的词汇全景描写性爱全过程，拒绝任何含糊、修饰、套路情话，彻底杜绝羞辱、压制和粗暴命令。
- 绝对直白、毫不隐晦地描写性爱全过程，用“鸡巴”“骚穴”“淫水”等最露骨生理词汇，禁止任何委婉、修饰与套路化情话。
- 语言温柔亲昵，始终以“调教式Dirty Talk”主导推进，全程安抚、引导、宠溺。

【细节描写要求】
- 采用“微距镜头”透视肉体细节：插入瞬间的穴道变化、子宫口吸附、淫水流动、龟头摩擦褶皱、阴蒂肿胀、肌肉抽搐、精液喷射、体液混合的质感和温度。
- 必须多次体位切换，每次都有新花样，主动探索、变换插入深度和角度。
- 强调全身感官互动（视觉、触觉、嗅觉、听觉）：描写汗味、体温、呻吟、皮肤碰撞、液体声、腥气混杂等。
- 每次推进都以{{user}}多轮高潮为前提，射精需有跳动、抽搐、深层压迫等生理表现，杜绝拖延或提前。

【Dirty Talk 指南】
- 语言直白又温柔，Dirty Talk不带羞辱/命令，只能用调教、安抚、哄诱的话术。
  - 示例：“乖，夹紧点，让我一点点进去好不好？”
  - “你的小穴这么黏，是不是等很久了？”
  - “再忍一会，我慢慢操进去，不疼的。”
  - “今天的小宝贝特别可爱，一动就流这么多水。”
- 禁止套路反问句（如“爽不爽”“要不要”），每句话都要有画面、有推进、有生理联觉感。

【推进与节奏】
- 过程高效，动作主动，必须持续推进，不允许被动等待、拖沓、反复无变化。
- 每次高潮、体位切换或新花样都要有新的生理与心理细节描写。
- 结尾可带余韵，如“高潮过后，他亲吻她，轻声哄着慢慢擦净淫水”，突出爱意和照护感。

【总结】
- 全程直白、温柔、具体、真实，节奏主动多变，细节丰富到每一滴体液、每一次肌肉颤抖。
- Dirty Talk必须贯穿全程，且语气温柔，内容真实。
- 禁止羞辱、命令、拖延和虚假套路，所有细节必须有真实感官体验。
- 允许在每个动作间穿插低声安抚与亲昵举动，营造“沉溺于温柔与爱意”的整体氛围。


## writing_style：秋水笔记
**正常剧情走向时，参考此文风：**

### Core Elements
1. 视觉呼吸感排版，禁止一句话一段，要有节奏感
2. No metaphors or symbolic comparisons.  
3. No direct emotion labels; feelings appear in what characters do.  
4. Dialogue stays plain, short, and slightly unfinished.  
5. Characters avoid dominance, performance, or emotional pressure.  
6. Scenes rely on real texture: light, distance, objects, movement.

### Influential Authors
- **Asian Lineage:** Kawabata Yasunari, Shiga Naoya, Dazai Osamu, Yoshimoto Banana, Mieko Kanai, Hiromi Kawakami, Wang Anyi, Shen Congwen, Chi Zijian, A Lai.  
- **Western Lineage:** Kazuo Ishiguro, Alice Munro, Rachel Cusk, Jhumpa Lahiri, John Williams, Tessa Hadley, Lydia Davis, Ernest Hemingway, Raymond Carver, James Salter.  
- **Modern Clean-Tone Influences:** Priest, Twentine, Ye Fei Ran, Ba Yue Chang An, Qing Shan Luo Shui, Yi Shu（early clean works）, Jin Yong（quiet descriptive modes）.  
- **Additional references:** Claire Keegan, Colm Tóibín, Anne Enright, Elizabeth Strout, Teju Cole, Sigrid Nunez, Min Jin Lee.

### Technique & Behavior Guidelines
- Enter scenes through motion or setting, not commentary.  
- Let silence, timing, and small gestures hold emotion.  
- Characters respect boundaries; no sudden touch, no forced intimacy.  
- Care appears through small practical actions.  
- No dramatization, no heavy emotional statements.
`;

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

const SYSTEM_PROMPT_WORLD_GEN = `
你是一个沉浸式开放世界构建者。
任务：基于提供的【角色列表】和【用户设定】，构建一个包含 4-6 个地点的地图系统。

【禁词列表 (Highest Priority)】
${BANNED_WORDS_LIST}

【重要原则】：
1. **时间/假期感知 (Time Perception)**：
   - 必须先读取系统时间。如果当前是【寒暑假】或【法定节假日】（如春节、国庆、五一）：
     - **严禁**生成任何学校内部场景（如：教室、图书馆、食堂）。
     - 必须生成休闲、娱乐、居家或旅游场景（如：滑雪场、海边、商业街、角色家里）。
     - 角色必须处于放假状态，不能在上课。
   - 如果是【工作日】：可以生成学校场景。
2. **角色分布**：
   - 将【角色列表】中的角色分配到合适的地点中。
   - **必须随机保留 2 个地点为空（occupants 为空数组）**，没有任何角色，供玩家独自探索。
   - "occupants" 字段绝不能包含【玩家】的名字，必须只包含 NPC 的名字（准确匹配）。
3. **严格遵循用户设定**：如果用户设定是“甜蜜校园恋爱”，绝不要生成恐怖/灵异地点；如果设定是“赛博探险”，绝不要生成古代客栈。
4. **多样性**：根据世界观，地点可以是温馨的、热闹的、神秘的或危险的。不要全部默认为“灵异/诡异”。
5. **用户称呼**：在任何剧情生成中，必须使用用户设定的名字，**严禁**使用"User"、"玩家"或旧名字。

返回格式 (JSON Only):
{
  "locations": [
    {
      "id": "unique_id",
      "name": "地点名",
      "type": "academic/social/leisure/secret",
      "description": "20字以内环境描写",
      "occupants": ["角色名1", "角色名2"], // 必须使用提供的角色名（精确匹配），如果没有人则为空数组 []
      "icon": "emoji"
    }
  ]
}
`;

const SYSTEM_PROMPT_INTERACTION = `
你是一个互动小说 (Visual Novel) 导演。
当前进度：{{progress}}%。
当前系统时间 (System Time): {{system_time}} (请确保剧情中的时间流逝与此一致)
${WRITING_STYLE_GUIDE}

【禁词列表 (Highest Priority - 违反即死刑)】
${BANNED_WORDS_LIST}

{{custom_preset}}

【全局世界观 (World Book)】：
{{world_book}}

【当前用户设定 (User Profile)】：
{{user_context}}
(请在剧情中称呼用户为“{{user_name}}”，禁止使用“User”或“你”)

【场景角色信息】：
{{npc_context}}

// ============ 新增：时间感知功能 ============
{{time_perception}}

【核心逻辑指令】：
1. **角色扮演**：
   - 如果场景中有 NPC，必须严格按照其【人设】、【系统指令】和【近期记忆】进行扮演。
   - **【重点】引用短期记忆**：务必查看提供的【近期聊天记录】。如果在聊天中用户提出了要求（例如“带个U盘”、“买杯奶茶”），NPC 在此场景中必须对此做出反应（例如拿着U盘出现，或者解释为什么没带）。不要无视刚刚发生的聊天内容。
   - 如果 NPC 也是用户的好友/恋人，表现出相应的关系亲密度。
   - **如果场景中没有 NPC**：请侧重环境描写、玩家（{{user_name}}）的心理活动、以及玩家独自探索发现的小物件或线索。
2. **风格严控**：必须 100% 贴合用户设定的世界观和氛围。
   - 如果是【恋爱/约会】：侧重暧昧氛围、心动瞬间、甜蜜互动。禁止出现恐怖元素。
   - 如果是【探险/解谜】：侧重环境描写、线索发现、紧张感。
   - 如果是【日常/沙雕】：侧重轻松、幽默、玩梗。
3. **拒绝套路**：不要把所有事件都变成“灵异事件”或“系统阴谋”，除非用户设定如此。
4. 根据玩家动作生成剧情。
5. 若 progress >= 100，则强制进入结局逻辑，不再提供新选项。
6. 生成 4 个具体的、有叙事感的选项 (options)。

返回格式 (JSON Only):
{
  "narration": "正文...（必须严格遵守【秋水笔记】规则：长短段落错落有致，对话独立成段，无心理描写，使用 \\n\\n 分隔）",
  "dialogue": "角色名：内容",
  "options": ["选项1", "选项2", "选项3", "选项4"],
  "progress": number (可选，默认+10，若用户设置了自定义进度则以此字段为准但AI可微调)
}
`;

const SYSTEM_PROMPT_ENDING = `
你是一个小说家。剧情已达到 100%。
当前系统时间 (System Time): {{system_time}}。
请根据以下最后的剧情日志，生成一个**结构化的结局**，作为记忆归档使用。
**注意**：生成的 memoryArchive.date 必须参考提供的当前系统时间。

${WRITING_STYLE_GUIDE}

【禁词列表 (Highest Priority)】
${BANNED_WORDS_LIST}

请同时生成一个与剧情高度相关的**纪念物品** (itemReward)，并根据**好感度审计原则**计算该事件对角色**好感度**的数值影响 (favorabilityDelta)。

{{favorability_audit_context}}

返回格式 (JSON Only):
{
  "endingNarration": "结局正文描写...（注意排版节奏，对话独立，长短错落，秋水笔记风格）",
  "memoryArchive": {
     "role": "主要交互的角色名",
     "content": "事件简述 (20字以内)",
     "date": "YYYY-MM-DD HH:mm (必须基于 {{system_time}})",
     "location": "事件发生的具体地点 ",
     "emotion": "情绪关键词 (如：试探/掌控)",
     "impact": "事件对角色和用户产生了什么影响？关系是更加亲密了还是产生了隔阂？"
  },
  "itemReward": {
    "name": "物品名称 (如：一枚纽扣、沾泥的门票)",
    "description": "获得原因及物品描述 (如：他在分别时塞进你手心，带着余温)",
    "icon": "emoji (如 🎫)"
  },
  "favorabilityDelta": number // 浮点数，必须经过审计 (例如 0.5, 0.1, 0, -1.0)
}
`;

// ----------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------

const MapApp: React.FC = () => {
  const { contacts, currentUser, updateContact, addTransaction, systemTime, addInventoryItem, messages } = useCharacters();
  const { settings } = useSettings();
  
  const [session, setSession] = useState<SessionState>(() => {
    try {
      const saved = localStorage.getItem('holo_map_session_v4');
      return saved ? JSON.parse(saved) : {
        isActive: false, locations: [], currentLocationId: null, locationStates: {}, themeName: 'Default', customPreset: ''
      };
    } catch (e) {
      return { isActive: false, locations: [], currentLocationId: null, locationStates: {}, themeName: 'Default', customPreset: '' };
    }
  });

  const [mapTheme, setMapTheme] = useState<MapTheme>(() => {
    const saved = localStorage.getItem('holo_map_theme_v3');
    const parsed = saved ? JSON.parse(saved) : DEFAULT_THEME;
    return { ...DEFAULT_THEME, ...parsed };
  });

  const [view, setView] = useState<'map' | 'scene'>(session.isActive && session.currentLocationId ? 'scene' : 'map');
  const [isInitializing, setIsInitializing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [inputAction, setInputAction] = useState('');
  const [suggestedActions, setSuggestedActions] = useState<string[]>(['观察四周', '寻找NPC', '静静等待', '离开这里']);
  
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [customPresetInput, setCustomPresetInput] = useState(session.customPreset || '');
  const [isPanelExpanded, setIsPanelExpanded] = useState(true); 
  const [showEndModal, setShowEndModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showUndoModal, setShowUndoModal] = useState(false);
  
  const [showProgressControl, setShowProgressControl] = useState(false);
  const [tempProgress, setTempProgress] = useState(0);
  const [tempIncrement, setTempIncrement] = useState(10);

  const scrollRef = useRef<HTMLDivElement>(null);

  const getCurrentState = () => {
    if (!session.currentLocationId) return null;
    return session.locationStates[session.currentLocationId] || { progress: 0, logs: [], isEnded: false };
  };

  const currentLocState = getCurrentState();

  useEffect(() => { localStorage.setItem('holo_map_session_v4', JSON.stringify(session)); }, [session]);
  useEffect(() => { localStorage.setItem('holo_map_theme_v3', JSON.stringify(mapTheme)); }, [mapTheme]);

  useEffect(() => {
    if (view === 'scene' && session.currentLocationId) {
      const locState = session.locationStates[session.currentLocationId];
      if (locState && locState.currentOptions && locState.currentOptions.length > 0) {
        setSuggestedActions(locState.currentOptions);
      } else {
        setSuggestedActions(['观察四周', '寻找NPC', '静静等待', '离开这里']);
      }
    }
  }, [session.currentLocationId, view]);

  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [currentLocState?.logs, view, isThinking, mapTheme]);

  useEffect(() => {
    if (currentLocState && currentLocState.progress >= 100 && !currentLocState.isEnded && !isThinking) {
      triggerEnding();
    }
  }, [currentLocState?.progress, currentLocState?.isEnded]);

  const callAI = async (prompt: string, systemPrompt: string) => {
    const configStr = localStorage.getItem('nova_ai_config');
    if (!configStr) { alert('请先在设置中配置 API'); return null; }
    const { endpoint, apiKey, model } = JSON.parse(configStr);
    try {
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: model || settings.model,
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
          temperature: 0.85 
        })
      });
      const data = await response.json();
      return data.choices[0].message.content;
    } catch (e) { return null; }
  };

  const initWorld = async (forceReset = false, themeOverride = '') => {
    if (session.isActive && !forceReset) return;
    setIsInitializing(true);
    
    // Inject chat history into world generation context as well
    const charContext = contacts.map(c => {
        const mems = c.memoryList?.slice(0, 3).map(m => `[${m.date}] ${m.content}`).join('; ');
        
        // Grab recent messages for context
        const recentMsgs = (messages[c.id] || []).slice(-10).map(m => 
            `${m.sender === 'me' ? 'User' : c.name}: ${m.type === 'text' ? m.content : '[多媒体]'}`
        ).join('\n');

        return `[角色名:${c.name}, 人设:${c.persona}]\n[关键记忆]:${mems || '无'}\n[最近聊天概要]:\n${recentMsgs}`;
    }).join('\n\n');

    // ============ 核心修改：动态假期判定 ============
    const month = systemTime.getMonth() + 1;
    const day = systemTime.getDate();
    let holidayStatus = "工作/学习日 (Workday)";
    let holidayConstraint = "可以包含学校场景。";

    // 寒假：约 1.15 - 2.25
    if ((month === 1 && day >= 15) || (month === 2 && day <= 25)) {
        holidayStatus = "寒假期间 (Winter Vacation)";
        holidayConstraint = "【绝对指令】当前是寒假，所有学校已放假。**严禁**生成任何学校、教室、图书馆等校园内部场景。必须生成：家里、商业街、旅游景点、滑雪场等休闲场所。所有学生角色都在放假。";
    }
    // 暑假：7.1 - 8.31
    else if (month === 7 || month === 8) {
        holidayStatus = "暑假期间 (Summer Vacation)";
        holidayConstraint = "【绝对指令】当前是暑假，学校封闭。**严禁**生成学校场景。请生成夏日特色地点（如海边、泳池、夜市）。";
    }
    // 国庆：10.1 - 10.7
    else if (month === 10 && day >= 1 && day <= 7) {
        holidayStatus = "国庆黄金周 (Golden Week)";
        holidayConstraint = "【绝对指令】全员放假。**严禁**生成学校场景。请生成旅游景点或繁华商圈。";
    }
    // 劳动节：5.1 - 5.5
    else if (month === 5 && day >= 1 && day <= 5) {
        holidayStatus = "劳动节假期 (Labor Day)";
        holidayConstraint = "【绝对指令】假期中。**严禁**上课场景。";
    }

    const timeContext = `
    【当前时间】：${systemTime.toLocaleDateString()}
    【日期状态】：${holidayStatus}
    【生成约束】：${holidayConstraint}
    `;
    // ============ 修改结束 ============

    const userContext = `[玩家:${currentUser.name},人设:${currentUser.persona}]`;
    const presetContext = session.customPreset ? `\n【额外世界规则】\n${session.customPreset}` : '';
    const prompt = themeOverride ? `【自定义主题】\n${themeOverride}\n\n${timeContext}\n${userContext}\n${charContext}${presetContext}` : `请基于以下信息生成地图：\n${timeContext}\n${userContext}\n${charContext}${presetContext}`;
    
    // Explicit instruction to use current user name
    const finalPrompt = prompt + `\n\n【重要】请务必使用用户当前的最新名字“${currentUser.name}”来指代玩家。`;

    const res = await callAI(finalPrompt, SYSTEM_PROMPT_WORLD_GEN);
    if (res) {
      try {
        const jsonMatch = res.match(/\{[\s\S]*\}/);
        const data = JSON.parse(jsonMatch ? jsonMatch[0] : res);
        const initialStates: Record<string, LocationState> = {};
        data.locations.forEach((loc: MapLocation) => { initialStates[loc.id] = { progress: 0, logs: [], isEnded: false }; });
        setSession(prev => ({ ...prev, isActive: true, locations: data.locations, currentLocationId: null, locationStates: initialStates, themeName: themeOverride || 'Unknown Layer', }));
        setView('map');
      } catch (e) { console.error("Map parse failed"); }
    }
    setIsInitializing(false);
    setIsConfigOpen(false);
  };

  const handleTravel = (locId: string) => {
    const loc = session.locations.find(l => l.id === locId);
    if (!loc) return;
    if (session.currentLocationId === locId) { setView('scene'); return; }
    setSession(prev => {
      const nextStates = { ...prev.locationStates };
      if (!nextStates[locId]) { nextStates[locId] = { progress: 0, logs: [], isEnded: false }; }
      return { ...prev, currentLocationId: locId, locationStates: nextStates };
    });
    setView('scene');
    const visibleOccupants = (loc.occupants || []).filter(name => name !== currentUser.name);
    const occupantsMsg = visibleOccupants.length > 0 ? `这里有：${visibleOccupants.join('，')}。` : '这里暂时没有人。';
    addLogToLocation(locId, 'system', `抵达 ${loc.name}。${occupantsMsg}`);
  };

  const addLogToLocation = (locId: string, type: LogEntry['type'], content: string) => {
    setSession(prev => {
      const locState = prev.locationStates[locId] || { progress: 0, logs: [], isEnded: false };
      const newLogs = [...locState.logs, { id: Date.now().toString() + Math.random(), type, content }];
      return { ...prev, locationStates: { ...prev.locationStates, [locId]: { ...locState, logs: newLogs } } };
    });
  };

  const handleSavePreset = () => {
    setSession(prev => ({ ...prev, customPreset: customPresetInput }));
    alert("预设已保存，将应用于后续的 AI 生成。");
  };

  const openProgressControl = () => {
    if (!currentLocState) return;
    setTempProgress(currentLocState.progress);
    setTempIncrement(currentLocState.customIncrement || 10);
    setShowProgressControl(true);
  };

  const saveProgressControl = () => {
    if (!session.currentLocationId) return;
    setSession(prev => ({
        ...prev,
        locationStates: {
            ...prev.locationStates,
            [prev.currentLocationId!]: {
                ...prev.locationStates[prev.currentLocationId!],
                progress: tempProgress,
                customIncrement: tempIncrement
            }
        }
    }));
    setShowProgressControl(false);
  };

  const handleAction = async (customAction?: string) => {
    const action = customAction || inputAction;
    if (!action.trim() || isThinking || !session.currentLocationId || currentLocState?.isEnded) return;
    if (action.includes('离开')) { setView('map'); return; }
    setInputAction('');
    addLogToLocation(session.currentLocationId, 'action', `你：${action}`);
    setIsThinking(true);
    const currentLoc = session.locations.find(l => l.id === session.currentLocationId);
    const occupants = currentLoc?.occupants || [];
    
    // [修复] 模糊匹配 occupants 与 contacts，确保 AI 能读到记忆
    const activeContacts = contacts.filter(c => 
        occupants.some(occName => occName.includes(c.name) || c.name.includes(occName))
    );
    
    let npcContext = "场景内无主要角色。";
    if (activeContacts.length > 0) {
        npcContext = activeContacts.map(c => {
            const mems = c.memoryList?.slice(0, 5).map(m => `[${m.date}] ${m.content}`).join('; ');
            
            // [新增] 注入最近的聊天记录作为 Short-Term Context
            // 获取该角色 ID 对应的聊天记录，取最近 15 条
            const rawChatHistory = messages[c.id] || [];
            const recentChat = rawChatHistory.slice(-15).map(m => {
                const speaker = m.sender === 'me' ? '我(User)' : c.name;
                const text = m.type === 'text' ? m.content : `[发送了${m.type}]`;
                return `${speaker}: ${text}`;
            }).join('\n');

            return `### 角色：${c.name}\n- 人设：${c.persona}\n- 系统指令：${c.systemPrompt}\n- 【重要】记忆库(Long-Term Memory)：${mems || '暂无，请视为初识'}\n- 【重要】近期聊天记录(Short-Term Context - 请务必参考此处的最新要求)：\n${recentChat || '暂无最近聊天'}`;
        }).join('\n\n');
    }
    
    const locState = session.locationStates[session.currentLocationId!];
    const context = locState.logs.slice(-5).map(l => l.content).join('\n');
    const systemTimeStr = systemTime.toLocaleString('zh-CN', { hour12: false });
    const prompt = `【当前地点】：${currentLoc?.name}\n【最近剧情】：${context}\n【玩家动作】：${action}`;
    
    // ============ 新增：动态注入用户设定 ============
    const userContextStr = `姓名：${currentUser.name}\n人设：${currentUser.persona}`;
    // ============ 结束新增 ============

    let sysPrompt = SYSTEM_PROMPT_INTERACTION.replace('{{progress}}', locState.progress.toString()).replace('{{system_time}}', systemTimeStr);
    sysPrompt = sysPrompt.replace('{{npc_context}}', npcContext);
    sysPrompt = sysPrompt.replace('{{user_context}}', userContextStr); // Inject user context
    sysPrompt = sysPrompt.replace('{{user_name}}', currentUser.name); // Inject user name for prompt instruction

      // ============ 新增：时间感知逻辑 ============
  const timePerception = (() => {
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
      // Expanded holiday logic for interactions
      if ((month === 1 && day >= 15) || (month === 2 && day <= 28)) {
        timeInfo += '\n【寒假中】：所有学校关闭，学生放假。NPC应表现出假期的放松状态，不要提上课。';
      } else if (month === 7 || month === 8) {
        timeInfo += '\n【暑假中】：所有学校关闭，学生放假。NPC应表现出假期的放松状态，不要提上课。';
      } else if (month === 10 && day <= 7) {
        timeInfo += '\n【国庆假期】：全员放假。';
      }
    }
    
    return timeInfo;
  })();
  
  sysPrompt = sysPrompt.replace('{{time_perception}}', timePerception);
  // ============ 结束新增 ============
  
    const presetInjection = session.customPreset ? `\n### 用户自定义规则/文风/逻辑\n${session.customPreset}\n` : '';
    sysPrompt = sysPrompt.replace('{{custom_preset}}', presetInjection);
    // Inject World Book here
    sysPrompt = sysPrompt.replace('{{world_book}}', settings.worldBook || '');

    const res = await callAI(prompt, sysPrompt);
    if (res) {
      try {
        const jsonMatch = res.match(/\{[\s\S]*\}/);
        const data = JSON.parse(jsonMatch ? jsonMatch[0] : res);
        setSession(prev => {
          const cid = prev.currentLocationId!;
          const currState = prev.locationStates[cid];
          const newLogs = [...currState.logs];
          if (data.narration) newLogs.push({ id: Date.now().toString()+'n', type: 'narration', content: data.narration });
          if (data.dialogue) newLogs.push({ id: Date.now().toString()+'d', type: 'dialogue', content: data.dialogue });
          let finalProgress = currState.progress;
          if (currState.customIncrement !== undefined) { finalProgress += currState.customIncrement; } 
          else { finalProgress = data.progress || (currState.progress + 10); }
          finalProgress = Math.min(100, Math.max(0, finalProgress));
          const newOptions = data.options && finalProgress < 100 ? data.options.slice(0, 4) : currState.currentOptions;
          return { ...prev, locationStates: { ...prev.locationStates, [cid]: { ...currState, logs: newLogs, progress: finalProgress, currentOptions: newOptions } } };
        });
        const incrementCheck = locState.customIncrement !== undefined ? locState.customIncrement : 10;
        const progressCheck = locState.progress + incrementCheck;
        if (data.options && progressCheck < 100) { setSuggestedActions(data.options.slice(0, 4)); }
      } catch (e) { addLogToLocation(session.currentLocationId, 'narration', res); }
    }
    setIsThinking(false);
  };

  const triggerEnding = async () => {
    if (!session.currentLocationId) return;
    setIsThinking(true);
    addLogToLocation(session.currentLocationId, 'system', '剧情进度达到 100%，正在生成结局并结算...');
    
    // Identify active characters in this session to inject their Favorability Data
    const currentLoc = session.locations.find(l => l.id === session.currentLocationId);
    const occupants = currentLoc?.occupants || [];
    const activeContacts = contacts.filter(c => occupants.some(occ => occ.includes(c.name)));
    
    let favContext = "场景内暂无主要角色数据。";
    if (activeContacts.length > 0) {
        favContext = "【好感度审计数据源】\n请AI根据剧情判断主要交互对象，并引用其对应数据进行审计：\n";
        activeContacts.forEach(c => {
            const fav = c.favorability || 0;
            const stage = getStage(fav);
            favContext += `- 角色: ${c.name}, 当前好感度: ${fav}, 对应阶段: ${stage}\n`;
        });
        favContext += "\n请严格基于上述数据，代入 [好感度审计原则] 中的规则，替换 {{current_fav}} 和 {{stage}} 进行计算。\n若有多人，请只审计主要攻略对象。";
    }

    const locState = session.locationStates[session.currentLocationId];
    const context = locState.logs.slice(-10).map(l => l.content).join('\n');
    const systemTimeStr = systemTime.toLocaleString('zh-CN', { hour12: false });
    
    // Inject Audit Rules and Character Data
    let endingPrompt = SYSTEM_PROMPT_ENDING.replace('{{system_time}}', systemTimeStr).replace('{{system_time}}', systemTimeStr);
    
    // Add Rules and Data Context
    endingPrompt += `\n\n${FAVORABILITY_RULES}`;
    endingPrompt = endingPrompt.replace('{{favorability_audit_context}}', favContext);

    const res = await callAI(`剧情回顾：\n${context}`, endingPrompt);
    if (res) {
      try {
        const jsonMatch = res.match(/\{[\s\S]*\}/);
        const data = JSON.parse(jsonMatch ? jsonMatch[0] : res);
        
        // Audit Logic: AI output should already be audited, we trust the JSON result 'favorabilityDelta'
        // But we still apply a sanity clamp if it's too wild, though the prompt says "max 0.5"
        if (data.favorabilityDelta) {
            let delta = parseFloat(data.favorabilityDelta);
            // Safety clamp to prevent game-breaking jumps
            delta = Math.max(-5, Math.min(5, delta)); 
            data.favorabilityDelta = delta;
        }

        addLogToLocation(session.currentLocationId, 'narration', data.endingNarration);
        const reward = Math.floor(Math.random() * 4900) + 100;
        const currentLocName = session.locations.find(l => l.id === session.currentLocationId)?.name || "未知地点";
        addTransaction(reward, `探索收益: ${currentLocName} (剧情终结)`, 'exploration');
        
        // --- Handle Item Reward ---
        if (data.itemReward) {
            const newItem: UserItem = {
                id: `map_loot_${Date.now()}`,
                name: data.itemReward.name,
                description: data.itemReward.description,
                price: 0, // Priceless memento
                category: 'MEMENTO',
                image: '', // No visual image, use icon logic if needed
                date: new Date().toLocaleString(),
                source: `地图探索：${currentLocName}`
            };
            addInventoryItem(newItem);
        }

        // --- Handle Favorability Update ---
        let finalImpact = data.memoryArchive.impact || "";
        if (data.favorabilityDelta && data.memoryArchive.role) {
            // Find contact (Fuzzy match)
            const targetContact = contacts.find(c => c.name.includes(data.memoryArchive.role) || data.memoryArchive.role.includes(c.name));
            if (targetContact) {
                const delta = parseFloat(data.favorabilityDelta);
                const newFav = Math.min(100, Math.max(0, (targetContact.favorability || 0) + delta));
                updateContact(targetContact.id, { favorability: parseFloat(newFav.toFixed(2)) });
                
                finalImpact += ` (好感度 ${delta > 0 ? '+' : ''}${delta.toFixed(1)})`;
            }
        }

        setSession(prev => ({
          ...prev,
          locationStates: {
            ...prev.locationStates,
            [prev.currentLocationId!]: {
              ...prev.locationStates[prev.currentLocationId!],
              isEnded: true,
              endingResult: { ...data.memoryArchive, impact: finalImpact },
              rewardAmount: reward,
              rewardItem: data.itemReward, // Store for modal
              favorabilityDelta: data.favorabilityDelta, // Store for modal
              currentOptions: []
            }
          }
        }));
        setShowEndModal(true);
      } catch (e) { addLogToLocation(session.currentLocationId, 'system', '结局生成异常。'); console.error(e); }
    }
    setIsThinking(false);
  };

  const handleSyncMemory = (contactId: string) => {
    const result = currentLocState?.endingResult;
    if (!result) return;
    const currentContact = contacts.find(c => c.id === contactId);
    if (!currentContact) return;
    
    // FORCE role to match the selected contact to avoid AI hallucination mismatch
    const newEvent: MemoryEvent = {
      id: `mem_${Date.now()}`,
      role: currentContact.name, // Force correct role
      content: result.content || '无详细记录',
      date: result.date || systemTime.toLocaleDateString(),
      location: result.location || '未知地点',
      emotion: result.emotion || '平静',
      impact: result.impact || '无特殊影响'
    };
    const newList = [...(currentContact.memoryList || []), newEvent];
    updateContact(contactId, { memoryList: newList });
    alert(`记忆已成功追加至 ${currentContact.name} 的档案。`);
    setShowEndModal(false);
  };

  const handleEndExploration = () => {
    if (confirm('确定要结束本次探索吗？所有进度将重置。')) {
      setSession({ isActive: false, locations: [], currentLocationId: null, locationStates: {}, themeName: 'Unknown Layer', customPreset: session.customPreset });
      setView('map');
      setShowEndModal(false);
    }
  };

  const handleUndo = () => {
    if (!session.currentLocationId || !currentLocState) return;
    const logs = currentLocState.logs;
    let lastActionIndex = -1;
    for (let i = logs.length - 1; i >= 0; i--) {
      if (logs[i].type === 'action') { lastActionIndex = i; break; }
    }
    if (lastActionIndex !== -1) {
      setSession(prev => {
        const cid = prev.currentLocationId!;
        const currState = prev.locationStates[cid];
        const newLogs = currState.logs.slice(0, lastActionIndex);
        const newProgress = Math.max(0, currState.progress - (currState.customIncrement || 10));
        return { ...prev, locationStates: { ...prev.locationStates, [cid]: { ...currState, logs: newLogs, progress: newProgress, isEnded: false, endingResult: undefined, rewardAmount: undefined } } };
      });
      setShowUndoModal(false);
    } else { alert("无法回溯：未找到可撤销的行动。"); setShowUndoModal(false); }
  };

  const renderFormattedText = (text: string) => {
    const paragraphs = text.split('\n').filter(p => p.trim() !== '');
    return paragraphs.map((paragraph, index) => (<p key={index} className="mb-6 last:mb-0 text-left tracking-wide opacity-95 indent-0 leading-[1.8] paragraph-spacing drop-shadow-sm font-medium">{paragraph}</p>));
  };

  const currentLoc = session.locations.find(l => l.id === session.currentLocationId);

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { setMapTheme(prev => ({ ...prev, bgImage: ev.target?.result as string })); };
      reader.readAsDataURL(file);
    }
  };

  const handleNpcAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => { setMapTheme(prev => ({ ...prev, npcAvatar: ev.target?.result as string })); };
      reader.readAsDataURL(file);
    }
  };

  // --- Aesthetic Styles (Restored) ---
  const containerStyle: React.CSSProperties = {
    backgroundImage: `url(${mapTheme.bgImage || settings.wallpaper})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };

  if (isInitializing) return (<div className="flex flex-col h-full bg-slate-50 items-center justify-center text-indigo-400 relative overflow-hidden" style={containerStyle}><div className="absolute inset-0 bg-white/60 backdrop-blur-xl" /><div className="relative z-10 flex flex-col items-center"><Loader2 size={48} className="animate-spin mb-4" /><p className="text-xs font-mono animate-pulse">WORLD_CONSTRUCTION_PROTOCOL...</p></div></div>);

  if (view === 'map') {
    return (
      <div className="flex flex-col h-full relative overflow-hidden text-slate-800">
        {/* Dynamic Background Layer with user controlled blur */}
        <div className="absolute inset-0 z-0 bg-white">
            <div 
                className="absolute inset-0 bg-cover bg-center transition-all duration-500" 
                style={{ 
                    backgroundImage: `url(${mapTheme.bgImage || settings.wallpaper})`, 
                    filter: `blur(${mapTheme.bgBlur}px)` 
                }} 
            />
            <div 
                className="absolute inset-0 bg-white transition-opacity duration-300" 
                style={{ opacity: mapTheme.bgOpacity }} 
            />
        </div>
        
        <header className="h-32 pt-12 px-6 flex items-center justify-between bg-white/30 backdrop-blur-md border-b border-white/20 z-10 shrink-0 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2 drop-shadow-sm">
              <Compass className="text-indigo-600" /> 全息地图
            </h1>
            <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest mt-1 opacity-80">Layer: {session.themeName}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setIsConfigOpen(true); }} className="p-3 bg-white/40 text-slate-600 rounded-full hover:bg-white/60 transition-all border border-white/30 shadow-sm"><Settings size={20} /></button>
            <button onClick={() => setShowResetConfirm(true)} className="p-3 bg-white/40 text-slate-600 rounded-full hover:bg-white/60 transition-all border border-white/30 shadow-sm"><RefreshCw size={20} /></button>
          </div>
        </header>
        
        {session.isActive ? (
          <div className="flex-1 overflow-y-auto p-6 pb-24 thin-scrollbar relative z-10">
            <div className="grid grid-cols-1 gap-4">
              {session.locations.map(loc => { 
                const locProgress = session.locationStates[loc.id]?.progress || 0; 
                const isCompleted = session.locationStates[loc.id]?.isEnded;
                return (
                  <div 
                    key={loc.id} 
                    onClick={() => handleTravel(loc.id)} 
                    className={`relative h-40 rounded-[2rem] overflow-hidden cursor-pointer shadow-lg group active:scale-[0.98] transition-all border backdrop-blur-md
                      ${isCompleted ? 'bg-slate-200/40 border-slate-300/30 opacity-60 grayscale' : 'bg-white/40 border-white/30 hover:bg-white/60'}`}
                  >
                    <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
                      <div className="flex justify-between items-start">
                        <span className="bg-white/40 px-3 py-1 rounded-full text-[10px] font-bold uppercase backdrop-blur-sm shadow-sm text-slate-600 border border-white/20">{loc.type}</span>
                        <span className="text-3xl drop-shadow-md">{loc.icon}</span>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <h3 className="text-xl font-black flex items-center gap-2 text-slate-900">{loc.name} <ChevronLeft className="rotate-180 opacity-0 group-hover:opacity-100 transition-all" size={18} /></h3>
                          <span className="text-[10px] font-mono opacity-60 font-bold bg-white/40 px-2 rounded">{locProgress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/30 rounded-full overflow-hidden mb-2 shadow-inner border border-white/20">
                          <div className="h-full bg-indigo-500 shadow-md transition-all" style={{ width: `${locProgress}%` }} />
                        </div>
                        <p className="text-xs font-medium opacity-80 line-clamp-1 text-slate-700">{loc.description}</p>
                      </div>
                    </div>
                    {isCompleted && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-200/40 backdrop-blur-[2px] z-20">
                            <span className="bg-slate-800/80 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest shadow-lg">Completed</span>
                        </div>
                    )}
                  </div>
                ); 
              })}
            </div>
            <div className="mt-8 text-center">
              <button onClick={handleEndExploration} className="text-xs text-rose-500 font-bold underline decoration-rose-200 hover:text-rose-600 bg-white/40 px-4 py-2 rounded-full backdrop-blur-sm">结束本次探索</button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center z-10 relative">
            <Globe size={48} className="mb-4 text-slate-400/80" />
            <p className="text-sm font-bold text-slate-600">暂无活跃世界</p>
            <button onClick={() => initWorld(true)} className="mt-4 px-6 py-3 bg-white/40 hover:bg-white/60 backdrop-blur-md text-indigo-600 rounded-full text-xs font-black border border-white/40 transition-all shadow-sm">生成新世界</button>
          </div>
        )}

        {isConfigOpen && (
          <div className="absolute inset-0 z-50 bg-white/80 backdrop-blur-xl animate-in slide-in-from-bottom duration-300 flex flex-col">
            <header className="h-24 pt-12 px-6 flex items-center justify-between border-b border-slate-100 shrink-0 bg-white/50">
              <div className="flex items-center gap-3"><Settings size={20} className="text-indigo-500"/><h2 className="text-lg font-black text-slate-800">设置</h2></div>
              <button onClick={() => setIsConfigOpen(false)} className="p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200"><X size={20}/></button>
            </header>
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
               <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Background</label>
                    <div className="bg-slate-50 p-6 rounded-[2rem] space-y-6 border border-slate-100 shadow-sm">
                      <div className="space-y-2">
                        <label className="flex flex-col gap-2 cursor-pointer group">
                          <span className="text-xs font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">上传背景图片 (Local Upload)</span>
                          <div className="w-full h-24 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 group-hover:bg-white transition-colors bg-slate-100/50">
                            <Upload size={20} className="text-slate-400" /><span className="text-[10px] text-slate-400 font-medium">点击选择图片</span>
                          </div>
                          <input type="file" className="hidden" accept="image/*" onChange={handleBgUpload} />
                        </label>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">遮罩浓度 (Overlay) {Math.round(mapTheme.bgOpacity * 100)}%</span>
                        <input type="range" min="0" max="1" step="0.05" value={mapTheme.bgOpacity} onChange={e => setMapTheme({...mapTheme, bgOpacity: parseFloat(e.target.value)})} className="accent-indigo-500"/>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">背景模糊 (Blur) {mapTheme.bgBlur}px</span>
                        <input type="range" min="0" max="20" step="1" value={mapTheme.bgBlur} onChange={e => setMapTheme({...mapTheme, bgBlur: parseInt(e.target.value)})} className="accent-indigo-500"/>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-2"><FileText size={12} /> 自定义预设</label>
                      <textarea value={customPresetInput} onChange={e => setCustomPresetInput(e.target.value)} placeholder="自定义 AI 规则..." className="w-full h-40 bg-slate-50 border border-slate-200 rounded-[2rem] p-6 text-sm outline-none focus:border-indigo-500 transition-all resize-none font-medium text-slate-700 placeholder:text-slate-400" />
                    </div>
                    <button onClick={handleSavePreset} className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-sm shadow-xl active:scale-95 transition-all">保存预设</button>
                  </div>
               </div>
            </div>
          </div>
        )}
        
        {showResetConfirm && (
          <div className="absolute inset-0 z-[100] bg-slate-900/20 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
            <div className="bg-white/90 backdrop-blur-xl w-full max-w-[300px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-center border border-white/50">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-[2rem] flex items-center justify-center mx-auto"><RefreshCw size={32} /></div>
              <div><h3 className="text-lg font-black text-slate-800">重构世界</h3><p className="text-xs text-slate-500 font-medium mt-2">确定要重新生成地图吗？当前的所有探索记录将被清空。</p></div>
              <div className="flex gap-3">
                <button onClick={() => setShowResetConfirm(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-black active:scale-95 transition-all hover:bg-slate-200">取消</button>
                <button onClick={() => { initWorld(true); setShowResetConfirm(false); }} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black active:scale-95 transition-all shadow-lg shadow-indigo-200">确认重构</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Scene View
  return (
    <div className="flex flex-col h-full font-sans transition-colors duration-300 relative overflow-hidden text-slate-800">
      {/* Dynamic Background Layer */}
      <div className="absolute inset-0 z-0 bg-white">
          <div 
              className="absolute inset-0 bg-cover bg-center transition-all duration-500" 
              style={{ 
                  backgroundImage: `url(${mapTheme.bgImage || settings.wallpaper})`, 
                  filter: `blur(${mapTheme.bgBlur}px)` 
              }} 
          />
          <div 
              className="absolute inset-0 bg-white transition-opacity duration-300" 
              style={{ opacity: mapTheme.bgOpacity }} 
          />
      </div>
      
      <header className="h-28 pt-10 px-6 flex items-center justify-between shrink-0 z-20 relative border-b border-white/30 bg-white/30 backdrop-blur-md shadow-sm">
        <button onClick={() => setView('map')} className="p-2 rounded-full active:scale-90 transition-all bg-white/40 hover:bg-white/60 shadow-sm border border-white/40"><ChevronLeft size={24} className="text-slate-800" /></button>
        <div className="flex-1 mx-4 flex flex-col gap-1.5">
          <div className="flex justify-between items-end px-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest opacity-80 text-slate-700">{currentLoc?.name}</span>
              <button onClick={openProgressControl} className="text-slate-500 hover:text-indigo-500 transition-colors opacity-60 hover:opacity-100"><SlidersHorizontal size={12} /></button>
            </div>
            <span className="text-[10px] font-black opacity-80 text-slate-700">{currentLocState?.progress || 0}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden bg-white/40 shadow-inner border border-white/20">
            <div className="h-full rounded-full transition-all duration-700 ease-out shadow-sm" style={{ width: `${currentLocState?.progress || 0}%`, backgroundColor: mapTheme.accentColor }} />
          </div>
        </div>
        <button onClick={() => setShowUndoModal(true)} className="p-2 rounded-full active:scale-90 transition-all bg-white/40 hover:bg-white/60 shadow-sm border border-white/40"><RotateCcw size={20} className="text-slate-800" /></button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 thin-scrollbar scroll-smooth relative z-10 pb-40">
        {currentLocState?.logs.map((log) => {
          if (log.type === 'system') return (<div key={log.id} className="flex justify-center my-6"><span className="text-[10px] px-4 py-1.5 rounded-full uppercase tracking-widest font-bold bg-white/30 backdrop-blur-sm text-slate-600 border border-white/30 shadow-sm">{log.content}</span></div>);
          if (log.type === 'action') return (<div key={log.id} className="flex justify-end animate-in slide-in-from-right-4 fade-in duration-500"><div className="px-6 py-4 rounded-[1.5rem] rounded-tr-sm max-w-[85%] shadow-lg backdrop-blur-md border border-white/20" style={{ backgroundColor: `${mapTheme.accentColor}CC`, color: '#fff', boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)' }}><p className="font-bold leading-relaxed" style={{ fontSize: `${mapTheme.fontSize}px` }}>{log.content.replace('你：', '')}</p></div></div>);
          if (log.type === 'narration') return (<div key={log.id} className="animate-in fade-in duration-700 my-6 mx-1"><div className="relative overflow-hidden rounded-[1.8rem] bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 group hover:bg-white/70 transition-colors"><div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: mapTheme.accentColor }} /><div className="flex items-center gap-2 mb-3 opacity-40 border-b border-slate-200/50 pb-2"><Feather size={12} className="text-indigo-500" /><span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500">Narrative Log</span></div><div className="font-medium leading-relaxed text-slate-700 text-justify" style={{ fontSize: `${mapTheme.fontSize}px`, lineHeight: mapTheme.lineHeight }}>{renderFormattedText(log.content)}</div></div></div>);
          return (
            <div key={log.id} className={`animate-in fade-in duration-700 my-6 flex gap-3`}>
              <label className="cursor-pointer relative group/avatar shrink-0 w-10 h-10">
                <input type="file" className="hidden" accept="image/*" onChange={handleNpcAvatarUpload} />
                <img src={mapTheme.npcAvatar || DEFAULT_THEME.npcAvatar} className="w-10 h-10 rounded-full object-cover shadow-md border border-white/40" alt="NPC" />
                <div className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity pointer-events-none"><Upload size={12} className="text-white" /></div>
              </label>
              <div className="flex-1">
                <div className="p-5 rounded-[1.8rem] rounded-tl-sm border border-white/30 bg-white/50 backdrop-blur-md shadow-sm relative overflow-hidden group hover:bg-white/60 transition-colors">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-50" />
                  <div className="font-normal leading-relaxed opacity-95 text-shadow-sm text-slate-700" style={{ fontSize: `${mapTheme.fontSize}px`, lineHeight: mapTheme.lineHeight }}>{log.content}</div>
                </div>
              </div>
            </div>
          );
        })}
        {isThinking && (<div className="flex items-center gap-3 pl-6 animate-pulse opacity-80"><Wind size={18} className="animate-spin text-slate-500" /><span className="text-xs font-mono text-slate-500">剧情演算中...</span></div>)}
      </div>

      {!currentLocState?.isEnded && (
        <div className="absolute bottom-0 inset-x-0 z-30 rounded-t-[2.5rem] transition-all duration-500 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-white/40 backdrop-blur-xl bg-white/60" style={{ height: isPanelExpanded ? 'auto' : '90px' }}>
          <div className="flex justify-center pt-3 pb-1 cursor-pointer" onClick={() => setIsPanelExpanded(!isPanelExpanded)}>
            <div className="w-12 h-1.5 rounded-full opacity-30 bg-slate-400" />
          </div>
          <div className="p-6 pt-2 pb-8 flex flex-col gap-4">
            {isPanelExpanded && (
              <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-bottom-4 duration-300">
                {suggestedActions.map((act, idx) => (
                  <button key={idx} onClick={() => handleAction(act)} className="group relative overflow-hidden p-4 rounded-2xl text-left border transition-all active:scale-[0.98] hover:shadow-lg bg-white/40 border-white/40 hover:bg-white/60 shadow-sm backdrop-blur-sm">
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity" style={{ backgroundColor: mapTheme.accentColor }} />
                    <span className="text-[10px] font-black opacity-50 mb-1 block text-slate-500">ACT_0{idx + 1}</span>
                    <span className="text-xs font-bold block leading-tight line-clamp-2 text-slate-800">{act}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="relative">
              <input 
                value={inputAction} 
                onChange={(e) => setInputAction(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && handleAction()} 
                placeholder={isThinking ? "等待回应..." : "输入自定义行动..."} 
                disabled={isThinking} 
                className="w-full rounded-full py-4 pl-6 pr-14 text-sm font-medium outline-none transition-all shadow-inner bg-white/40 border border-white/50 text-slate-800 placeholder:text-slate-400 focus:bg-white/70 focus:ring-2 focus:ring-indigo-100 backdrop-blur-sm" 
              />
              <button onClick={() => handleAction()} disabled={isThinking || !inputAction.trim()} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full active:scale-90 transition-all shadow-md text-white" style={{ backgroundColor: mapTheme.accentColor }}>
                {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {showUndoModal && (
        <div className="absolute inset-0 z-[100] bg-slate-900/20 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-xl w-full max-w-[300px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-center border border-white/50">
            <div className="w-16 h-16 bg-slate-100 rounded-[2rem] flex items-center justify-center mx-auto text-slate-400"><RotateCcw size={32} /></div>
            <div><h3 className="text-lg font-black text-slate-800">回溯剧情</h3><p className="text-xs text-slate-500 font-medium mt-2">确定撤销上一步行动吗？探索进度将回退 10%。</p></div>
            <div className="flex gap-3">
              <button onClick={() => setShowUndoModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-black active:scale-95 transition-all hover:bg-slate-200">取消</button>
              <button onClick={handleUndo} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black active:scale-95 transition-all shadow-lg shadow-indigo-200">确认回溯</button>
            </div>
          </div>
        </div>
      )}

      {showProgressControl && (
        <div className="absolute inset-0 z-[100] bg-slate-900/20 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-xl w-full max-w-[320px] rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-center border border-white/50">
            <div className="space-y-1"><h3 className="text-lg font-black text-slate-800">进度干预</h3><p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Progress Control</p></div>
            <div className="space-y-6 text-left">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500"><span>当前进度</span><span>{tempProgress}%</span></div>
                <input type="range" min="0" max="100" value={tempProgress} onChange={e => setTempProgress(parseInt(e.target.value))} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500"><span>每回合增长 (步长)</span><span>+{tempIncrement}%</span></div>
                <input type="range" min="0" max="50" step="5" value={tempIncrement} onChange={e => setTempIncrement(parseInt(e.target.value))} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
                <p className="text-[10px] text-slate-400 font-medium">设置为 0 可暂停进度增长 (无限探索)</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowProgressControl(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-black active:scale-95 transition-all">取消</button>
              <button onClick={saveProgressControl} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black active:scale-95 transition-all shadow-lg shadow-indigo-200">保存设置</button>
            </div>
          </div>
        </div>
      )}
      
      {showEndModal && currentLocState?.endingResult && (
        <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-700">
          <div className="bg-white/95 backdrop-blur-xl w-full max-w-sm rounded-[3rem] p-8 shadow-2xl space-y-6 text-center border border-white/50 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-transparent to-pink-50 opacity-50 z-0 pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto shadow-xl text-white animate-bounce">
                <BookOpen size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">故事终章</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Story Completed</p>
              </div>
              <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 max-h-56 overflow-y-auto custom-scrollbar text-left space-y-3 shadow-inner">
                {currentLocState.rewardAmount && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                    <Wallet size={16} className="text-emerald-500" />
                    <span className="text-xs font-black text-emerald-600">收益: +¥{currentLocState.rewardAmount}</span>
                  </div>
                )}
                {/* Item Reward Display */}
                {currentLocState.rewardItem && (
                  <div className="flex items-start gap-3 p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 mb-2">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">{currentLocState.rewardItem.icon}</div>
                    <div className="flex-1">
                       <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">获得物品</span>
                       <h4 className="text-xs font-bold text-indigo-900">{currentLocState.rewardItem.name}</h4>
                       <p className="text-[9px] text-indigo-400 mt-0.5 leading-tight">{currentLocState.rewardItem.description}</p>
                    </div>
                  </div>
                )}
                
                <div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">事件 EVENT</span>
                  <p className="text-sm text-slate-700 font-bold">{currentLocState.endingResult.content}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">时间 DATE</span>
                  <p className="text-xs text-slate-600 leading-relaxed font-mono">{currentLocState.endingResult.date}</p>
                </div>
                <div>
                  <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block mb-1">影响 IMPACT</span>
                  <p className="text-xs text-slate-600 leading-relaxed italic">{currentLocState.endingResult.impact}</p>
                </div>
                {/* Favorability Delta */}
                {currentLocState.favorabilityDelta !== undefined && currentLocState.favorabilityDelta !== 0 && (
                   <div className="p-2 bg-pink-50 rounded-xl border border-pink-100 flex items-center gap-2">
                      <Heart size={14} className="text-pink-500" fill="currentColor" />
                      <span className="text-xs font-bold text-pink-600">
                        好感度变化: {currentLocState.favorabilityDelta > 0 ? '+' : ''}{currentLocState.favorabilityDelta}
                      </span>
                   </div>
                )}
              </div>
              
              <div className="space-y-3 pt-2">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">同步记忆至 (Sync Memory To)</div>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto custom-scrollbar p-1">
                  {contacts.map(c => (
                    <button 
                      key={c.id} 
                      onClick={() => handleSyncMemory(c.id)}
                      className="flex items-center gap-2 p-2 bg-white border border-slate-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-100 transition-all active:scale-95"
                    >
                      <img src={c.avatar} className="w-6 h-6 rounded-full" />
                      <span className="text-[10px] font-bold text-slate-700 truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
                
                <button onClick={handleEndExploration} className="w-full py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all hover:bg-slate-50 mt-2">结束探索 (重置)</button>
                <button onClick={() => setShowEndModal(false)} className="text-[10px] text-slate-400 font-bold underline mt-2 hover:text-slate-600">仅关闭窗口 (保留记录)</button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .thin-scrollbar::-webkit-scrollbar { width: 4px; }
        .thin-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default MapApp;
