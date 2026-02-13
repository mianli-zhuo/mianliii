
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Gamepad2, RefreshCw, Heart, Trophy, 
  ChevronLeft, Sparkles, Play, Star, 
  LayoutGrid, Zap, Target, MousePointer2,
  Sword, Atom, MoveUp, Timer, Boxes,
  ChevronUp, ChevronDown, ChevronRight,
  Circle, Share2, Users, Pause, UserPlus,
  AlertCircle, BrainCircuit, Terminal, 
  Loader2, ShieldAlert, BookOpen, Map as MapIcon,
  ShoppingBag, Coffee, Ghost, Flame, Rocket,
  Coins, Dice5, Home, Skull, Volume2, Mic2,
  Settings as SettingsIcon, ZapOff, Activity, Radio, Binary,
  Fingerprint, Compass, RotateCcw, Award,
  Zap as ZapIcon, Info, Wand2, Shield,
  CreditCard, TrendingUp, History, Layers,
  Lightbulb, Mouse, Monitor, Cpu, Code2,
  BadgeAlert, BadgeCheck, Gamepad, Trash2,
  Sprout, Hammer, Anchor, Tent, Landmark, Mountain, Waves,
  Bug, Fish, Coffee as CoffeeIcon, Pickaxe, Trees,
  Shovel, Ghost as GhostIcon, FlameKindling, Gem,
  Zap as ActionIcon, MessageCircle, ArrowRight, X, Hand
} from 'lucide-react';
import { useCharacters } from '../context/CharacterContext';

/**
 * ============================================================================
 * ARCADE OS - TITAN KERNEL V20.5 (STABILITY & UX PATCH)
 * ============================================================================
 */

// --- 核心修复：Canvas 圆角矩形全局 Polyfill ---
if (typeof CanvasRenderingContext2D !== 'undefined') {
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x: number, y: number, w: number, h: number, r: number | number[]) {
      if (typeof r === 'number') r = [r];
      const radius = r ? (Array.isArray(r) ? r[0] : r) : 0;
      this.beginPath();
      this.moveTo(x + radius, y);
      this.arcTo(x + w, y, x + w, y + h, radius);
      this.arcTo(x + w, y + h, x, y + h, radius);
      this.arcTo(x, y + h, x, y, radius);
      this.arcTo(x, y, x + w, y, radius);
      this.closePath();
      return this;
    } as any;
  }
}

// 辅助绘图函数 (暴露给 AI 使用)
function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

// --- 升级版 8-bit 音效引擎 ---
const SFX = {
  ctx: null as AudioContext | null,
  init() { 
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) this.ctx = new AudioContextClass();
    } 
  },
  play(type: string) {
    if (!this.ctx) this.init();
    if (this.ctx?.state === 'suspended') this.ctx.resume();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch(type) {
      case 'move': // 轻柔的脚步
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.linearRampToValueAtTime(50, t + 0.05);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.05);
        osc.start(t);
        osc.stop(t + 0.05);
        break;
      case 'action': // UI 确认 / 交互
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.1);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      case 'attack': // 射击 Pew
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(100, t + 0.2);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        osc.start(t);
        osc.stop(t + 0.2);
        break;
      case 'hit': // 击中/受伤
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(50, t + 0.1);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;
      case 'score': // 得分/金币 Ding
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, t);
        osc.frequency.setValueAtTime(1500, t + 0.05);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'upgrade': // 升级 Powerup
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.linearRampToValueAtTime(880, t + 0.1);
        osc.frequency.linearRampToValueAtTime(1760, t + 0.3);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      case 'warp': // 传送
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.linearRampToValueAtTime(800, t + 0.5);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.5);
        osc.start(t);
        osc.stop(t + 0.5);
        break;
      case 'fail': // 失败/死亡
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.linearRampToValueAtTime(50, t + 0.8);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.8);
        osc.start(t);
        osc.stop(t + 0.8);
        break;
      default:
        // Generic beep
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, t);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
    }
  }
};

abstract class MiniGame {
  protected canvas: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  protected width: number;
  protected height: number;
  public isRunning: boolean = true;
  public score: number = 0;
  public gameOver: boolean = false;
  public particles: any[] = [];
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.width = canvas.width;
    this.height = canvas.height;
  }
  abstract update(dt: number, input: any): void;
  abstract draw(): void;
  protected createExp(x: number, y: number, color: string, count = 10) {
    for (let i = 0; i < count; i++) this.particles.push({
      x, y, vx: (Math.random()-0.5)*3, vy: (Math.random()-0.5)*3,
      l: 600, ml: 600, c: color
    });
  }
  protected updateP(dt: number) {
    this.particles = this.particles.filter(p => {
      p.x += p.vx * dt * 0.1; p.y += p.vy * dt * 0.1; p.l -= dt;
      return p.l > 0;
    });
  }
  protected drawP() {
    this.particles.forEach(p => {
      this.ctx.globalAlpha = (p.l / p.ml) * 0.8; this.ctx.fillStyle = p.c;
      this.ctx.beginPath(); this.ctx.arc(p.x, p.y, 1.5, 0, Math.PI*2); this.ctx.fill();
    });
    this.ctx.globalAlpha = 1.0;
  }
  public stop() { this.isRunning = false; }
}

class SocialSimAdventure extends MiniGame {
  public currentZoneId = 'main';
  private player = { x: 170, y: 300, r: 15, xp: 0, level: 1 };
  private dialog: { text: string; speaker: string } | null = null;
  private dialogTimer = 0;
  private frame = 0;
  private activeTarget: any = null;
  private playerImg: HTMLImageElement | null = null;
  private prevKeys = new Set<string>();

  public zones: Record<string, any> = {
    main: { name: '核心主岛', icon: '🌍', bg: '#f9fafb', accent: '#6366f1', objects: [
      { type: 'npc', char: '👑', name: '维度女王', msg: 'Nova 协议已就绪，欢迎回归。', action: 'talk', x: 170, y: 150, hint: '对话' },
      { type: 'warp', char: '🌀', name: '维度裂缝', action: 'warp', x: 280, y: 80, hint: '同步' }
    ]},
    farm: { name: '星光农场', icon: '🌱', bg: '#f0fdf4', accent: '#22c55e', objects: [
      { type: 'npc', char: '👨‍🌾', name: '老约翰', msg: '土地是不会说谎的。', action: 'talk', x: 80, y: 160, hint: '寒暄' },
      { type: 'crop', char: '🟫', name: '待耕地', action: 'plant', x: 220, y: 220, hint: '播种' },
      { type: 'crop', char: '🌽', name: '金玉米', action: 'harvest', x: 120, y: 300, hint: '收获' },
      { type: 'warp', char: '🌀', name: '出口', action: 'warp', x: 300, y: 350, hint: '离开' }
    ]},
    village: { name: '诺瓦村落', icon: '🏡', bg: '#fffaf5', accent: '#f97316', objects: [
      { type: 'npc', char: '🐱', name: '波子', msg: '喵？你在找传送阵吗？就在右上方。', action: 'talk', x: 170, y: 220, hint: '逗弄' },
      { type: 'shop', char: '🏪', name: '补给站', action: 'talk', x: 60, y: 120, hint: '进入' },
      { type: 'warp', char: '🌀', name: '星门', action: 'warp', x: 300, y: 60, hint: '跳转' }
    ]},
    forest: { name: '迷雾林地', icon: '🌲', bg: '#064e3b', accent: '#10b981', objects: [
      { type: 'tree', char: '🌲', name: '古木', action: 'chop', x: 170, y: 180, hint: '采伐' },
      { type: 'warp', char: '🌀', name: '林间缝隙', action: 'warp', x: 50, y: 50, hint: '穿梭' }
    ]},
    dungeon: { name: '遗迹地牢', icon: '💀', bg: '#020617', accent: '#ef4444', objects: [
      { type: 'enemy', char: '💀', name: '守卫', hp: 100, action: 'fight', x: 170, y: 150, hint: '攻击' },
      { type: 'warp', char: '🌀', name: '归还点', action: 'warp', x: 300, y: 380, hint: '撤离' }
    ]},
    temple: { name: '古老神庙', icon: '⛩️', bg: '#450a0a', accent: '#fbbf24', objects: [
      { type: 'npc', char: '🏮', name: '祭司', msg: '愿维度保佑你的灵魂。', action: 'talk', x: 170, y: 160, hint: '祈福' },
      { type: 'warp', char: '🌀', name: '神谕门', action: 'warp', x: 280, y: 300, hint: '降临' }
    ]},
    market: { name: '星光集市', icon: '🛍️', bg: '#faf5ff', accent: '#a855f7', objects: [
      { type: 'stall', char: '🎪', name: '稀有商店', action: 'talk', x: 170, y: 180, hint: '交易' },
      { type: 'warp', char: '🌀', name: '后门', action: 'warp', x: 50, y: 350, hint: '溜走' }
    ]},
    beach: { name: '极光海滩', icon: '🏖️', bg: '#f0f9ff', accent: '#0ea5e9', objects: [
      { type: 'fish', char: '🎣', name: '钓点', action: 'fish', x: 170, y: 340, hint: '垂钓' },
      { type: 'warp', char: '🌀', name: '浪花门', action: 'warp', x: 50, y: 100, hint: '回航' }
    ]},
    mine: { name: '深渊矿山', icon: '⛏️', bg: '#1c1917', accent: '#fb923c', objects: [
      { type: 'ore', char: '💎', name: '核心晶体', action: 'mine', x: 170, y: 180, hint: '采集' },
      { type: 'warp', char: '🌀', name: '升降梯', action: 'warp', x: 300, y: 50, hint: '上升' }
    ]},
    event: { name: '庆典活动', icon: '🎡', bg: '#fff1f2', accent: '#f43f5e', objects: [
      { type: 'npc', char: '🤡', name: '小丑', msg: '嘿！来玩个游戏吗？', action: 'talk', x: 170, y: 200, hint: '参与' },
      { type: 'warp', char: '🌀', name: '庆典出口', action: 'warp', x: 280, y: 100, hint: '结束' }
    ]},
    home: { name: '温馨自宅', icon: '🏠', bg: '#fff7ed', accent: '#ea580c', objects: [
      { type: 'bed', char: '🛏️', name: '床铺', action: 'rest', x: 170, y: 150, hint: '休息' },
      { type: 'warp', char: '🌀', name: '玄关', action: 'warp', x: 60, y: 320, hint: '出门' }
    ]},
    pet: { name: '宠物乐园', icon: '🐾', bg: '#f0fdfa', accent: '#14b8a6', objects: [
      { type: 'npc', char: '🐕', name: '年年', msg: '汪汪！', action: 'talk', x: 170, y: 200, hint: '摸摸' },
      { type: 'warp', char: '🌀', name: '乐园之门', action: 'warp', x: 50, y: 50, hint: '同步' }
    ]}
  };

  constructor(canvas: HTMLCanvasElement, avatarUrl: string) {
    super(canvas);
    this.playerImg = new Image();
    this.playerImg.crossOrigin = "anonymous";
    this.playerImg.src = avatarUrl;
  }

  public setZone(id: string) {
    if (this.zones[id]) {
      this.currentZoneId = id;
      this.player.x = 50; 
      this.player.y = 300; // Reset position to "entrance"
      this.dialog = { speaker: 'SYSTEM', text: `维度桥接成功：已进入 ${this.zones[id].name}` };
      this.dialogTimer = 2000;
      SFX.play('warp');
      this.createExp(this.player.x, this.player.y, '#ffffff', 20);
    }
  }

  update(dt: number, input: any) {
    if (this.gameOver) return;
    this.frame++;

    const speed = (input.keys.has('btnB') ? 0.38 : 0.18) * dt;
    if (input.keys.has('up')) this.player.y -= speed;
    if (input.keys.has('down')) this.player.y += speed;
    if (input.keys.has('left')) this.player.x -= speed;
    if (input.keys.has('right')) this.player.x += speed;

    this.player.x = Math.max(25, Math.min(this.width - 25, this.player.x));
    this.player.y = Math.max(25, Math.min(this.height - 25, this.player.y));

    // 交互扫描
    const zone = this.zones[this.currentZoneId];
    if (!zone) return; // Safety check

    let closest = null;
    let minDist = 60;
    
    if (zone.objects) {
        zone.objects.forEach((obj: any) => {
          const d = Math.hypot(this.player.x - obj.x, this.player.y - obj.y);
          if (d < minDist) { minDist = d; closest = obj; }
        });
    }
    this.activeTarget = closest;

    // A 键边缘触发
    if (input.keys.has('btnA') && !this.prevKeys.has('btnA')) {
      if (this.activeTarget) {
        this.handleAction(this.activeTarget);
        SFX.play('action');
      }
    }
    this.prevKeys = new Set(input.keys);

    if (this.dialogTimer > 0) this.dialogTimer -= dt;
    else this.dialog = null;

    this.updateP(dt);
  }

  private handleAction(obj: any) {
    switch (obj.action) {
      case 'talk': this.dialog = { speaker: obj.name, text: obj.msg }; this.dialogTimer = 4000; this.createExp(obj.x, obj.y, this.zones[this.currentZoneId].accent, 8); break;
      case 'plant': obj.char = '🌱'; obj.name = '成长期'; obj.action = 'wait'; break;
      case 'harvest': obj.char = '🟫'; obj.name = '待耕地'; obj.action = 'plant'; obj.hint = '播种'; this.score += 500; SFX.play('score'); this.createExp(obj.x, obj.y, '#f59e0b', 15); break;
      case 'mine': case 'chop': case 'fish': this.score += 400; this.createExp(obj.x, obj.y, this.zones[this.currentZoneId].accent, 12); SFX.play('score'); break;
      case 'rest': this.dialog = { speaker: '自宅', text: '精神状态已同步至最高频。' }; this.dialogTimer = 2500; this.createExp(this.player.x, this.player.y, '#fff', 30); break;
      case 'fight': obj.hp = (obj.hp || 100) - 25; SFX.play('hit'); this.createExp(obj.x, obj.y, '#ef4444', 10); if (obj.hp <= 0) { obj.char = '🦴'; obj.name = '已摧毁'; obj.action = 'none'; this.score += 1500; } break;
      case 'warp': 
        const ks = Object.keys(this.zones); 
        const idx = ks.indexOf(this.currentZoneId);
        const next = ks[(idx + 1) % ks.length];
        this.setZone(next); 
        break;
    }
  }

  draw() {
    const zone = this.zones[this.currentZoneId];
    if (!zone) return;

    this.ctx.fillStyle = zone.bg; this.ctx.fillRect(0, 0, this.width, this.height);

    // 环境动效：随机粒子
    if (Math.random() < 0.02) this.createExp(Math.random()*this.width, Math.random()*this.height, zone.accent + '20', 1);

    // 网格
    this.ctx.strokeStyle = zone.accent + '12'; this.ctx.lineWidth = 1;
    for(let i=0; i<this.width; i+=40) {
      this.ctx.beginPath(); this.ctx.moveTo(i, 0); this.ctx.lineTo(i, this.height); this.ctx.stroke();
      this.ctx.beginPath(); this.ctx.moveTo(0, i); this.ctx.lineTo(this.width, i); this.ctx.stroke();
    }

    // 物件绘制
    if (zone.objects) {
        zone.objects.forEach((obj: any) => {
          const isTarget = this.activeTarget === obj;
          if (isTarget) {
            const pulse = (this.frame * 2.5) % 35;
            this.ctx.strokeStyle = zone.accent; this.ctx.lineWidth = 2;
            this.ctx.beginPath(); this.ctx.arc(obj.x, obj.y, 28 + pulse, 0, Math.PI*2); this.ctx.stroke();
            this.ctx.fillStyle = zone.accent; 
            
            // Fix: Use custom helper instead of roundRect
            this.ctx.beginPath(); 
            drawRoundRect(this.ctx, obj.x-20, obj.y-70, 40, 18, 9);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#fff'; this.ctx.font = 'bold 9px sans-serif'; this.ctx.textAlign = 'center'; this.ctx.fillText(obj.hint, obj.x, obj.y-58);
          }
          this.ctx.font = obj.action === 'warp' ? '38px serif' : '34px serif';
          this.ctx.textAlign = 'center';
          const bounce = Math.sin(this.frame*0.08 + obj.x)*4;
          this.ctx.fillText(obj.char, obj.x, obj.y + bounce);
          
          this.ctx.fillStyle = 'rgba(15,23,42,0.9)';
          const tw = obj.name.length*6+12; 
          this.ctx.beginPath(); 
          drawRoundRect(this.ctx, obj.x-tw/2, obj.y-32, tw, 14, 4);
          this.ctx.fill();
          
          this.ctx.fillStyle = '#fff'; this.ctx.font = '700 7px sans-serif'; this.ctx.fillText(obj.name, obj.x, obj.y-23);
        });
    }

    // 玩家
    this.ctx.save();
    const glowSize = 12 + Math.sin(this.frame*0.1)*6;
    this.ctx.shadowBlur = glowSize; this.ctx.shadowColor = zone.accent; this.ctx.strokeStyle = '#fff'; this.ctx.lineWidth = 3;
    this.ctx.beginPath(); this.ctx.arc(this.player.x, this.player.y, this.player.r+2, 0, Math.PI*2); this.ctx.stroke();
    this.ctx.beginPath(); this.ctx.arc(this.player.x, this.player.y, this.player.r, 0, Math.PI*2); this.ctx.clip();
    if (this.playerImg?.complete && this.playerImg.naturalWidth > 0) {
        this.ctx.drawImage(this.playerImg, this.player.x-15, this.player.y-15, 30, 30);
    } else { 
        this.ctx.fillStyle = zone.accent; this.ctx.fillRect(this.player.x-15, this.player.y-15, 30, 30); 
    }
    this.ctx.restore();

    if (this.dialog) {
      this.ctx.fillStyle = 'rgba(255,255,255,0.98)'; 
      this.ctx.beginPath(); 
      drawRoundRect(this.ctx, 20, this.height-90, this.width-40, 75, 22);
      this.ctx.fill();
      
      this.ctx.fillStyle = zone.accent; this.ctx.font = 'black 8px monospace'; this.ctx.textAlign = 'left'; this.ctx.fillText(this.dialog.speaker, 40, this.height-68);
      this.ctx.fillStyle = '#334155'; this.ctx.font = '600 12px sans-serif'; this.ctx.fillText(this.dialog.text, 40, this.height-48);
    }
    this.drawP();
  }
}

class NeonSurvivor extends MiniGame {
  private p = { x: 170, y: 210, r: 10, hp: 100, max: 100, lv: 1, xp: 0, nx: 120 };
  private enemies: any[] = [];
  private bullets: any[] = [];
  private spawnT = 0;
  private shootT = 0;

  update(dt: number, input: any) {
    if (this.gameOver) return;
    const s = (input.keys.has('btnB') ? 0.28 : 0.17) * dt;
    if (input.keys.has('up')) this.p.y -= s;
    if (input.keys.has('down')) this.p.y += s;
    if (input.keys.has('left')) this.p.x -= s;
    if (input.keys.has('right')) this.p.x += s;
    this.p.x = Math.max(10, Math.min(330, this.p.x));
    this.p.y = Math.max(10, Math.min(410, this.p.y));

    this.shootT += dt;
    const fireRate = 500 - (this.p.lv * 20);
    if (this.shootT > fireRate && this.enemies.length > 0) {
      const target = this.enemies[0];
      const angle = Math.atan2(target.y - this.p.y, target.x - this.p.x);
      this.bullets.push({ x: this.p.x, y: this.p.y, vx: Math.cos(angle)*0.5, vy: Math.sin(angle)*0.5 });
      this.shootT = 0; SFX.play('attack');
    }

    // 批量子弹更新
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 0 || b.x > 340 || b.y < 0 || b.y > 420) this.bullets.splice(i, 1);
    }

    this.spawnT += dt;
    if (this.spawnT > 900 - this.p.lv * 30) {
      const hp = 50 + this.p.lv * 15;
      this.enemies.push({ x: Math.random()*340, y: -20, hp: hp, maxHp: hp, s: 0.06 + Math.random()*0.04 });
      this.spawnT = 0;
    }

    // 敌人更新
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const angle = Math.atan2(this.p.y - e.y, this.p.x - e.x);
      e.x += Math.cos(angle)*e.s*dt; e.y += Math.sin(angle)*e.s*dt;
      
      // 碰撞优化
      for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
        const b = this.bullets[bi];
        if (Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 15) {
          e.hp -= 25; this.bullets.splice(bi, 1); this.createExp(e.x, e.y, '#f43f5e', 4);
          if (e.hp <= 0) { 
            this.enemies.splice(i, 1); this.score += 50; this.p.xp += 20; SFX.play('score');
            if (this.p.xp >= this.p.nx) { 
              this.p.lv++; this.p.xp = 0; this.p.nx += 80; this.p.hp = Math.min(this.p.max, this.p.hp + 30);
              SFX.play('upgrade');
            }
            break;
          }
        }
      }

      if (e && Math.hypot(e.x-this.p.x, e.y-this.p.y) < 18) {
        this.p.hp -= 0.12 * dt; if (Math.random()<0.06) SFX.play('hit');
        if (this.p.hp <= 0) { this.gameOver = true; SFX.play('fail'); }
      }
    }
    this.updateP(dt);
  }

  draw() {
    this.ctx.fillStyle = '#0f172a'; this.ctx.fillRect(0, 0, 340, 420);
    this.drawP();
    
    this.ctx.font = '24px serif';
    this.enemies.forEach(e => {
      this.ctx.fillText('👾', e.x-12, e.y+12);
      // 小怪血条绘制
      this.ctx.fillStyle = 'rgba(244, 63, 94, 0.4)';
      this.ctx.fillRect(e.x-10, e.y-18, 20, 3);
      this.ctx.fillStyle = '#10b981';
      this.ctx.fillRect(e.x-10, e.y-18, (e.hp/e.maxHp)*20, 3);
    });

    this.bullets.forEach(b => { this.ctx.fillStyle='#fde047'; this.ctx.beginPath(); this.ctx.arc(b.x, b.y, 3, 0, Math.PI*2); this.ctx.fill(); });
    this.ctx.fillText('🛡️', this.p.x-14, this.p.y+14);
    
    // UI
    this.ctx.fillStyle='rgba(30, 41, 59, 0.8)'; 
    drawRoundRect(this.ctx, 10, 10, 120, 20, 10);
    this.ctx.fill();
    
    this.ctx.fillStyle='#10b981'; this.ctx.fillRect(15, 18, (this.p.hp/this.p.max)*110, 4);
    this.ctx.fillStyle='white'; this.ctx.font='black 10px monospace'; this.ctx.fillText(`LV.${this.p.lv} SCORE:${this.score}`, 140, 23);
  }
}

class MonopolyElite extends MiniGame {
  private tiles: any[] = [];
  private player = { pos: 0, animPos: 0, money: 2500, targetPos: 0, isMoving: false };
  private dice = 1;
  private isRolling = false;
  private rollT = 0;
  private logs: string[] = ["维度协议载入成功..."];
  private friendNames: string[];

  constructor(canvas: HTMLCanvasElement, friends: string[]) {
    super(canvas);
    this.friendNames = friends.length > 0 ? friends : ["季衔厌", "江熠然", "路人A"];
    for(let i=0; i<16; i++) {
      let type = 'prop';
      if(i===0) type='start';
      else if(i%4===0) type='fate';
      this.tiles.push({ id: i, type, owner: null, lv: 0, price: 200 + i*60, rent: 100 + i*25 });
    }
  }

  update(dt: number, input: any) {
    if (this.gameOver) return;
    if (this.isRolling) {
      this.rollT += dt; if (this.rollT % 60 < 10) SFX.play('dice');
      this.dice = Math.floor(Math.random()*6)+1;
      if (this.rollT > 1000) { this.isRolling = false; this.rollT = 0; this.startMove(this.dice); }
    }
    if (this.player.isMoving) {
      const diff = this.player.targetPos - this.player.animPos;
      if (Math.abs(diff) < 0.04) {
        this.player.animPos = this.player.targetPos; this.player.isMoving = false;
        this.player.pos = Math.round(this.player.animPos) % 16; this.onLand(this.player.pos);
      } else {
        this.player.animPos += diff * 0.15; if (Math.random()<0.1) SFX.play('move');
      }
    }
    if (input.keys.has('btnA') && !this.isRolling && !this.player.isMoving) { this.isRolling = true; }
    this.score = this.player.money;
  }

  private startMove(steps: number) { this.player.targetPos = this.player.animPos + steps; this.player.isMoving = true; }

  private onLand(idx: number) {
    const t = this.tiles[idx];
    if (t.type === 'start') { this.player.money += 800; this.addLog("核心节点补给 +800"); SFX.play('score'); }
    else if (t.type === 'prop') {
      if (!t.owner) {
        if (this.player.money >= t.price) { this.player.money -= t.price; t.owner = 'me'; this.addLog(`同步区块 Node_${idx}，支出 ${t.price}`); SFX.play('buy'); }
      } else if (t.owner === 'me') {
        const cost = Math.floor(t.price * 0.6);
        if (this.player.money >= cost && t.lv < 3) { this.player.money -= cost; t.lv++; this.addLog(`Node_${idx} 演进至 Lv.${t.lv}`); SFX.play('upgrade'); }
      } else {
        const r = Math.floor(t.rent * (1 + t.lv*1.2)); this.player.money -= r; this.addLog(`向 ${t.owner} 支付租金 ${r}`); SFX.play('hit');
      }
    } else if (t.type === 'fate') {
      if (Math.random()>0.5) { this.player.money += 1000; this.addLog("捕获虚空溢出 +1000"); SFX.play('score'); }
      else { this.player.money -= 600; this.addLog("数据污染，资产 -600"); SFX.play('hit'); }
    }
    
    // NPC 资产自动占领 (保持互动强度)
    if (Math.random() < 0.2) {
      const free = this.tiles.filter(v => v.type==='prop' && !v.owner);
      if (free.length > 0) {
        const target = free[Math.floor(Math.random()*free.length)];
        target.owner = this.friendNames[Math.floor(Math.random()*this.friendNames.length)];
      }
    }
    if (this.player.money <= 0) { this.gameOver = true; SFX.play('fail'); }
  }

  private addLog(txt: string) { this.logs.unshift(txt); if(this.logs.length > 5) this.logs.pop(); }

  draw() {
    this.ctx.fillStyle = '#ffffff'; this.ctx.fillRect(0, 0, 340, 420);
    const sz = 65, p = 15;
    this.tiles.forEach((t, i) => {
      let x=0, y=0; if(i<5) { x=i*sz; y=0; } else if(i<9) { x=4*sz; y=(i-4)*sz; } else if(i<13) { x=(12-i)*sz; y=4*sz; } else { x=0; y=(16-i)*sz; }
      this.ctx.strokeStyle='#f1f5f9'; this.ctx.strokeRect(x+p, y+p, sz, sz);
      this.ctx.fillStyle = t.owner === 'me' ? '#e0e7ff' : (t.owner ? '#fee2e2' : '#fff'); this.ctx.fillRect(x+p+1, y+p+1, sz-2, sz-2);
      if(t.owner) {
        this.ctx.fillStyle = t.owner==='me'?'#6366f1':'#f43f5e';
        this.ctx.font='bold 7px sans-serif'; this.ctx.fillText(t.owner==='me'?'MY_NODE':t.owner, x+p+5, y+p+12);
      }
      if(t.lv > 0) { this.ctx.fillStyle='#4f46e5'; for(let j=0; j<t.lv; j++) this.ctx.fillRect(x+p+5+j*8, y+p+sz-10, 5, 5); }
      this.ctx.fillStyle='#94a3b8'; this.ctx.font='8px sans-serif'; this.ctx.fillText(t.type==='start'?'GO':t.type==='fate'?'?':`$${t.price}`, x+p+10, y+p+sz-20);
    });
    let pi = this.player.animPos % 16, px=0, py=0; if(pi<5) { px=pi*sz; py=0; } else if(pi<9) { px=4*sz; py=(pi-4)*sz; } else if(pi<13) { px=(12-pi)*sz; py=4*sz; } else { px=0; py=(16-pi)*sz; }
    this.ctx.font='34px serif'; this.ctx.fillText('🏃', px+p+12, py+p+sz-15);
    this.ctx.fillStyle='#1e293b'; this.ctx.font='black 16px sans-serif'; this.ctx.fillText(`资产: $${this.player.money}`, 100, 160);
    this.ctx.font='10px monospace'; this.ctx.fillStyle='#94a3b8'; this.logs.forEach((l, i) => this.ctx.fillText(l, 80, 190 + i*16));
    this.ctx.fillStyle='#f8fafc'; this.ctx.fillRect(135, 290, 70, 70); this.ctx.fillStyle='#6366f1'; this.ctx.font='bold 44px sans-serif'; this.ctx.fillText(this.dice.toString(), 156, 340);
  }
}

// --- 🌌 AI NEURAL COMPONENT ---
const NeuralBridge: React.FC<{ onDone: (game: any) => void }> = ({ onDone }) => {
  const { contacts } = useCharacters();
  const [step, setStep] = useState(0);
  // 新增功能代码：增强的加载日志，体现多种游戏类型
  const logs = ["接入以太网络...", "加载命运塔罗...", "构建商业模型...", "同步恋爱频率...", "生成随机关卡...", "游戏生成完毕"];
  useEffect(() => {
    const timer = setInterval(() => setStep(s => {
      if (s >= logs.length - 1) { clearInterval(timer); handleRealAI(); return s; }
      return s + 1;
    }), 800);
    return () => clearInterval(timer);
  }, []);
  const handleRealAI = async () => {
    try {
      // FIX 1: Read config from localStorage for AI Key
      const configStr = localStorage.getItem('nova_ai_config');
      if (!configStr) {
        alert("请先在设置中配置 API Key");
        onDone(null); 
        return;
      }
      const { apiKey, model, endpoint } = JSON.parse(configStr);
      
      // Fix: Use fetch instead of GoogleGenAI SDK to respect custom endpoint (proxy)
      if (!apiKey) {
        throw new Error("Missing API Key");
      }
      
      // 新增功能代码：使用自定义分隔符格式替代 JSON，彻底解决格式错误
      const prompt = `
        You are a game generator for a retro game console.
        Write a JavaScript class named \`AIGame\` that extends \`MiniGame\`.

        **Environment:**
        - Canvas size: 340x420.
        - \`this.ctx\`: Canvas 2D context.
        - \`this.width\`, \`this.height\`: dimensions.
        - \`SFX.play(type)\`: 'action', 'score', 'hit', 'fail'.
        - \`input.keys\`: Set containing 'btnA', 'btnB', 'up', 'down', 'left', 'right'.

        **Task:**
        Create a simple, complete game. Choose one genre randomly:
        1. **Dating/Interaction Sim**: Dialogues, choices (A/B), simple affection meter.
        2. **Gacha/Divination**: Press A to pull/predict, show result with visual flair.
        3. **Quiz/Trivia**: Question text, A/B choices.
        4. **Clicker/Sim**: Press A to accumulate resources, auto-upgrade.
        5. **Interactive Story (NSFW/Romance allowed)**: Text adventure with choices.

        **Requirements:**
        1. Class **MUST** be named \`AIGame\`.
        2. **MUST** implement \`constructor(canvas, avatarUrl)\` (accept 2 args!). Call \`super(canvas)\` inside.
        3. **MUST** implement \`update(dt, input)\` and \`draw()\`.
        4. **MUST** fill background in \`draw()\`.
        5. Keep logic simple. No external assets (images). Use \`this.ctx\` to draw text/shapes.
        6. Text rendering: Use \`this.ctx.fillText\`. Handle text wrapping manually or keep sentences short.

        **Output Format (STRICT):**
        DO NOT use markdown code blocks (\`\`\`).
        Use exactly this format:

        ===TITLE===
        (Put Short Title Here)
        ===DESC===
        (Put One sentence description Here)
        ===CODE===
        class AIGame extends MiniGame {
           // ... your full code here ...
        }
        ===END===
      `;
      
      // Using fetch to support proxies/custom endpoints
      const response = await fetch(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || 'gemini-3-pro-preview',
          messages: [
            { role: 'system', content: "You are a Javascript game generator. Output raw text in the specified format. Do NOT use markdown." },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error(`API Request Failed: ${response.status}`);
      const data = await response.json();
      const rawText = data.choices?.[0]?.message?.content || "";
      
      // Robust Parsing using Delimiters
      const titleMatch = rawText.match(/===TITLE===\s*([\s\S]*?)\s*===DESC===/);
      const descMatch = rawText.match(/===DESC===\s*([\s\S]*?)\s*===CODE===/);
      const codeMatch = rawText.match(/===CODE===\s*([\s\S]*?)\s*===END===/);

      if (!codeMatch) {
          console.error("AI Output Format Error:", rawText);
          throw new Error("Failed to parse AI output format.");
      }

      const title = titleMatch ? titleMatch[1].trim() : "New Game";
      const desc = descMatch ? descMatch[1].trim() : "AI Generated";
      let code = codeMatch[1].trim();
      
      // Cleanup markdown if AI ignored instructions
      code = code.replace(/```javascript/g, '').replace(/```/g, '');

      // Inject helper function into dynamic scope if needed, or assume global
      // Wrap in try-catch for eval safety
      try {
          // Pass dependencies explicitly to the evaluated scope
          const DynamicClass = new Function('MiniGame', 'SFX', 'drawRoundRect', `${code}; return AIGame;`)(MiniGame, SFX, drawRoundRect);
          onDone({ id: `ai_${Date.now()}`, title: title, desc: desc, icon: BrainCircuit, color: 'bg-indigo-600', tag: '新增', rating: 5.0, class: DynamicClass });
      } catch (err) {
          console.error("Code Eval Error:", err);
          console.log("Faulty Code:", code);
          throw new Error("Generated code has syntax errors.");
      }
    } catch (e) { 
        console.error(e);
        alert("生成失败，AI 输出的代码有误或网络超时。请重试。");
        onDone(null); 
    }
  };
  return (
    <div className="absolute inset-0 z-[600] bg-slate-950 flex flex-col items-center justify-center p-12 overflow-hidden select-none">
      <div className="absolute inset-0 pixel-noise opacity-15" />
      <BrainCircuit size={80} className="text-indigo-500 mb-12 animate-pulse" />
      <div className="w-48 space-y-4">
        {logs.slice(0, step + 1).map((l, i) => (<p key={i} className="text-[7px] font-black text-white/40 uppercase tracking-widest">{l}</p>))}
      </div>
    </div>
  );
};

// --- 🎮 MAIN COMPONENT ---
const GameCenter: React.FC = () => {
  const { contacts, currentUser } = useCharacters();
  const [view, setView] = useState<'store' | 'playing'>('store');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tab, setTab] = useState<'all' | 'ai'>('all');
  // 新增功能代码：控制地图显示
  const [showMap, setShowMap] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameInstance = useRef<any>(null);
  const inputRef = useRef({ keys: new Set<string>() });

  const CORE_GAMES = useMemo(() => [
    { id: 'social_sim', title: '维度社交模拟', desc: '12分区极致互动，全自动传送门系统。A键同步。', icon: MapIcon, color: 'bg-emerald-500', tag: '主推', rating: 5.0, class: SocialSimAdventure },
    { id: 'survivor', title: '霓虹幸存者', desc: '在像素潮汐中寻找生机。新增怪物血条与多级反馈。', icon: Sword, color: 'bg-indigo-600', tag: '新增', rating: 4.9, class: NeonSurvivor },
    { id: 'monopoly', title: '赛博大富翁', desc: '好友资产对垒。博弈与运气的巅峰协议对决。', icon: Coins, color: 'bg-amber-500', tag: '新增', rating: 4.8, class: MonopolyElite },
  ], []);

  const [games, setGames] = useState(CORE_GAMES);

  const leaderboard = useMemo(() => {
    if (!finalScore) return [];
    // 强制同步手机好友列表
    const board = contacts.map(c => ({
      id: c.id, name: c.name, avatar: c.avatar, 
      score: Math.floor(finalScore * (c.name.includes('季衔厌') ? 1.4 : 0.7 + Math.random() * 0.5))
    }));
    board.push({ id: 'me', name: currentUser.name, avatar: currentUser.avatar, score: finalScore });
    return board.sort((a,b) => b.score - a.score);
  }, [finalScore, contacts, currentUser]);

  const runGame = useCallback(() => {
    if (!canvasRef.current || !activeGameId) return;
    SFX.init();
    
    // Stop previous instance if running
    if (gameInstance.current) {
        gameInstance.current.stop();
        gameInstance.current = null;
    }

    const g = games.find(v => v.id === activeGameId);
    if (!g) return;
    
    // Safety try-catch block for game initialization
    try {
        // Instantiate the game class.
        // NOTE: For AI games, we expect them to handle (canvas, avatarUrl) in constructor.
        // For Monopoly, we pass specific args.
        const inst = g.id === 'monopoly' 
            ? new (g.class as any)(canvasRef.current, contacts.map(c => c.name)) 
            : new (g.class as any)(canvasRef.current, currentUser.avatar);
            
        gameInstance.current = inst;
        setIsPaused(false);
        let last = performance.now();
        const loop = (t: number) => {
          if (!gameInstance.current?.isRunning) return;
          if (!isPaused) { 
              try {
                  inst.update(t - last, inputRef.current); 
                  inst.draw(); 
              } catch(err) {
                  console.error("Game Loop Error:", err);
                  inst.stop(); // Stop loop on error to prevent freezing
              }
          }
          if (inst.gameOver) { setFinalScore(inst.score); inst.stop(); }
          else { last = t; requestAnimationFrame(loop); }
        };
        requestAnimationFrame(loop);
    } catch(e) {
        console.error("Failed to start game:", e);
        alert("游戏启动失败，可能是生成的代码有误。");
        setView('store');
    }
  }, [activeGameId, games, isPaused, contacts, currentUser.avatar]);

  useEffect(() => { 
    if (view === 'playing') {
        // Small delay to ensure canvas is mounted
        const timer = setTimeout(runGame, 100);
        return () => clearTimeout(timer);
    }
    // Fix 3: Cleanup on unmount or view change to prevent stale game instance
    return () => {
      gameInstance.current?.stop();
      gameInstance.current = null;
    }
  }, [view, runGame]);

  const handleInput = (k: string, s: boolean) => { if(s) inputRef.current.keys.add(k); else inputRef.current.keys.delete(k); };

  // AI Game Specific Logic
  const isAIGame = activeGameId?.startsWith('ai_');

  // AI GAME SIMPLE INTERFACE
  if (view === 'playing' && isAIGame) {
      return (
        <div className="h-full flex flex-col bg-slate-900 overflow-hidden relative select-none">
            {/* Minimal Header */}
            <header className="h-20 px-6 flex items-center justify-between z-20 shrink-0 bg-gradient-to-b from-black/50 to-transparent">
                <button onClick={() => setView('store')} className="p-2 bg-white/10 rounded-full text-white/80 active:scale-90 transition-all backdrop-blur-md">
                    <X size={20} />
                </button>
                <div className="flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full backdrop-blur-md border border-white/10">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">AI_CORE_ACTIVE</span>
                </div>
            </header>

            <main 
                className="flex-1 flex flex-col items-center justify-center relative touch-none"
                // Map entire screen tap/click to btnA for simple games
                onPointerDown={() => handleInput('btnA', true)}
                onPointerUp={() => handleInput('btnA', false)}
            >
                <canvas ref={canvasRef} width={340} height={420} className="rounded-[2rem] shadow-2xl bg-slate-800 border border-white/10" />
                
                {/* Touch Hint */}
                <div className="absolute bottom-10 inset-x-0 text-center pointer-events-none opacity-50 animate-pulse">
                    <div className="inline-flex flex-col items-center gap-2">
                        <Hand size={24} className="text-white" />
                        <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Tap to Interact</span>
                    </div>
                </div>

                {gameInstance.current?.gameOver && (
                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center animate-in fade-in p-8 text-center pointer-events-auto">
                        <Trophy size={64} className="text-amber-400 mb-6 animate-bounce" />
                        <h2 className="text-4xl font-black text-white mb-2">{gameInstance.current.score}</h2>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-10">Final Score</p>
                        <div className="flex flex-col gap-4 w-full">
                            <button onClick={() => { setFinalScore(0); runGame(); }} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg active:scale-95 transition-all">Replay Protocol</button>
                            <button onClick={() => setView('store')} className="w-full py-4 bg-white/10 text-slate-400 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 transition-all">Exit Dimension</button>
                        </div>
                    </div>
                )}
            </main>
        </div>
      );
  }

  // STANDARD GAMEBOY INTERFACE (For Presets)
  if (view === 'playing') {
    return (
      <div className="h-full flex flex-col bg-slate-950 overflow-hidden relative select-none">
        <header className="h-24 pt-12 px-8 flex items-center justify-between border-b border-white/5 z-20 shrink-0">
          <button onClick={() => setView('store')} className="p-2 text-white/30 active:scale-90 transition-all"><ChevronLeft size={22} /></button>
          <div className="flex flex-col items-center">
            <span className="text-white/10 text-[7px] font-black uppercase tracking-[0.5em] italic leading-none">Arcade_Terminal</span>
            <h2 className="text-white/60 text-[9px] font-black tracking-widest uppercase mt-1">NUCLEUS_SYNC_ACTIVE</h2>
          </div>
          <button onClick={() => setIsPaused(!isPaused)} className={`p-2 transition-all ${isPaused?'text-indigo-400 scale-110':'text-white/30'}`}><Pause size={18}/></button>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
          
          {/* 新增功能代码：社交模拟游戏的地图传送按钮 */}
          {activeGameId === 'social_sim' && gameInstance.current && (gameInstance.current as any).zones && (
            <>
                <button 
                    onClick={() => setShowMap(!showMap)}
                    className={`absolute right-4 top-4 z-[60] p-3 rounded-full shadow-lg transition-all active:scale-90 border-2 ${showMap ? 'bg-indigo-600 text-white border-white' : 'bg-slate-800/80 text-indigo-400 border-white/10'}`}
                >
                    <MapIcon size={20} />
                </button>
                
                {showMap && (
                    <div className="absolute right-4 top-16 bottom-20 w-16 flex flex-col gap-2 z-[60] overflow-y-auto no-scrollbar pointer-events-auto bg-slate-900/90 backdrop-blur-md p-2 rounded-2xl border border-white/10 animate-in slide-in-from-right-4">
                    {Object.entries((gameInstance.current as SocialSimAdventure).zones).map(([id, z]) => (
                        <button 
                            key={id} 
                            onClick={() => { (gameInstance.current as SocialSimAdventure).setZone(id); setShowMap(false); }} 
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all active:scale-90 border-2 shrink-0 ${gameInstance.current.currentZoneId === id ? 'border-indigo-400 bg-indigo-500/20' : 'border-white/5 bg-slate-800'}`}
                        >
                            {(z as any).icon}
                        </button>
                    ))}
                    </div>
                )}
            </>
          )}

          <canvas ref={canvasRef} width={340} height={420} className="rounded-[3rem] shadow-[0_0_100px_rgba(79,70,229,0.2)] bg-slate-900 border border-white/10" />
          
          {gameInstance.current?.gameOver && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-3xl z-[100] flex flex-col animate-in fade-in duration-700">
               <div className="flex-1 overflow-y-auto custom-scrollbar p-10 pt-20">
                  <header className="text-center mb-10">
                    <Trophy size={48} className="text-amber-400 mx-auto mb-4 animate-bounce" />
                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">协议结算战报</h3>
                  </header>
                  <div className="space-y-3">
                    {leaderboard.map((item, idx) => (
                      <div key={item.id} className={`flex items-center gap-4 p-4 rounded-3xl border transition-all ${item.id === 'me' ? 'bg-indigo-600 border-indigo-400 shadow-xl' : 'bg-white/5 border-white/10'}`}>
                         <span className={`w-6 font-black text-xs ${idx < 3 ? 'text-amber-400 text-lg':'text-white/20'}`}>{idx+1}</span>
                         <img src={item.avatar} className="w-10 h-10 rounded-full border border-white/20" />
                         <span className="flex-1 font-bold text-white/90 text-sm truncate">{item.name}</span>
                         <span className="font-mono font-black text-indigo-300 text-sm tracking-tighter">{item.score.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
               </div>
               <footer className="p-8 grid grid-cols-2 gap-4">
                  <button onClick={() => { setFinalScore(0); runGame(); }} className="py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 transition-all">重新初始化</button>
                  <button onClick={() => setView('store')} className="py-5 bg-white/10 text-white/60 rounded-3xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-all">关闭核心</button>
               </footer>
            </div>
          )}
        </main>

        <div className="w-full px-10 py-10 flex justify-between items-center bg-slate-900/90 backdrop-blur-3xl border-t border-white/5 rounded-t-[4rem] shrink-0">
          <div className="grid grid-cols-3 gap-1 w-32 h-32 place-items-center">
            {/* Proper D-Pad Grid Layout */}
            <div /> 
            <button 
              onMouseDown={()=>handleInput('up',true)} onMouseUp={()=>handleInput('up',false)}
              onTouchStart={(e)=>{e.preventDefault(); handleInput('up',true)}} onTouchEnd={()=>handleInput('up',false)}
              className="w-12 h-12 flex items-center justify-center text-white/20 active:text-indigo-400 bg-white/5 rounded-xl border border-white/10 active:bg-white/10 active:scale-95 transition-all"
            >
              <ChevronUp size={24}/>
            </button>
            <div />
            
            <button 
              onMouseDown={()=>handleInput('left',true)} onMouseUp={()=>handleInput('left',false)}
              onTouchStart={(e)=>{e.preventDefault(); handleInput('left',true)}} onTouchEnd={()=>handleInput('left',false)}
              className="w-12 h-12 flex items-center justify-center text-white/20 active:text-indigo-400 bg-white/5 rounded-xl border border-white/10 active:bg-white/10 active:scale-95 transition-all"
            >
              <ChevronLeft size={24}/>
            </button>
            
            <div className="w-4 h-4 bg-white/10 rounded-full" /> {/* Center pivot visual */}
            
            <button 
              onMouseDown={()=>handleInput('right',true)} onMouseUp={()=>handleInput('right',false)}
              onTouchStart={(e)=>{e.preventDefault(); handleInput('right',true)}} onTouchEnd={()=>handleInput('right',false)}
              className="w-12 h-12 flex items-center justify-center text-white/20 active:text-indigo-400 bg-white/5 rounded-xl border border-white/10 active:bg-white/10 active:scale-95 transition-all"
            >
              <ChevronRight size={24}/>
            </button>
            
            <div />
            <button 
              onMouseDown={()=>handleInput('down',true)} onMouseUp={()=>handleInput('down',false)}
              onTouchStart={(e)=>{e.preventDefault(); handleInput('down',true)}} onTouchEnd={()=>handleInput('down',false)}
              className="w-12 h-12 flex items-center justify-center text-white/20 active:text-indigo-400 bg-white/5 rounded-xl border border-white/10 active:bg-white/10 active:scale-95 transition-all"
            >
              <ChevronDown size={24}/>
            </button>
            <div />
          </div>

          <div className="flex gap-4 items-end pb-2">
             <div className="flex flex-col items-center gap-2">
                <button 
                  onMouseDown={()=>handleInput('btnB',true)} onMouseUp={()=>handleInput('btnB',false)}
                  onTouchStart={(e)=>{e.preventDefault(); handleInput('btnB',true)}} onTouchEnd={()=>handleInput('btnB',false)}
                  className="w-14 h-14 rounded-full bg-rose-500 shadow-lg border-b-4 border-rose-700 text-white font-black text-xl active:scale-95 active:border-b-0 active:translate-y-1 transition-all"
                >B</button>
             </div>
             <div className="flex flex-col items-center gap-2 -translate-y-6">
                <button 
                  onMouseDown={()=>handleInput('btnA',true)} onMouseUp={()=>handleInput('btnA',false)}
                  onTouchStart={(e)=>{e.preventDefault(); handleInput('btnA',true)}} onTouchEnd={()=>handleInput('btnA',false)}
                  className="w-14 h-14 rounded-full bg-indigo-500 shadow-lg border-b-4 border-indigo-700 text-white font-black text-xl active:scale-95 active:border-b-0 active:translate-y-1 transition-all"
                >A</button>
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-slate-50 flex flex-col font-sans overflow-hidden relative">
      {isAIGenerating && <NeuralBridge onDone={(g)=>{ if(g) setGames([g,...games]); setIsAIGenerating(false); setTab('ai'); }} />}
      
      <header className="pt-20 px-10 pb-8 bg-white border-b border-slate-100 shrink-0">
        <div className="flex justify-between items-center mb-8">
          <div className="flex flex-col">
            <span className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.4em] mb-1">Prestige_Arcade</span>
            <h1 className="text-3xl font-black text-slate-800 tracking-tighter italic uppercase">维度终端</h1>
          </div>
          {/* Removed Avatar Image */}
        </div>

        <div className="relative h-56 rounded-[3.5rem] overflow-hidden group shadow-2xl active:scale-[0.98] transition-all cursor-pointer bg-slate-900 p-8 flex flex-col justify-between" onClick={()=>setIsAIGenerating(true)}>
           <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900" />
           <div className="absolute inset-0 pixel-noise opacity-20" />
           <div className="relative z-10 space-y-3">
              <span className="text-[9px] font-black uppercase tracking-[0.4em] text-indigo-400 block">TITAN_AI_SYNC</span>
              <h2 className="text-xl font-black italic tracking-tighter leading-snug uppercase text-white/90 max-w-[80%]">
                基于 API<br/>
                真实重构<br/>
                大规模维度世界
              </h2>
           </div>
           <div className="relative z-10 flex justify-end items-center">
              <button className="bg-indigo-600/90 backdrop-blur-xl px-8 py-3 rounded-full text-white text-[9px] font-black uppercase tracking-[0.2em] border border-white/20 active:scale-90 transition-all flex items-center gap-2 shadow-2xl">
                <BrainCircuit size={16} className="text-indigo-300" /> 
                <span>初始化同步</span>
                <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar pb-36">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
           {['全部核心', '新增'].map((t, i) => (
             <button key={i} onClick={()=>setTab(i===0?'all':'ai' as any)} className={`text-[11px] font-black uppercase tracking-widest whitespace-nowrap pb-2 border-b-2 transition-all ${tab===(i===0?'all':'ai')?'text-indigo-500 border-indigo-500':'text-slate-300 border-transparent'}`}>{t}</button>
           ))}
        </div>
        <div className="grid grid-cols-1 gap-8">
          {games.filter(g => tab==='all' || (tab==='ai' && g.tag==='新增')).map((game) => (
            <div key={game.id} onClick={()=>{ setActiveGameId(game.id); setView('playing'); }} className="flex items-center gap-6 group cursor-pointer active:scale-95 transition-all">
              <div className={`w-20 h-20 rounded-[2.5rem] ${game.color} shadow-xl flex items-center justify-center text-white transition-transform group-hover:scale-110 group-hover:rotate-3`}>
                 <game.icon size={36} strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0 border-b border-slate-100 pb-6">
                <div className="flex justify-between items-start mb-1.5">
                   <h3 className="text-lg font-black text-slate-800 tracking-tight italic uppercase">{game.title}</h3>
                   <div className="flex items-center gap-1 text-[10px] font-black text-amber-500 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-100"><Star size={10} fill="currentColor" /> {game.rating}</div>
                </div>
                <p className="text-[11px] text-slate-400 font-medium line-clamp-1 italic mb-4 pr-4">{game.desc}</p>
                <div className="flex items-center justify-between">
                   <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${game.tag==='新增'?'bg-indigo-500 text-white shadow-lg':'bg-slate-100 text-slate-400'}`}>{game.tag}</span>
                   <button className="bg-slate-900 text-white px-8 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl group-hover:bg-indigo-600 transition-colors">介入维度</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <nav className="h-28 bg-white/90 backdrop-blur-xl border-t border-slate-100 flex items-center justify-around pb-8 shrink-0 z-50">
        <button className="flex flex-col items-center gap-2 text-indigo-500"><LayoutGrid size={26} /><span className="text-[10px] font-black tracking-widest uppercase">商店</span></button>
        <button className="flex flex-col items-center gap-2 text-slate-300"><History size={26} /><span className="text-[10px] font-black tracking-widest uppercase">存档</span></button>
        <button className="flex flex-col items-center gap-2 text-slate-300"><Layers size={26} /><span className="text-[10px] font-black tracking-widest uppercase">重构</span></button>
      </nav>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 0px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .pixel-noise { background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADIAAAAyBAMAAADsEZWCAAAAGFBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAt6pY6AAAAB3RSTlMAAAAAAAAAb6m8fQAAAD5JREFUKM9jYEAARiYGsDAzAwkzM5CwMAMEWBlIWJgBAqwMJCDMAAFWBhIWZoAAKwMJCDNAgJWBBDAzIuE8AQCfSgZ3pWjE9AAAAABJRU5ErkJggg=='); }
      `}</style>
    </div>
  );
};

export default GameCenter;