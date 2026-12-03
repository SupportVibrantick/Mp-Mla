import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { useSystemSettings } from "@/contexts/SettingsContext";
import { toPng, toJpeg } from "html-to-image";

// Context & Types
import { CreativeDesignProvider, useCreativeDesign } from "@/contexts/CreativeDesignContext";
import { CreativeTemplateDef, SavedCreativeItem, CreativeCategory } from "@/types/creative";
import { MASTER_CREATIVE_TEMPLATES } from "@/data/creativeTemplates";

// Studio Components
import { CreativeLandingScreen } from "@/components/creatives/CreativeLandingScreen";
import { DynamicQuickEditor } from "@/components/creatives/DynamicQuickEditor";
import { TemplateLibrary } from "@/components/creatives/TemplateLibrary";
import { TemplatePreviewModal } from "@/components/creatives/TemplatePreviewModal";
import { ExportModal } from "@/components/creatives/ExportModal";
import { SavedCreativeLibrary } from "@/components/creatives/SavedCreativeLibrary";
import { CreativeCanvas } from "@/components/creatives/CreativeCanvas";
import { TextElementsPanel } from "@/components/creatives/TextElementsPanel";
import { BrandKitPanel, BrandKitData } from "@/components/creatives/BrandKitPanel";
import { BackgroundPanel } from "@/components/creatives/BackgroundPanel";
import { ElementPropertiesPanel } from "@/components/creatives/ElementPropertiesPanel";

import {
  FileText,
  Building2,
  Share2,
  Download,
  Save,
  LayoutGrid,
  Undo2,
  Redo2,
  FolderHeart,
  Wand2,
  Palette,
  Check,
  Loader2,
  Plus,
  SlidersHorizontal,
} from "lucide-react";

type StudioView = "landing" | "templates" | "editor" | "brand" | "saved";
type EditorTab = "content" | "customize";

function CreativeStudioInner() {
  const { settings } = useSystemSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    designState,
    selectedElementId,
    saveStatus,
    canUndo,
    canRedo,
    setSelectedElementId,
    updateMetadata,
    updateCanvas,
    updateBranding,
    updateTheme,
    applyThemePreset,
    setSlotValue,
    loadTemplate,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    reorderElement,
    undo,
    redo,
    saveDesign,
    loadDesign,
    startBlankCanvas,
  } = useCreativeDesign();

  // UNIFIED STUDIO VIEW — directly open Studio Editor
  const [studioView, setStudioView] = useState<StudioView>("editor");
  const [editorTab, setEditorTab] = useState<EditorTab>("content");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [favorites, setFavorites] = useState<string[]>([]);

  // Modals
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<CreativeTemplateDef | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  const templatesList: CreativeTemplateDef[] = MASTER_CREATIVE_TEMPLATES;

  // Fetch Saved Creatives
  const { data: savedCreativesData, refetch: refetchSavedCreatives } = useQuery({
    queryKey: ["saved-creatives"],
    queryFn: async () => {
      const res = await api.get("/admin/creatives/saved");
      return res.data?.data || [];
    },
  });

  const activeTemplate =
    templatesList.find((t) => t.id === designState.metadata.templateId) || templatesList[0];

  const selectedElement = designState.elements.find((e) => e.id === selectedElementId) || null;

  // Favorites toggle handler
  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handle Photo/Logo Upload
  const uploadAssetMutation = useMutation({
    mutationFn: async ({ file, target }: { file: File; target: "leader" | "logo" }) => {
      const formData = new FormData();
      formData.append("asset", file);
      formData.append("type", target === "leader" ? "LEADER_PHOTO" : "PARTY_LOGO");
      const res = await api.post("/admin/creatives/upload-asset", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { data: res.data, target };
    },
    onSuccess: ({ data, target }) => {
      if (data?.data?.fileUrl) {
        if (target === "leader") {
          updateBranding({ leaderPhotoUrl: data.data.fileUrl });
        } else {
          updateBranding({ partyLogoUrl: data.data.fileUrl });
        }
        toast({ title: "Image Uploaded", description: `${target === "leader" ? "Leader Photo" : "Party Logo"} updated.` });
      }
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: "leader" | "logo") => {
    const file = e.target.files?.[0];
    if (file) uploadAssetMutation.mutate({ file, target });
  };

  // Handle Save
  const handleSaveDraft = async () => {
    await saveDesign();
    queryClient.invalidateQueries({ queryKey: ["saved-creatives"] });
    toast({ title: "Draft Saved", description: "Design persisted to database." });
  };

  // Handle Share Link Generation
  const handleGenerateShare = async () => {
    try {
      if (!designState.id) {
        await saveDesign();
      }
      if (designState.id) {
        const res = await api.post(`/admin/creatives/saved/${designState.id}/share`);
        const url = res.data?.data?.shareUrl || `${window.location.origin}/creatives/shared/${designState.id}`;
        setShareUrl(url);
        setShareModalOpen(true);
      } else {
        toast({ title: "Save First", description: "Please save design before generating share link." });
      }
    } catch (err) {
      toast({ title: "Share Error", description: "Could not generate share link. Try again." });
    }
  };

  // Handle Clean Multi-Format Poster Exporter (strips selection boxes completely before download)
  const handleExportFile = async (format: "png" | "jpeg" | "pdf", dpi: number) => {
    const prevSelectedId = selectedElementId;
    try {
      toast({
        title: `Exporting ${format.toUpperCase()} (${dpi} DPI)...`,
        description: "Rendering clean high-resolution poster.",
      });

      // 1. Temporarily deselect element so bounding boxes and handles are hidden
      setSelectedElementId(null);

      // 2. Wait for React to re-render DOM cleanly without selection markers
      await new Promise((resolve) => setTimeout(resolve, 150));

      const targetNode =
        document.getElementById("canvas-svg-element") ||
        document.getElementById("creative-canvas-export");

      if (!targetNode) {
        toast({
          title: "Export Error",
          description: "Canvas element not found on page.",
          variant: "destructive",
        });
        if (prevSelectedId) setSelectedElementId(prevSelectedId);
        return;
      }

      const pixelRatio = dpi / 72;
      const filter = (node: HTMLElement) => {
        if (
          node.classList?.contains("export-exclude") ||
          node.getAttribute?.("data-export-exclude") === "true"
        ) {
          return false;
        }
        return true;
      };

      const exportOptions = {
        quality: 0.98,
        pixelRatio: Math.max(1, pixelRatio),
        width: designState.canvas.width,
        height: designState.canvas.height,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          left: "0px",
          top: "0px",
        },
        filter,
      };

      let dataUrl = "";
      if (format === "jpeg") {
        dataUrl = await toJpeg(targetNode, {
          ...exportOptions,
          backgroundColor: "#ffffff",
        });
      } else {
        dataUrl = await toPng(targetNode, exportOptions);
      }

      // 3. Restore selected element for the user
      if (prevSelectedId) {
        setSelectedElementId(prevSelectedId);
      }

      const cleanTitle = designState.metadata.title
        ? designState.metadata.title.replace(/[^a-z0-9]+/gi, "_")
        : "creative_poster";
      const fileName = `${cleanTitle}.${format === "pdf" ? "png" : format}`;

      const downloadLink = document.createElement("a");
      downloadLink.href = dataUrl;
      downloadLink.download = fileName;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      toast({
        title: "Download Complete!",
        description: `Saved poster as ${fileName}`,
      });
    } catch (err) {
      console.error("Export error:", err);
      if (prevSelectedId) {
        setSelectedElementId(prevSelectedId);
      }
      toast({
        title: "Export Failed",
        description: "Could not rasterize canvas. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <MainLayout title="Creative Studio">
      <div className="space-y-4 pb-8 font-sans">
        {/* ── UNIFIED MODERN STUDIO TOOLBAR ────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs">
          {/* Left: Editable Title + Save Status */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1 max-w-xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#047857] flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <input
                value={designState.metadata.title}
                onChange={(e) => updateMetadata({ title: e.target.value })}
                className="w-full text-sm font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#047857] focus:outline-none px-1 py-0.5 rounded transition-colors truncate"
              />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 shrink-0 flex items-center gap-1">
              {saveStatus === "saving" ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-[#047857]" /> Saving
                </>
              ) : saveStatus === "saved" ? (
                <>
                  <Check className="w-3 h-3 text-[#047857]" /> Saved
                </>
              ) : (
                "Draft"
              )}
            </span>
          </div>

          {/* Center: Clean Segmented View Switcher */}
          <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
            <button
              onClick={() => setStudioView("editor")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                studioView === "editor"
                  ? "bg-white dark:bg-slate-900 text-[#047857] shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" /> Editor
            </button>
            <button
              onClick={() => setStudioView("templates")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                studioView === "templates"
                  ? "bg-white dark:bg-slate-900 text-[#047857] shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Templates
            </button>
            <button
              onClick={() => setStudioView("brand")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                studioView === "brand"
                  ? "bg-white dark:bg-slate-900 text-[#047857] shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Brand Kit
            </button>
            <button
              onClick={() => setStudioView("saved")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                studioView === "saved"
                  ? "bg-white dark:bg-slate-900 text-[#047857] shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <FolderHeart className="w-3.5 h-3.5" /> Saved ({savedCreativesData?.length || 0})
            </button>
          </div>

          {/* Right: Compact Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200/70 dark:border-slate-700">
              <Button
                size="icon"
                variant="ghost"
                onClick={undo}
                disabled={!canUndo}
                title="Undo"
                className="h-7 w-7 rounded-lg text-slate-600 dark:text-slate-300"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={redo}
                disabled={!canRedo}
                title="Redo"
                className="h-7 w-7 rounded-lg text-slate-600 dark:text-slate-300"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              className="h-8 rounded-xl font-semibold text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 px-3"
            >
              <Save className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> Save
            </Button>
            <Button
              size="sm"
              onClick={() => setExportModalOpen(true)}
              className="h-8 rounded-xl font-bold text-xs bg-[#047857] hover:bg-[#064e3b] text-white shadow-xs px-3.5"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" /> Download
            </Button>
          </div>
        </div>

        {/* ── 3. STUDIO VIEWS ───────────────────────────────────────────── */}

        {/* VIEW 1: LANDING SCREEN */}
        {studioView === "landing" && (
          <CreativeLandingScreen
            onSelectCategory={(cat: CreativeCategory) => {
              setSelectedCategory(cat);
              setStudioView("templates");
            }}
            onSelectTemplate={(tpl) => {
              loadTemplate(tpl);
              setStudioView("editor");
            }}
            recentTemplates={templatesList}
            savedCreatives={savedCreativesData || []}
            onOpenSavedCreative={(item) => {
              loadDesign(item.designJson, item.id, item.title);
              setStudioView("editor");
            }}
            onStartBlank={() => {
              startBlankCanvas("SQUARE_POST");
              setEditorTab("customize");
              setStudioView("editor");
              toast({ title: "Blank Canvas Created", description: "Start creating your design." });
            }}
          />
        )}

        {/* VIEW 2: 4 MASTER TEMPLATES GALLERY */}
        {studioView === "templates" && (
          <TemplateLibrary
            templates={templatesList}
            activeTemplateId={designState.metadata.templateId}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            isFullView={true}
            onSelectTemplate={(tpl) => {
              loadTemplate(tpl);
              setStudioView("editor");
            }}
            onPreviewTemplate={(tpl) => {
              setPreviewTemplate(tpl);
              setPreviewModalOpen(true);
            }}
          />
        )}

        {/* VIEW 3: BRAND KIT MANAGER */}
        {studioView === "brand" && (
          <div className="max-w-2xl mx-auto space-y-4">
            <BrandKitPanel
              onApplyBrandKit={(brandData: BrandKitData) => {
                updateBranding({
                  representativeName: brandData.representativeName,
                  designation: brandData.designation,
                  leaderPhotoUrl: brandData.leaderPhotoUrl || designState.branding.leaderPhotoUrl,
                  partyLogoUrl: brandData.partyLogoUrl || designState.branding.partyLogoUrl,
                  footerText: brandData.footerText,
                });
                updateTheme({
                  primary: brandData.colors.primary,
                  secondary: brandData.colors.secondary,
                  accent: brandData.colors.accent,
                });
                toast({ title: "Brand Kit Applied", description: "Loaded official representative profile and colors." });
              }}
            />
          </div>
        )}

        {/* VIEW 4: SAVED CREATIVES GALLERY */}
        {studioView === "saved" && (
          <SavedCreativeLibrary
            savedCreatives={savedCreativesData || []}
            onOpenCreative={(item) => {
              loadDesign(item.designJson, item.id, item.title);
              setStudioView("editor");
              toast({ title: "Design Loaded", description: `Opened: ${item.title}` });
            }}
            onDownloadCreative={(item) => {
              loadDesign(item.designJson, item.id, item.title);
              setStudioView("editor");
              setExportModalOpen(true);
            }}
            onDeleteCreative={async (id) => {
              await api.delete(`/admin/creatives/saved/${id}`);
              refetchSavedCreatives();
              toast({ title: "Deleted", description: "Design removed." });
            }}
            onDuplicateCreative={(item) => {
              loadDesign(item.designJson, undefined, `${item.title} (Copy)`);
              setStudioView("editor");
              toast({ title: "Design Duplicated", description: "Copied into workspace." });
            }}
          />
        )}

        {/* VIEW 5: CLEAN 2-COLUMN MINIMAL STUDIO EDITOR */}
        {studioView === "editor" && (
          <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
            {/* ── LEFT COLUMN: MINIMAL EDIT PANEL (Content / Customize) ── */}
            <div className="space-y-3">
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setEditorTab("content")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex-1 transition-all flex items-center justify-center gap-1.5 ${
                    editorTab === "content"
                      ? "bg-white dark:bg-slate-900 shadow-sm text-[#047857]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Edit Content
                </button>
                <button
                  onClick={() => setEditorTab("customize")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex-1 transition-all flex items-center justify-center gap-1.5 ${
                    editorTab === "customize"
                      ? "bg-white dark:bg-slate-900 shadow-sm text-[#047857]"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Style & Elements
                </button>
              </div>

              {/* TAB 1: MINIMAL QUICK CONTENT EDITOR */}
              {editorTab === "content" && (
                <DynamicQuickEditor
                  activeTemplate={activeTemplate}
                  schema={activeTemplate.quickEditSchema}
                  slotValues={designState.slotValues}
                  onSetSlotValue={setSlotValue}
                  branding={designState.branding}
                  onUpdateBranding={updateBranding}
                  onFileUpload={handleFileUpload}
                  activeBg={designState.canvas.background}
                  onSetActiveBg={(bg) => updateCanvas({ background: bg })}
                  activeThemeColor={designState.theme.primary}
                  onApplyTheme={(theme) => {
                    applyThemePreset(theme);
                  }}
                />
              )}

              {/* TAB 2: MINIMAL STYLE, BACKGROUND & SELECTED ELEMENT */}
              {editorTab === "customize" && (
                <div className="space-y-3">
                  {selectedElement && (
                    <ElementPropertiesPanel
                      selectedElement={selectedElement}
                      onUpdateElement={(updated) => {
                        if (selectedElementId) updateElement(selectedElementId, updated);
                      }}
                      onReorderElement={(dir) => {
                        if (selectedElementId) reorderElement(selectedElementId, dir);
                      }}
                    />
                  )}
                  <BackgroundPanel
                    canvasBackground={designState.canvas.background}
                    setCanvasBackground={(bg) => updateCanvas({ background: bg })}
                    activeThemePrimary={designState.theme.primary}
                    onApplyTheme={(theme) => applyThemePreset(theme)}
                  />
                  <TextElementsPanel
                    onAddElement={(element) => {
                      addElement(element);
                      toast({ title: "Added", description: `Inserted ${element.name || "element"} onto poster.` });
                    }}
                  />
                </div>
              )}
            </div>

            {/* ── RIGHT COLUMN: CLEAN LIVE POSTER WORKSPACE ─────────── */}
            <div
              className="rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 flex flex-col items-center justify-center min-h-[600px]"
              style={{
                backgroundColor: "#f8fafc",
                backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            >
              <div className="w-full max-w-[580px] shadow-2xl rounded-2xl overflow-hidden bg-white ring-1 ring-black/5">
                <CreativeCanvas
                  canvasWidth={designState.canvas.width}
                  canvasHeight={designState.canvas.height}
                  canvasBackground={designState.canvas.background}
                  elements={designState.elements}
                  selectedElementId={selectedElementId}
                  onSelectElement={(id) => {
                    setSelectedElementId(id);
                    if (id) setEditorTab("customize");
                  }}
                  onUpdateElement={updateElement}
                  onDeleteElement={deleteElement}
                  onDuplicateElement={duplicateElement}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-3 font-medium">
                Click any text or photo on the poster to reposition or customize it.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ────────────────────────────────────────────────── */}
      <TemplatePreviewModal
        open={previewModalOpen}
        onOpenChange={setPreviewModalOpen}
        template={previewTemplate}
        onUseTemplate={(tpl) => {
          loadTemplate(tpl);
          setStudioView("editor");
        }}
      />

      <ExportModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        headingText={designState.metadata.title}
        selectedFormat={designState.metadata.format}
        onExport={handleExportFile}
      />

      <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
        <DialogContent className="max-w-md rounded-3xl bg-white dark:bg-slate-900">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Share2 className="w-5 h-5 text-[#047857]" /> Share Poster Preview Link
            </DialogTitle>
            <DialogDescription className="text-xs">
              Anyone with this token link can view the poster preview.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 py-2">
            <Input value={shareUrl} readOnly className="rounded-xl text-xs font-mono" />
            <Button
              onClick={() => {
                navigator.clipboard.writeText(shareUrl);
                toast({ title: "Copied!", description: "URL copied to clipboard." });
              }}
              className="rounded-xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold"
            >
              Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}

export default function CreativeStudioPage() {
  return (
    <CreativeDesignProvider>
      <CreativeStudioInner />
    </CreativeDesignProvider>
  );
}
