
"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HelpCircle, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function AppHeader({ className }: { className?: string }) {
  const { toast } = useToast();
  const handleNotImplemented = () => {
    toast({
      title: "Not Implemented",
      description: "This feature is not yet available.",
    });
  };

  return (
    <header className={cn("flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6", className)}>
      <SidebarTrigger className="shrink-0 md:hidden" />
      <div className="w-full flex-1">
        <h1 className="font-semibold text-lg">Home</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleNotImplemented}>
          <Share2 className="mr-2 size-4" />
          Share
        </Button>
        <Button variant="ghost" size="icon" onClick={handleNotImplemented}>
          <HelpCircle className="size-5" />
        </Button>
        <Avatar className="size-9">
          <AvatarImage src="https://picsum.photos/100" data-ai-hint="person face" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
