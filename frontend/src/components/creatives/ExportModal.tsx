import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Image as ImageIcon } from "lucide-react";

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  headingText: string;
  selectedFormat: string;
  onExport: (format: "png" | "jpeg" | "pdf", dpi: number) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onOpenChange,
  onExport,
}) => {
  const [fileFormat, setFileFormat] = useState<"png" | "jpeg">("png");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl p-5 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Download className="w-4 h-4 text-[#047857]" /> Download Poster
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Select a format to download your poster.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1 text-xs">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setFileFormat("png")}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                fileFormat === "png"
                  ? "border-[#047857] bg-emerald-50/60 text-[#047857] font-bold ring-1 ring-[#047857]"
                  : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
              }`}
            >
              <ImageIcon className="w-5 h-5" />
              <span>PNG</span>
              <span className="text-[10px] font-normal opacity-75">High Quality</span>
            </button>
            <button
              onClick={() => setFileFormat("jpeg")}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                fileFormat === "jpeg"
                  ? "border-[#047857] bg-emerald-50/60 text-[#047857] font-bold ring-1 ring-[#047857]"
                  : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
              }`}
            >
              <ImageIcon className="w-5 h-5" />
              <span>JPG</span>
              <span className="text-[10px] font-normal opacity-75">Smaller Size</span>
            </button>
          </div>

          <Button
            onClick={() => {
              onExport(fileFormat, 150);
              onOpenChange(false);
            }}
            className="w-full rounded-xl bg-[#047857] hover:bg-[#064e3b] text-white font-bold h-10 text-xs shadow-xs"
          >
            <Download className="w-4 h-4 mr-1.5" /> Download {fileFormat === "png" ? "PNG" : "JPG"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
