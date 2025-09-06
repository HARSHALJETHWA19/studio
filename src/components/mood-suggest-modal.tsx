"use client";

import { moodAutoSuggest } from "@/ai/flows/mood-auto-suggest";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Plus } from "lucide-react";

interface MoodSuggestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canvasText: string;
  onAddElement: (type: 'text' | 'image', content: string) => void;
}

type Suggestions = {
  moods: string[];
  images: string[];
  quotes: string[];
};

export function MoodSuggestModal({ open, onOpenChange, canvasText, onAddElement }: MoodSuggestModalProps) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && canvasText) {
      setLoading(true);
      setSuggestions(null);
      setError(null);
      moodAutoSuggest({ text: canvasText })
        .then((result) => setSuggestions(result))
        .catch(() => setError("Failed to get suggestions. Please try again."))
        .finally(() => setLoading(false));
    } else if (open && !canvasText) {
        setError("Add some text to your canvas to get suggestions.");
    }
  }, [open, canvasText]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>AI Suggestions</DialogTitle>
          <DialogDescription>
            Here are some AI-powered suggestions based on your canvas content.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-8">
            {loading && <div className="flex justify-center items-center h-48"><Spinner className="w-8 h-8" /></div>}
            {error && <div className="text-destructive text-center">{error}</div>}
            
            {suggestions && (
              <>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Suggested Moods</h3>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.moods.map((mood) => (
                      <Badge key={mood} variant="secondary">{mood}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Suggested Images</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {suggestions.images.map((imgUrl) => (
                      <div key={imgUrl} className="relative group aspect-square">
                        <Image src={imgUrl} alt="AI suggested image" fill className="object-cover rounded-md" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="icon" variant="outline" onClick={() => onAddElement('image', imgUrl)}>
                            <Plus />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Suggested Quotes</h3>
                  <div className="space-y-4">
                    {suggestions.quotes.map((quote) => (
                       <div key={quote} className="group flex items-start gap-4">
                        <blockquote className="p-4 bg-muted rounded-r-lg border-l-4 border-primary italic flex-1">
                          {quote}
                        </blockquote>
                         <Button size="icon" variant="outline" className="opacity-0 group-hover:opacity-100" onClick={() => onAddElement('text', `<blockquote>${quote}</blockquote>`)}>
                            <Plus />
                          </Button>
                       </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
