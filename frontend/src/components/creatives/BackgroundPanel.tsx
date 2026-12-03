import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CREATIVE_THEMES, CreativeThemePreset } from "@/data/creativeThemes";
import { Palette, Check, Droplets } from "lucide-react";

interface BackgroundPanelProps {
  canvasBackground: string;
  setCanvasBackground: (bg: string) => void;
  activeThemePrimary?: string;
  onApplyTheme?: (theme: CreativeThemePreset) => void;
}

const CORE_THEMES = CREATIVE_THEMES.slice(0, 4); // Official Emerald, Saffron Tricolor, Royal Midnight Gold, Sovereign Navy

export function BackgroundPanel({
  canvasBackground,
  setCanvasBackground,
  activeThemePrimary,
  onApplyTheme,
}: BackgroundPanelProps) {
  return (
    <div className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs shadow-sm">
      {onApplyTheme && (
        <div className="space-y-2">
          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
            <Palette className="w-4 h-4 text-[#047857]" /> Poster Theme
          </div>
          <div className="grid grid-cols-2 gap-2">
            {CORE_THEMES.map((theme) => {
              const isActive =
                canvasBackground === theme.background &&
                (!activeThemePrimary || activeThemePrimary.toLowerCase() === theme.primary.toLowerCase());
              return (
                <button
                  key={theme.id}
                  onClick={() => onApplyTheme(theme)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                    isActive
                      ? "border-[#047857] bg-emerald-50/50 dark:bg-emerald-950/30 ring-1 ring-[#047857]"
                      : "border-slate-200 dark:border-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span
                    style={{ background: theme.background }}
                    className="w-7 h-7 rounded-lg shrink-0 border border-black/10 flex items-center justify-center"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/70"
                      style={{ backgroundColor: theme.primary }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold truncate text-slate-900 dark:text-white">
                      {theme.name}
                    </div>
                  </div>
                  {isActive && <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
          <Droplets className="w-3 h-3" /> Custom Background Color
        </Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={canvasBackground.startsWith("#") ? canvasBackground : "#ffffff"}
            onChange={(e) => setCanvasBackground(e.target.value)}
            className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-white"
          />
          <Input
            value={canvasBackground}
            onChange={(e) => setCanvasBackground(e.target.value)}
            placeholder="#ffffff or CSS gradient"
            className="h-8 text-[11px] font-mono rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}
