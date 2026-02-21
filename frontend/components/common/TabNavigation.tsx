"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface Tab {
  id: string;
  label: string;
  icon: string;
  href: string;
}

const tabs: Tab[] = [
  { id: "chat", label: "Chat", icon: "💬", href: "/chat" },
  { id: "workflow", label: "Workflow", icon: "🔧", href: "/workflow" },
  { id: "dashboard", label: "Dashboard", icon: "📊", href: "/dashboard" },
  { id: "docs", label: "Docs", icon: "📖", href: "/docs" },
];

export function TabNavigation() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {tabs.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`flex items-center gap-3 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
