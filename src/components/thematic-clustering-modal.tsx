"use client";

import { thematicClustering } from "@/ai/flows/thematic-clustering";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Spinner } from "./ui/spinner";
import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import type { CanvasElement } from "@/lib/types";
import { Badge } from "./ui/badge";

interface ThematicClusteringModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  elements: CanvasElement[];
}

type Cluster = {
  theme: string;
  elements: string[];
};

export function ThematicClusteringModal({ open, onOpenChange, elements }: ThematicClusteringModalProps) {
  const [loading, setLoading] = useState(false);
  const [clusters, setClusters] = useState<Cluster[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && elements.length > 0) {
      setLoading(true);
      setClusters(null);
      setError(null);
      
      const elementDescriptions = elements.map(el => 
        el.type === 'image' ? `Image with source: ${el.content}` : el.content.replace(/<[^>]+>/g, '')
      );

      thematicClustering({ elements: elementDescriptions })
        .then((result) => setClusters(result.clusters))
        .catch(() => setError("Failed to generate themes. Please try again."))
        .finally(() => setLoading(false));
    } else if (open) {
      setError("Add some elements to your canvas to generate themes.");
    }
  }, [open, elements]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Thematic Clusters</DialogTitle>
          <DialogDescription>
            Your canvas elements have been grouped into themes by AI.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-4">
            {loading && <div className="flex justify-center items-center h-48"><Spinner className="w-8 h-8" /></div>}
            {error && <div className="text-destructive text-center">{error}</div>}
            {clusters?.map((cluster) => (
              <Card key={cluster.theme}>
                <CardHeader>
                  <CardTitle><Badge>{cluster.theme}</CardTitle></CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc pl-5 space-y-2">
                    {cluster.elements.map((element, index) => (
                      <li key={index} className="text-muted-foreground">{element}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
