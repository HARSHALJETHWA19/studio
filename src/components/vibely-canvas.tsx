
"use client";

import React, { useState, useCallback, useEffect } from 'react';
import type { CanvasElement } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { CanvasToolbar } from './canvas-toolbar';
import { CanvasArea } from './canvas-area';
import { MoodSuggestModal } from './mood-suggest-modal';
import { ThematicClusteringModal } from './thematic-clustering-modal';
import { generateBackground } from '@/ai/flows/ai-generated-background';
import { useToast } from '@/hooks/use-toast';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export function VibelyCanvas() {
  const [elements, setElements] = useLocalStorage<CanvasElement[]>('vibely-canvas-elements', []);
  const [background, setBackground] = useLocalStorage<string>('vibely-canvas-background', '');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const [moodSuggestOpen, setMoodSuggestOpen] = useState(false);
  const [thematicClusteringOpen, setThematicClusteringOpen] = useState(false);
  const [isGeneratingBackground, setIsGeneratingBackground] = useState(false);
  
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
          position: { x: window.innerWidth / 2 - 125, y: window.innerHeight / 2 - 75 },
          size,
          zIndex: newZIndex
        };
        setSelectedElementId(newElement.id);
        return [...prev, newElement];
    });
  }, [setElements]);

  const addText = useCallback(() => addElement('text', '<h2>Start writing...</h2>', { width: 250, height: 100 }), [addElement]);
  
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
             const getHighestZIndex = (els: CanvasElement[]) => {
                if (!els || els.length === 0) return 0;
                return els.reduce((maxZ, el) => Math.max(el.zIndex, maxZ), 0);
            };
            const maxZ = getHighestZIndex(prev);
            const currentElement = prev.find(el => el.id === id);
            
            // Only update z-indices if the selected element is not already on top
            if (currentElement && currentElement.zIndex < maxZ) {
                return prev.map(el => (el.id === id ? { ...el, zIndex: maxZ + 1 } : el));
            }
            return prev;
        });
    }
  }, [setElements]);

  const getCanvasText = useCallback(() => elements
    .filter(el => el.type === 'text')
    .map(el => el.content.replace(/<[^>]+>/g, ' '))
    .join('\n'), [elements]);

  const handleGenerateBackground = useCallback(async () => {
    const content = getCanvasText();
    if (!content) {
      toast({ title: "Add text to your canvas", description: "AI needs some text to generate a background." });
      return;
    }
    setIsGeneratingBackground(true);
    try {
      const result = await generateBackground({ moodBoardContent: content });
      setBackground(result.backgroundImageDataUri);
      toast({ title: "Success!", description: "New background generated." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to generate background." });
    } finally {
      setIsGeneratingBackground(false);
    }
  }, [getCanvasText, setBackground, toast]);

  const handleExport = useCallback(async (format: 'png' | 'pdf') => {
    setSelectedElementId(null);
    await new Promise(resolve => setTimeout(resolve, 100)); // wait for selection state to clear

    const canvasEl = document.getElementById('canvas-area');
    if (!canvasEl) return;
    
    try {
        const canvas = await html2canvas(canvasEl, { useCORS: true, allowTaint: true, scale: 2 });
        const imgData = canvas.toDataURL('image/png');

        if (format === 'png') {
            const link = document.createElement('a');
            link.download = 'vibely-canvas.png';
            link.href = imgData;
            link.click();
        } else {
            const pdf = new jsPDF({
                orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height],
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save('vibely-canvas.pdf');
        }
    } catch(e) {
        toast({ variant: 'destructive', title: 'Export failed', description: 'Could not export canvas.'})
    }
  }, [toast]);

  const openMoodSuggest = useCallback(() => setMoodSuggestOpen(true), []);
  const openThematicClustering = useCallback(() => setThematicClusteringOpen(true), []);

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background">
      <CanvasToolbar
        onAddText={addText}
        onAddImage={addImage}
        onOpenMoodSuggest={openMoodSuggest}
        onOpenThematicClustering={openThematicClustering}
        onGenerateBackground={handleGenerateBackground}
        isGeneratingBackground={isGeneratingBackground}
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
