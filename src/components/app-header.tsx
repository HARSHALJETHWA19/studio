
"use client";

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HelpCircle, Share2 } from "lucide-react";

export function AppHeader() {
  const { isMobile } = useSidebar();
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
      <SidebarTrigger className="shrink-0" />
      <div className="w-full flex-1">
        <h1 className="font-semibold text-lg">Home</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm">
          <Share2 className="mr-2 size-4" />
          Share
        </Button>
        <Button variant="ghost" size="icon">
          <HelpCircle className="size-5" />
        </Button>
        <Avatar className="size-9">
          <AvatarImage src="https://picsum.photos/100" />
          <AvatarFallback>U</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
