
"use client";

import type { CanvasElement } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Trash2, Move } from "lucide-react";
import Image from "next/image";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { Button } from "./ui/button";

interface CanvasItemProps {
  element: CanvasElement;
  onUpdate: (id: string, props: Partial<CanvasElement>) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
}

export function CanvasItem({ element, onUpdate, onDelete, isSelected, onSelect }: CanvasItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragStart = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    document.body.style.cursor = 'default';
  }, []);
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      document.body.style.cursor = 'grabbing';
      onUpdate(element.id, {
        position: {
          x: e.clientX - dragStart.current.x,
          y: e.clientY - dragStart.current.y,
        },
      });
    }
    if (isResizing) {
       document.body.style.cursor = 'se-resize';
      const dx = e.clientX - resizeStart.current.x;
      const dy = e.clientY - resizeStart.current.y;
      onUpdate(element.id, {
        size: {
          width: Math.max(50, resizeStart.current.width + dx),
          height: Math.max(50, resizeStart.current.height + dy),
        },
      });
    }
  }, [isDragging, isResizing, element.id, onUpdate]);

  const handleDragMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect(element.id);
    setIsDragging(true);
    dragStart.current = { x: e.clientX - element.position.x, y: e.clientY - element.position.y };
  }, [element.id, element.position.x, element.position.y, onSelect]);

  
  const handleResizeMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect(element.id);
    setIsResizing(true);
    resizeStart.current = {
      width: element.size.width,
      height: element.size.height,
      x: e.clientX,
      y: e.clientY,
    };
  }, [element.id, element.size.height, element.size.width, onSelect]);

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  const handleContentChange = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    onUpdate(element.id, { content: e.currentTarget.innerHTML });
  }, [element.id, onUpdate]);
  
  const handleElementClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onSelect(element.id);
    if ((e.target as HTMLElement).closest('.drag-handle')) {
        return;
    }
  };

  const handleEditableMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Stop the event from bubbling up to the main div's onMouseDown
    // This prevents dragging when we just want to edit.
    e.stopPropagation();
  };


  return (
    <div
      ref={ref}
      className={cn(
        "absolute group transition-shadow select-none",
        isSelected ? "shadow-2xl ring-2 ring-primary ring-offset-2" : "shadow-md",
        "bg-card rounded-lg"
      )}
      style={{
        left: `${element.position.x}px`,
        top: `${element.position.y}px`,
        width: `${element.size.width}px`,
        height: `${element.size.height}px`,
        zIndex: element.zIndex,
      }}
      onClick={handleElementClick}
    >
      <div className="w-full h-full overflow-hidden rounded-lg">
        {element.type === 'text' ? (
           <div
            key={element.id}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleContentChange}
            onMouseDown={handleEditableMouseDown}
            className="w-full h-full p-4 text-lg focus:outline-none cursor-text"
            dangerouslySetInnerHTML={{ __html: element.content }}
          />
        ) : (
          <Image
            src={element.content}
            alt="User uploaded content"
            width={element.size.width}
            height={element.size.height}
            className="w-full h-full object-cover pointer-events-none"
            data-ai-hint="abstract texture"
          />
        )}
      </div>

      {isSelected && (
        <>
          <div
            className="drag-handle absolute -top-4 -left-4 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
            onMouseDown={handleDragMouseDown}
            title="Move"
          >
            <Move className="w-4 h-4" />
          </div>
          <Button
            variant="destructive"
            size="icon"
            className="delete-button absolute -top-4 -right-4 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(element.id);
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <div
            className="resize-handle resize-handle-br"
            onMouseDown={handleResizeMouseDown}
          />
        </>
      )}
    </div>
  );
}
