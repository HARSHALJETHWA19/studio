
"use client";

import type { CanvasElement } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Trash2 } from "lucide-react";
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
  const editableRef = useRef<HTMLDivElement>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  
  const dragStart = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      onUpdate(element.id, {
        position: {
          x: e.clientX - dragStart.current.x,
          y: e.clientY - dragStart.current.y,
        },
      });
    }
    if (isResizing) {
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

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // If clicking on resize handle or delete button, do nothing else
    if (target.closest('.resize-handle') || target.closest('.delete-button')) {
      return;
    }
    
    // If clicking on an editable area, let the browser handle focus
    // and don't initiate a drag.
    if (target.closest('[contenteditable=true]')) {
      onSelect(element.id);
      return;
    }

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
  
  // This function is no longer needed as the main mouseDown handler takes care of selection.
  // const handleEditableClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
  //   e.stopPropagation();
  //   onSelect(element.id);
  // }, [element.id, onSelect]);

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
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="w-full h-full overflow-hidden rounded-lg">
        {element.type === 'text' ? (
           <div
            key={element.id}
            ref={editableRef}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleContentChange}
            className="w-full h-full p-4 text-lg focus:outline-none cursor-text"
            // onClick={handleEditableClick} // No longer needed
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
