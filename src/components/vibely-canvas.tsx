
"use client";

import React, { useState, useCallback, useEffect } from 'react';
import type { CanvasElement } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { CanvasToolbar } from './canvas-toolbar';
import { CanvasArea } from './canvas-area';
import { MoodSuggestModal } from './mood-suggest-modal';
import { ThematicClusteringModal } from './thematic-clustering-modal';
import { useToast } from '@/hooks/use-toast';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function VibelyCanvas() {
  const [elements, setElements] = useLocalStorage<CanvasElement[]>('vibely-canvas-elements', []);
  const [background, setBackground] = useLocalStorage<string>('vibely-canvas-background', '#F2F2F2');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const [moodSuggestOpen, setMoodSuggestOpen] = useState(false);
  const [thematicClusteringOpen, setThematicClusteringOpen] = useState(false);
  
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const { toast } = useToast();

  const addElement = useCallback((type: 'text' | 'image', content: string, size = { width: 250, height: 150 }) => {
    setElements(prev => {
        const getHighestZIndex = (els: CanvasElement[]) => {
            if (!els || els.length === 0) return 0;
            return els.reduce((maxZ, el) => Math.max(el.zIndex, maxZ), 0);
        };
        const newZIndex = getHighestZIndex(prev) + 1;

        const newElement: CanvasElement = {
          id: crypto.randomUUID(),
          type,
          content,
          position: { x: (window.innerWidth / 2) - 300, y: (window.innerHeight / 2) - 200 },
          size,
          zIndex: newZIndex
        };
        setSelectedElementId(newElement.id);
        return [...prev, newElement];
    });
  }, [setElements]);

  const addText = useCallback(() => addElement('text', '<p>Start writing...</p>', { width: 250, height: 100 }), [addElement]);
  
  const addImage = useCallback(() => {
    const url = prompt("Enter image URL:", "https://picsum.photos/400/300");
    if (url) {
      addElement('image', url, { width: 400, height: 300 });
    }
  }, [addElement]);

  const updateElement = useCallback((id: string, props: Partial<CanvasElement>) => {
    setElements(prev => prev.map(el => (el.id === id ? { ...el, ...props } : el)));
  }, [setElements]);

  const deleteElement = useCallback((id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  }, [selectedElementId, setElements]);

  const selectElement = useCallback((id: string | null) => {
    setSelectedElementId(id);
    if (id) {
        setElements(prev => {
            const currentHighestZ = prev.reduce((maxZ, el) => Math.max(el.zIndex, maxZ), 0);
            const currentElement = prev.find(el => el.id === id);
            
            if (currentElement && currentElement.zIndex < currentHighestZ) {
                return prev.map(el => (el.id === id ? { ...el, zIndex: currentHighestZ + 1 } : el));
            }
            return prev;
        });
    }
  }, [setElements]);

  const getCanvasText = useCallback(() => elements
    .filter(el => el.type === 'text')
    .map(el => el.content.replace(/<[^>]+>/g, ' '))
    .join('\n'), [elements]);

  const handleSetBackground = useCallback((newBackground: string) => {
    setBackground(newBackground);
  }, [setBackground]);

  const handleExport = useCallback(async (format: 'png' | 'pdf') => {
    setSelectedElementId(null);
    await new Promise(resolve => setTimeout(resolve, 100)); // wait for selection state to clear

    const canvasEl = document.getElementById('canvas-area');
    if (!canvasEl) return;
    
    try {
        let maxWidth = 0;
        let maxHeight = 0;

        elements.forEach(el => {
            const elRight = el.position.x + el.size.width;
            const elBottom = el.position.y + el.size.height;
            if (elRight > maxWidth) maxWidth = elRight;
            if (elBottom > maxHeight) maxHeight = elBottom;
        });
        
        // Add some padding
        maxWidth += 50;
        maxHeight += 50;

        // Ensure minimum size is the viewport size
        maxWidth = Math.max(canvasEl.offsetWidth, maxWidth);
        maxHeight = Math.max(canvasEl.offsetHeight, maxHeight);

        const canvas = await html2canvas(canvasEl, {
            useCORS: true,
            allowTaint: true,
            scale: 2, 
            backgroundColor: null,
            width: maxWidth,
            height: maxHeight,
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
            onclone: (document) => {
                document.querySelectorAll('img').forEach(img => {
                    if (img.crossOrigin !== 'anonymous') {
                        img.crossOrigin = 'anonymous';
                    }
                });
            }
        });
        const imgData = canvas.toDataURL('image/png');

        if (format === 'png') {
            const link = document.createElement('a');
            link.download = 'aura-board.png';
            link.href = imgData;
            link.click();
        } else {
            const pdf = new jsPDF({
                orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height],
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save('aura-board.pdf');
        }
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Export failed', description: 'Could not export canvas. Check console for details.'})
    }
  }, [toast, elements]);

  const openMoodSuggest = useCallback(() => setMoodSuggestOpen(true), []);
  const openThematicClustering = useCallback(() => setThematicClusteringOpen(true), []);

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <CanvasToolbar
        onAddText={addText}
        onAddImage={addImage}
        onOpenMoodSuggest={openMoodSuggest}
        onOpenThematicClustering={openThematicClustering}
        onSetBackground={handleSetBackground}
        onExport={handleExport}
      />
      <CanvasArea
        elements={elements}
        background={background}
        selectedElementId={selectedElementId}
        onUpdateElement={updateElement}
        onDeleteElement={deleteElement}
        onSelectElement={selectElement}
      />
      <MoodSuggestModal
        open={moodSuggestOpen}
        onOpenChange={setMoodSuggestOpen}
        canvasText={getCanvasText()}
        onAddElement={addElement}
      />
      <ThematicClusteringModal
        open={thematicClusteringOpen}
        onOpenChange={setThematicClusteringOpen}
        elements={elements}
      />
    </div>
  );
}

    