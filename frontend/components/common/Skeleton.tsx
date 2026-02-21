"use client";

import React from "react";

interface SkeletonProps {
  variant?: "text" | "rect" | "circle" | "avatar" | "card";
  width?: string | number;
  height?: string | number;
  className?: string;
  count?: number;
  animation?: "pulse" | "wave";
}

/**
 * Skeleton Loader Component
 * Shows placeholder while content is loading
 */
export function Skeleton({
  variant = "text",
  width,
  height,
  className = "",
  count = 1,
  animation = "pulse",
}: SkeletonProps): React.ReactElement {
  const animationClass = animation === "pulse" ? "animate-pulse" : "";

  const baseClass =
    "bg-slate-200 dark:bg-slate-800 " + animationClass;

  const variantClasses = {
    text: "h-4 rounded",
    rect: "rounded",
    circle: "rounded-full",
    avatar: "rounded-full h-10 w-10",
    card: "rounded-lg h-48",
  };

  const style: React.CSSProperties = {};
  if (width) {
    style.width = typeof width === "number" ? `${width}px` : width;
  }
  if (height) {
    style.height = typeof height === "number" ? `${height}px` : height;
  }

  const skeletonElements = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={`${baseClass} ${variantClasses[variant]} ${className}`}
      style={style}
    />
  ));

  if (count > 1) {
    return <div className="space-y-2">{skeletonElements}</div>;
  }

  return skeletonElements[0];
}

/**
 * Card Skeleton Component
 * Shows placeholder for a card with multiple lines
 */
export function CardSkeleton({ className = "" }: { className?: string }): React.ReactElement {
  return (
    <div className={`bg-white dark:bg-slate-900 rounded-lg p-4 space-y-4 ${className}`}>
      <Skeleton variant="rect" height={24} width="60%" />
      <div className="space-y-2">
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="95%" />
        <Skeleton variant="text" width="90%" />
      </div>
      <Skeleton variant="rect" height={40} />
    </div>
  );
}

/**
 * List Skeleton Component
 * Shows placeholder for a list of items
 */
export function ListSkeleton({
  count = 5,
  className = "",
}: {
  count?: number;
  className?: string;
}): React.ReactElement {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-white dark:bg-slate-900 rounded-lg p-4 flex items-center gap-4">
          <Skeleton variant="circle" width={40} height={40} />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
}
