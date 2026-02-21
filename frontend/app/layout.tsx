import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ErrorBoundary as EB } from "@/components/common/ErrorBoundary";
import { ClientErrorLogger } from "@/components/common/ClientErrorLogger";

const ErrorBoundary = EB as any;

export const metadata: Metadata = {
  title: "Claude Code Desktop Interface",
  description: "Modern SaaS-like interface for Claude Code",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Theme script - Run immediately to prevent FOUC */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const isDark = localStorage.getItem('darkMode') === 'true' ||
                                (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })()
            `,
          }}
        />
      </head>
      <body>
        <ErrorBoundary>
          <AppProvider>
            <ClientErrorLogger />
            {children}
          </AppProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
