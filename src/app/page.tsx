
"use client";

import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CircleDot, Home as HomeIcon, Plus, Search, Settings } from "lucide-react";
import { VibelyCanvas } from "@/components/vibely-canvas";
import { AppHeader } from "@/components/app-header";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { toast } = useToast();
  const auras = [
    { id: 1, name: "Productivity", color: "text-blue-500" },
    { id: 2, name: "Design Inspiration", color: "text-purple-500" },
    { id: 3, name: "Meeting Notes", color: "text-green-500" },
    { id: 4, name: "Vacation Planning", color: "text-yellow-500" },
  ];

  const handleNotImplemented = () => {
    toast({
      title: "Not Implemented",
      description: "This feature is not yet available.",
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <SidebarProvider>
        <Sidebar className="hide-on-export">
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <Avatar className="size-8">
                <AvatarImage src="https://picsum.photos/100" alt="Aura" data-ai-hint="logo abstract" />
                <AvatarFallback>A</AvatarFallback>
              </Avatar>
              <span className="text-lg font-semibold">Aura</span>
            </div>
            <Button variant="outline" size="sm" className="w-full" onClick={handleNotImplemented}>
              <Plus className="mr-2 size-4" />
              New Aura
            </Button>
          </SidebarHeader>
          <SidebarContent>
            <div className="p-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  placeholder="Search..."
                  className="w-full rounded-lg bg-background pl-8 h-9"
                />
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Home" isActive>
                  <HomeIcon />
                  <span className="truncate">Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {auras.map((aura) => (
                <SidebarMenuItem key={aura.id}>
                  <SidebarMenuButton tooltip={aura.name} onClick={handleNotImplemented}>
                    <CircleDot className={aura.color} />
                    <span className="truncate">{aura.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings" onClick={handleNotImplemented}>
                  <Settings />
                  <span className="truncate">Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <AppHeader className="hide-on-export" />
          <main className="flex-1 relative" id="main-content">
            <VibelyCanvas />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
