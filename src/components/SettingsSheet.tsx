import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDrive,
  KeyRound,
  Moon,
  Share,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { AppSettings, BeforeInstallPromptEvent, Exercise } from '../types';
import {
  clearMediaCaches,
  getOfflineCacheStats,
  precacheAllThumbnails,
} from '../utils/media';

interface SettingsSheetProps {
  open: boolean;
  settings: AppSettings;
  exercises: Exercise[];
  isOnline: boolean;
  installPrompt: BeforeInstallPromptEvent | null;
  onInstallApp: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  open,
  settings,
  exercises,
  isOnline,
  installPrompt,
  onInstallApp,
  onUpdateSettings,
  onClose,
}) => {
  const [stats, setStats] = useState({ thumbs: 0, gifs: 0 });
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [statusMsg, setStatusMsg] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone);

  useEffect(() => {
    if (!open) return;
    getOfflineCacheStats().then(setStats);
  }, [open]);

  if (!open) return null;

  const handleDownloadThumbs = async () => {
    if (downloading) {
      abortRef.current?.abort();
      setDownloading(false);
      setStatusMsg('已取消下載');
      return;
    }
    setDownloading(true);
    setStatusMsg('');
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setProgress({ done: 0, total: exercises.length });

    try {
      const res = await precacheAllThumbnails(
        exercises,
        (done, total) => setProgress({ done, total }),
        ctrl.signal
      );
      const updated = await getOfflineCacheStats();
      setStats(updated);
      setStatusMsg(`已完成！共快取 ${res.cached} 張離線動作縮圖`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : '下載失敗');
    } finally {
      setDownloading(false);
    }
  };

  const handleClearCache = async () => {
    await clearMediaCaches();
    setStats({ thumbs: 0, gifs: 0 });
    setStatusMsg('已清除圖片與 GIF 快取（文字動作庫保留離線可用）');
  };

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg mx-auto bg-[#12141B] border-t border-white/12 rounded-t-3xl max-h-[85vh] flex flex-col animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-white/15" />
        </div>

        <div className="px-4 py-2.5 border-b border-white/[0.07] flex items-center justify-between">
          <h2 className="text-base font-bold text-white">設定與離線管理</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉設定"
            className="w-9 h-9 rounded-full bg-white/[0.07] flex items-center justify-center text-zinc-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-4 pb-safe space-y-4 text-sm">
          {/* Online / Offline & Install PWA */}
          <div className="p-3.5 rounded-2xl bg-[#181B24] border border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-white">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-[#C8FF2E]" />
                ) : (
                  <WifiOff className="w-4 h-4 text-[#FF6B4A]" />
                )}
                <span>{isOnline ? '線上連線中 · 離線資料庫已就緒' : '離線模式 · 1,324 動作正常使用'}</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[#C8FF2E] shrink-0" />
            </div>

            {isStandalone ? (
              <div className="flex items-center gap-2 text-xs text-[#C8FF2E] bg-[#C8FF2E]/10 border border-[#C8FF2E]/25 rounded-xl px-3 py-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>已安裝為主畫面獨立 App（支援 Android 與 iPhone 全螢幕離線秒開）</span>
              </div>
            ) : installPrompt ? (
              <button
                type="button"
                onClick={onInstallApp}
                className="w-full h-11 rounded-xl bg-[#C8FF2E] text-[#0A0B0E] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <Smartphone className="w-4 h-4" />
                <span>安裝到手機主畫面（PWA）</span>
              </button>
            ) : isIOS ? (
              <div className="rounded-xl bg-[#11131B] border border-white/[0.07] p-3 text-xs text-zinc-300 space-y-1.5 leading-relaxed">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-[#C8FF2E]" />
                  <span>iPhone / iPad 安裝步驟（請用 Safari 開啟）</span>
                </div>
                <p>1. 點 Safari 底部中央的 <span className="text-[#C8FF2E] font-semibold">分享圖示 (⬆️)</span></p>
                <p>2. 向下滑動點選 <span className="text-[#C8FF2E] font-semibold">「加入主畫面」</span> → 點右上角 <span className="text-white font-semibold">「加入」</span></p>
                <p className="text-zinc-500">從主畫面開啟後即享無網址列全螢幕與永久離線快取。</p>
              </div>
            ) : (
              <div className="text-xs text-zinc-400 leading-relaxed space-y-1">
                <p>
                  <span className="text-zinc-200 font-semibold">Android (Chrome)：</span>
                  點右上角 <span className="text-zinc-200 font-semibold">⋮</span> →「安裝應用程式 / 加到主畫面」
                </p>
                <p>
                  <span className="text-zinc-200 font-semibold">iPhone (Safari)：</span>
                  點底部 <span className="text-zinc-200 font-semibold">分享 ⬆️</span> →「加入主畫面」
                </p>
              </div>
            )}
          </div>

          {/* Offline Media Cache Pack */}
          <div className="p-3.5 rounded-2xl bg-[#181B24] border border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-white">
                <HardDrive className="w-4 h-4 text-[#C8FF2E]" />
                <span>離線圖片快取</span>
              </div>
              <span className="text-xs text-zinc-400 tabular-nums">
                縮圖 {stats.thumbs} · GIF {stats.gifs}
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              1,324 個動作文字與中文步驟已自動離線儲存；瀏覽過的 GIF 會自動快取。建議在 Wi-Fi 下按一次「預載全部縮圖（約 11 MB）」，地下室健身房零訊號都有圖睇。
            </p>

            {downloading && (
              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#C8FF2E] transition-all duration-150"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-xs text-zinc-400 tabular-nums text-right">
                  {progress.done} / {progress.total} ({pct}%)
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownloadThumbs}
                className="flex-1 h-11 rounded-xl bg-white/[0.09] text-white font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
              >
                <Download className="w-4 h-4 text-[#C8FF2E]" />
                <span>{downloading ? '取消下載' : '一鍵離線下載全部縮圖 (11MB)'}</span>
              </button>

              {(stats.thumbs > 0 || stats.gifs > 0) && !downloading && (
                <button
                  type="button"
                  onClick={handleClearCache}
                  aria-label="清除圖片快取"
                  className="h-11 px-3.5 rounded-xl bg-white/[0.06] text-zinc-400 hover:text-red-400 flex items-center justify-center active:scale-95 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {statusMsg && <p className="text-xs text-[#C8FF2E]">{statusMsg}</p>}
          </div>

          {/* Display Preferences */}
          <div className="p-3.5 rounded-2xl bg-[#181B24] border border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-indigo-300" />
                <div>
                  <div className="font-semibold text-white">示範圖暗黑融合模式</div>
                  <div className="text-xs text-zinc-400">將白底示範圖轉為暗底護眼，同時保留紅色發力肌群</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.darkBlendMedia}
                onClick={() => onUpdateSettings({ darkBlendMedia: !settings.darkBlendMedia })}
                className={`w-12 h-7 rounded-full p-1 transition shrink-0 ${
                  settings.darkBlendMedia ? 'bg-[#C8FF2E]' : 'bg-white/15'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#0A0B0E] transition-transform ${
                    settings.darkBlendMedia ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="h-px bg-white/[0.06]" />

            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-white">預設步驟語言</div>
                <div className="text-xs text-zinc-400">預設讀取 instruction_steps.zh</div>
              </div>
              <div className="inline-flex rounded-full bg-[#101218] border border-white/[0.08] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ stepLang: 'zh' })}
                  className={`px-3 py-1 rounded-full font-semibold ${
                    settings.stepLang === 'zh' ? 'bg-[#C8FF2E] text-[#0A0B0E]' : 'text-zinc-400'
                  }`}
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ stepLang: 'en' })}
                  className={`px-3 py-1 rounded-full font-semibold ${
                    settings.stepLang === 'en' ? 'bg-[#C8FF2E] text-[#0A0B0E]' : 'text-zinc-400'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </div>

          {/* Optional RapidAPI HD Override */}
          <div className="p-3.5 rounded-2xl bg-[#181B24] border border-white/[0.07] space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-white">
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>進階：ExerciseDB HD 動畫（選填）</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              本 App 已內置完整 1,324 張 180×180 動態 GIF（© Gym visual 授權原檔，無死圖）。如你有 RapidAPI ExerciseDB 金鑰並想載入更高畫質（360p/720p），可於下方填入（只存於本機）：
            </p>
            <input
              type="password"
              value={settings.rapidApiKey}
              onChange={(e) => onUpdateSettings({ rapidApiKey: e.target.value })}
              placeholder="選填：貼上 RapidAPI Key..."
              className="w-full h-11 px-3 rounded-xl bg-[#0F1117] border border-white/10 text-[16px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C8FF2E]"
            />
            {settings.rapidApiKey.trim() && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs text-zinc-400">畫質：</span>
                {(['180', '360', '720'] as const).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => onUpdateSettings({ rapidApiResolution: res })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                      settings.rapidApiResolution === res
                        ? 'bg-[#C8FF2E] text-[#0A0B0E] border-[#C8FF2E]'
                        : 'bg-[#0F1117] text-zinc-300 border-white/10'
                    }`}
                  >
                    {res}p
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] text-zinc-500 text-center pb-2">
            資料來源：hasaneyldrm/exercises-dataset (MIT) · 示範圖 © Gym visual (180×180)
          </p>
        </div>
      </div>
    </div>
  );
};
