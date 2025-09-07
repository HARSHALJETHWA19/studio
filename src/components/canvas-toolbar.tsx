
"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Wand2, Type, Image as ImageIcon, Sparkles, FolderTree, Download, Plus, Palette } from "lucide-react";

interface CanvasToolbarProps {
  onAddText: () => void;
  onAddImage: () => void;
  onOpenMoodSuggest: () => void;
  onOpenThematicClustering: () => void;
  onSetBackground: (background: string) => void;
  onExport: (format: 'png' | 'pdf') => void;
}

const backgroundOptions = [
  // Solid Colors
  '#FFFFFF', '#F2F2F2', '#D9D9D9', '#BFBFBF', '#A6A6A6', '#8C8C8C',
  '#FFE5E5', '#FFCCE5', '#FFB2E5', '#E5B2FF', '#B2B2FF', '#B2D8FF',
  '#B2FFFF', '#B2FFD8', '#B2FFB2', '#D8FFB2', '#FFFFB2', '#FFE5B2',

  // Gradients
  'linear-gradient(to right, #ff7e5f, #feb47b)',
  'linear-gradient(to right, #ff9a9e, #fad0c4)',
  'linear-gradient(to right, #a1c4fd, #c2e9fb)',
  'linear-gradient(to right, #667eea, #764ba2)',
  'linear-gradient(to right, #89f7fe, #66a6ff)',
  'linear-gradient(to right, #d4fc79, #96e6a1)',
  'linear-gradient(to right, #fddb92, #d1fdff)',
  'linear-gradient(to right, #fbc2eb, #a6c1ee)',
  'linear-gradient(to right, #fff1eb, #ace0f9)',
  'linear-gradient(to right, #c1dfc4, #deecdd)',
  'linear-gradient(to right, #e0c3fc, #8ec5fc)',
  'linear-gradient(to right, #f093fb, #f5576c)',
];


export function CanvasToolbar({
  onAddText,
  onAddImage,
  onOpenMoodSuggest,
  onOpenThematicClustering,
  onSetBackground,
  onExport,
}: CanvasToolbarProps) {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 hide-on-export">
      <div className="flex items-center gap-2 p-2 bg-card rounded-lg shadow-lg border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" title="Add Element">
              <Plus />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top">
            <DropdownMenuItem onClick={onAddText}>
              <Type className="mr-2" />
              <span>Text</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onAddImage}>
              <ImageIcon className="mr-2" />
              <span>Image</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" title="AI Tools">
              <Wand2 />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top">
            <DropdownMenuItem onClick={onOpenMoodSuggest}>
              <Sparkles className="mr-2" />
              <span>Auto-Suggest</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenThematicClustering}>
              <FolderTree className="mr-2" />
              <span>Cluster Themes</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" title="Change Background">
              <Palette />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-64">
             <div className="grid grid-cols-6 gap-2">
                {backgroundOptions.map((bg) => (
                    <button
                        key={bg}
                        className="w-8 h-8 rounded-full border border-border"
                        style={{ background: bg }}
                        onClick={() => onSetBackground(bg)}
                    />
                ))}
             </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" title="Export">
              <Download />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top">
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
