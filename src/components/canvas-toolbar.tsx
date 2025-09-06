"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Wand2, Type, Image as ImageIcon, Sparkles, FolderTree, Download } from "lucide-react";

interface CanvasToolbarProps {
  onAddText: () => void;
  onAddImage: () => void;
  onOpenMoodSuggest: () => void;
  onOpenThematicClustering: () => void;
  onGenerateBackground: () => void;
  isGeneratingBackground: boolean;
  onExport: (format: 'png' | 'pdf') => void;
}

export function CanvasToolbar({
  onAddText,
  onAddImage,
  onOpenMoodSuggest,
  onOpenThematicClustering,
  onGenerateBackground,
  isGeneratingBackground,
  onExport,
}: CanvasToolbarProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
      <div className="flex items-center gap-2 p-2 bg-card rounded-lg shadow-lg border">
        <Button variant="ghost" size="icon" onClick={onAddText} title="Add Text">
          <Type />
        </Button>
        <Button variant="ghost" size="icon" onClick={onAddImage} title="Add Image">
          <ImageIcon />
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" title="AI Tools">
              <Wand2 />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={onOpenMoodSuggest}>
              <Sparkles className="mr-2" />
              <span>Auto-Suggest</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenThematicClustering}>
              <FolderTree className="mr-2" />
              <span>Cluster Themes</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onGenerateBackground} disabled={isGeneratingBackground}>
              <ImageIcon className="mr-2" />
              <span>{isGeneratingBackground ? "Generating..." : "Generate Background"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" title="Export">
              <Download />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onExport('png')}>
              Export as PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('pdf')}>
              Export as PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
