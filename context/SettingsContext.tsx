
import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../utils/db';

export interface Settings {
  model: string;
  theme: 'macaron' | 'obsidian';
  worldBook: string;
  wallpaper: string;
  wallpaperOpacity: number;
  wallpaperBlur: number;
  font: 'sans' | 'serif' | 'mono' | 'pixel';
  fontSize: number;
  screenEffect: 'none' | 'snow' | 'rain' | 'sakura' | 'fireflies';
  widgetQuote: string; 
  customIcons: Record<string, string>;
  autoSummaryThreshold: number; // 自动总结阈值 (新消息条数)
  maxContextTokens: number; // 新增：全局上下文 Token 限制 (字符数)
}

interface SettingsContextType {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const DEFAULT_SETTINGS: Settings = {
  model: '', 
  theme: 'macaron',
  worldBook: '',
  wallpaper: 'https://pic1.imgdb.cn/item/69884976bfed04682f94d848.jpg',
  wallpaperOpacity: 1, 
  wallpaperBlur: 0,
  font: 'sans',
  fontSize: 16,
  screenEffect: 'rain',
  widgetQuote: '“ 任何情绪在雨季都被允许。 ”',
  customIcons: {},
  autoSummaryThreshold: 50, // 默认每50条触发一次
  maxContextTokens: 8000 // 默认上下文 Token 限制 (约等于字符数)
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await db.get<Settings>('nova_global_settings_v11');
        if (saved) {
          setSettings(saved);
        }
      } catch (e) {
        console.error("Failed to load settings from DB:", e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadSettings();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      db.set('nova_global_settings_v11', settings);
      // Keep WorldBook copy in local storage only if small, otherwise assume it's part of settings object
      // (Originally worldBook was duplicated in localStorage, but now it's part of the settings object in DB)
    }
  }, [settings, isLoaded]);

  const updateSettings = (updates: Partial<Settings>) => setSettings(prev => ({ ...prev, ...updates }));

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
};
