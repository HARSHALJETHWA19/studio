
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
    
    const exportArea = document.getElementById('main-content');
    if (!exportArea) {
      toast({ variant: 'destructive', title: 'Export failed', description: 'Could not find the content area to export.'});
      return;
    }

    document.body.classList.add('exporting');
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
        const canvas = await html2canvas(exportArea, {
            useCORS: true,
            allowTaint: true,
            scale: 2,
            logging: true,
            width: exportArea.scrollWidth,
            height: exportArea.scrollHeight,
        });

        if (format === 'png') {
            const imgData = canvas.toDataURL('image/png');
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
            pdf.addImage(canvas, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save('aura-board.pdf');
        }
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Export failed', description: 'Could not export canvas. Check console for details.'})
    } finally {
      document.body.classList.remove('exporting');
    }
  }, [toast]);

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
