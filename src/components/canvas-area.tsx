"use client";

import type { CanvasElement } from "@/lib/types";
import React, { useRef } from "react";
import { CanvasItem } from "./canvas-item";

interface CanvasAreaProps {
  elements: CanvasElement[];
  background: string;
  selectedElementId: string | null;
  onUpdateElement: (id: string, props: Partial<CanvasElement>) => void;
  onDeleteElement: (id:string) => void;
  onSelectElement: (id: string | null) => void;
}

export function CanvasArea({
  elements,
  background,
  selectedElementId,
  onUpdateElement,
  onDeleteElement,
  onSelectElement,
}: CanvasAreaProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === canvasRef.current) {
      onSelectElement(null);
    }
  }

  return (
    <div
      id="canvas-area"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{
        background: background.startsWith('data:') ? `url('${background}')` : background,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onClick={handleCanvasClick}
    >
      {elements.map((element) => (
        <CanvasItem
          key={element.id}
          element={element}
          onUpdate={onUpdateElement}
          onDelete={onDeleteElement}
          isSelected={element.id === selectedElementId}
          onSelect={onSelectElement}
        />
      ))}
    </div>
  );
}
