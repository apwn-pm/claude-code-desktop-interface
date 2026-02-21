"use client";

import React from "react";
import { Sidebar } from "@/components/common/Sidebar";
import { StatusBar } from "@/components/common/StatusBar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar - Responsive: hidden on mobile, visible on tablet and up */}
      <div className="hidden md:flex w-64 lg:w-64 flex-shrink-0 flex flex-col border-r border-border">
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Content area - Properly scrollable without overflow issues */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </main>

        {/* Status bar - Fixed bottom */}
        <StatusBar />
      </div>
    </div>
  );
}
