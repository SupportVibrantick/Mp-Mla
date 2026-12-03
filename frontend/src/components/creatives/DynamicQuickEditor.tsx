import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getImageUrl } from "@/lib/utils";
import { QuickEditField, CreativeTemplateDef } from "@/types/creative";
import { CREATIVE_THEMES, CreativeThemePreset } from "@/data/creativeThemes";
import {
  Upload,
  UserCheck,
  Building2,
  Sliders,
  ChevronDown,
  ChevronUp,
  Palette,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  FileText,
  ImageIcon,
} from "lucide-react";

interface DynamicQuickEditorProps {
  activeTemplate: CreativeTemplateDef;
  schema?: QuickEditField[];
  slotValues: Record<string, string>;
  onSetSlotValue: (key: string, val: string) => void;
  branding: {
    useOfficial: boolean;
    representativeName: string;
    designation: string;
    leaderPhotoUrl: string;
    partyLogoUrl: string;
    footerText: string;
  };
  onUpdateBranding: (fields: Partial<DynamicQuickEditorProps["branding"]>) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>, target: "leader" | "logo") => void;
  onOpenAdvancedEdit?: () => void;
  activeBg?: string;
  onSetActiveBg?: (val: string) => void;
  activeThemeColor?: string;
  onSetActiveThemeColor?: (val: string) => void;
  onApplyTheme?: (theme: CreativeThemePreset) => void;
}

export function DynamicQuickEditor({
  activeTemplate,
  schema = [],
  slotValues,
  onSetSlotValue,
  branding,
  onUpdateBranding,
  onFileUpload,
  onOpenAdvancedEdit,
  activeBg,
  onSetActiveBg,
  activeThemeColor,
  onSetActiveThemeColor,
  onApplyTheme,
}: DynamicQuickEditorProps) {
  const [showStyleOptions, setShowStyleOptions] = React.useState(false);

  // Default schema fallback if template doesn't specify one
  const activeSchema: QuickEditField[] =
    schema && schema.length > 0
      ? schema
      : [
          { key: "headingText", label: "Main Heading", type: "text", required: true },
          { key: "subheadingText", label: "Sub Heading", type: "text" },
          { key: "messageText", label: "Description / Message", type: "textarea" },
          { key: "sloganText", label: "Top Tagline / Slogan", type: "text" },
        ];

  return (
    <Card className="rounded-2xl border-slate-200/90 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900">
      <CardContent className="p-4 space-y-4 text-xs">
        {/* Editor Header */}
        <div className="flex items-center justify-between border-b pb-2.5 border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">Poster Content</h2>
            <p className="text-[11px] text-slate-500 truncate">
              {activeTemplate.name}
            </p>
          </div>
        </div>

        {/* ── 1. OFFICIAL BRANDING (ALWAYS VISIBLE) ────────────────── */}
        <div className="p-3 bg-emerald-50/40 dark:bg-slate-800/40 rounded-xl border border-emerald-200/60 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#047857] shrink-0" />
            <span className="font-bold text-slate-900 dark:text-white text-xs">Official Branding</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <Label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">Leader Photo</Label>
              <div className="flex items-center gap-2">
                <div className="w-10 h-12 bg-white rounded-lg border overflow-hidden shrink-0 flex items-center justify-center">
                  <img
                    src={branding.leaderPhotoUrl ? getImageUrl(branding.leaderPhotoUrl) : "/creative-assets/default-leader.jpg"}
                    alt="Leader"
                    className="w-full h-full object-cover"
                  />
                </div>
                <label className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-slate-50">
                  Change
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onFileUpload(e, "leader")} />
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-[10px] font-bold text-slate-600 dark:text-slate-300">Party Logo</Label>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-white rounded-lg border overflow-hidden shrink-0 flex items-center justify-center p-1">
                  <img
                    src={branding.partyLogoUrl ? getImageUrl(branding.partyLogoUrl) : "/creative-assets/default-party-logo.jpg"}
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <label className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-slate-50">
                  Change
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onFileUpload(e, "logo")} />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Input
              placeholder="Representative Name"
              value={branding.representativeName}
              onChange={(e) => onUpdateBranding({ representativeName: e.target.value })}
              className="h-8 text-xs font-bold rounded-xl bg-white dark:bg-slate-900"
            />
            <Input
              placeholder="Title & Constituency"
              value={branding.designation}
              onChange={(e) => onUpdateBranding({ designation: e.target.value })}
              className="h-8 text-xs rounded-xl bg-white dark:bg-slate-900"
            />
            <Input
              placeholder="Footer Banner Slogan"
              value={branding.footerText}
              onChange={(e) => onUpdateBranding({ footerText: e.target.value })}
              className="h-8 text-xs rounded-xl bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        {/* ── 2. DYNAMICALLY RENDERED SCHEMA FIELDS ─────────────── */}
        <div className="space-y-3">
          {activeSchema.map((field) => {
            const val = slotValues[field.key] ?? field.defaultValue ?? "";

            return (
              <div key={field.key} className="space-y-1">
                <Label className="font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>{field.label}</span>
                  {field.required && <span className="text-rose-500 font-normal text-[10px]">*Required</span>}
                </Label>

                {field.type === "textarea" ? (
                  <Textarea
                    value={val}
                    onChange={(e) => onSetSlotValue(field.key, e.target.value)}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                    className="rounded-xl text-xs min-h-[70px] border-slate-200"
                  />
                ) : field.type === "select" && field.options ? (
                  <Select value={val} onValueChange={(selected) => onSetSlotValue(field.key, selected)}>
                    <SelectTrigger className="h-9 text-xs rounded-xl bg-white border-slate-200">
                      <SelectValue placeholder={`Select ${field.label}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={val}
                    onChange={(e) => onSetSlotValue(field.key, e.target.value)}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                    className="rounded-xl h-9 text-xs border-slate-200"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* ── 3. OPTIONAL STYLE SECTION ────────────────────────── */}
        {(onApplyTheme || onSetActiveBg || onSetActiveThemeColor) && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setShowStyleOptions(!showStyleOptions)}
              className="w-full py-2 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-[#047857]"
            >
              <span className="flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#047857]" /> Theme & Background Style
              </span>
              {showStyleOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showStyleOptions && onApplyTheme && (
              <div className="pt-2 flex items-center gap-2.5">
                {CREATIVE_THEMES.slice(0, 4).map((theme) => {
                  const isActive =
                    activeBg === theme.background &&
                    activeThemeColor?.toLowerCase() === theme.primary.toLowerCase();
                  return (
                    <button
                      key={theme.id}
                      onClick={() => onApplyTheme(theme)}
                      title={theme.name}
                      style={{ background: theme.background }}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                        isActive
                          ? "border-[#047857] ring-2 ring-[#047857]/30 scale-110"
                          : "border-slate-200 hover:scale-105"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/80"
                        style={{ backgroundColor: theme.primary }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
