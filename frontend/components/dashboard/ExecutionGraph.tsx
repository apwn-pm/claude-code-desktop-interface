"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { Task, TaskGraph, GraphNode, GraphEdge } from "@claude-code-desktop/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { calculateGraphLayout, getNodeColor, getNodeTextColor, getConnectedNodes } from "@/lib/graph-layout";
import { Zap, Eye } from "lucide-react";

interface ExecutionGraphProps {
  tasks: Task[];
  onTaskSelect?: (taskId: string) => void;
  selectedTaskId?: string;
  loading?: boolean;
}

interface NodePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

const NODE_WIDTH = 200;
const NODE_HEIGHT = 80;
const PADDING = 40;

export function ExecutionGraph({
  tasks,
  onTaskSelect,
  selectedTaskId,
  loading = false,
}: ExecutionGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [graph, setGraph] = useState<TaskGraph | null>(null);
  const [connectedNodes, setConnectedNodes] = useState<{
    upstream: string[];
    downstream: string[];
  }>({ upstream: [], downstream: [] });

  // Calculate layout
  useEffect(() => {
    if (tasks.length === 0) {
      setGraph(null);
      return;
    }
    const newGraph = calculateGraphLayout(tasks);
    setGraph(newGraph);
  }, [tasks]);

  // Update connected nodes when selection changes
  useEffect(() => {
    if (selectedTaskId && tasks.length > 0) {
      const connected = getConnectedNodes(selectedTaskId, tasks);
      setConnectedNodes(connected);
    } else {
      setConnectedNodes({ upstream: [], downstream: [] });
    }
  }, [selectedTaskId, tasks]);

  // Draw graph
  useEffect(() => {
    if (!canvasRef.current || !graph || graph.nodes.length === 0) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    if (containerRef.current) {
      canvas.width = containerRef.current.clientWidth;
      canvas.height = containerRef.current.clientHeight;
    }

    // Clear canvas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw light grid
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw edges first
    graph.edges.forEach(edge => {
      const sourceNode = graph.nodes.find(n => n.id === edge.source);
      const targetNode = graph.nodes.find(n => n.id === edge.target);

      if (!sourceNode || !targetNode) return;

      const fromX = (sourceNode.x || 0) * zoom + pan.x;
      const fromY = (sourceNode.y || 0) * zoom + pan.y;
      const toX = (targetNode.x || 0) * zoom + pan.x;
      const toY = (targetNode.y || 0) * zoom + pan.y;

      // Determine edge color based on selection and connection
      let edgeColor = "#cccccc";
      if (selectedTaskId) {
        if (
          connectedNodes.upstream.includes(edge.source) ||
          connectedNodes.upstream.includes(edge.target) ||
          connectedNodes.downstream.includes(edge.source) ||
          connectedNodes.downstream.includes(edge.target)
        ) {
          edgeColor = "#2563eb"; // Blue for connected
        } else {
          edgeColor = "#e5e7eb"; // Light gray for unconnected
        }
      } else if (hoveredNodeId && (hoveredNodeId === edge.source || hoveredNodeId === edge.target)) {
        edgeColor = "#2563eb"; // Blue for hovered connections
      }

      // Draw edge with arrow
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = 2 * zoom;
      ctx.setLineDash(edge.type === "depends" ? [] : [5, 5]);

      ctx.beginPath();
      ctx.moveTo(fromX + NODE_WIDTH / 2 * zoom, fromY + NODE_HEIGHT / 2 * zoom);
      ctx.lineTo(toX - NODE_WIDTH / 2 * zoom, toY - NODE_HEIGHT / 2 * zoom);
      ctx.stroke();

      ctx.setLineDash([]);

      // Draw arrowhead
      const angle = Math.atan2(toY - fromY, toX - fromX);
      const arrowSize = 10 * zoom;
      ctx.fillStyle = edgeColor;
      ctx.beginPath();
      ctx.moveTo(toX - NODE_WIDTH / 2 * zoom, toY - NODE_HEIGHT / 2 * zoom);
      ctx.lineTo(
        toX - NODE_WIDTH / 2 * zoom - arrowSize * Math.cos(angle - Math.PI / 6),
        toY - NODE_HEIGHT / 2 * zoom - arrowSize * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        toX - NODE_WIDTH / 2 * zoom - arrowSize * Math.cos(angle + Math.PI / 6),
        toY - NODE_HEIGHT / 2 * zoom - arrowSize * Math.sin(angle + Math.PI / 6)
      );
      ctx.fill();
    });

    // Draw nodes
    graph.nodes.forEach(node => {
      const x = (node.x || 0) * zoom + pan.x;
      const y = (node.y || 0) * zoom + pan.y;
      const nodeW = NODE_WIDTH * zoom;
      const nodeH = NODE_HEIGHT * zoom;

      // Determine node color
      let bgColor = getNodeColor(node.status);
      let borderColor = "#333333";
      let borderWidth = 2;

      if (selectedTaskId === node.id) {
        borderColor = "#2563eb";
        borderWidth = 4;
      } else if (
        selectedTaskId &&
        (connectedNodes.upstream.includes(node.id) || connectedNodes.downstream.includes(node.id))
      ) {
        borderWidth = 3;
        borderColor = "#2563eb";
      } else if (hoveredNodeId === node.id) {
        borderWidth = 3;
        borderColor = "#666666";
      }

      // Draw node background with border
      ctx.fillStyle = bgColor;
      ctx.fillRect(x - nodeW / 2, y - nodeH / 2, nodeW, nodeH);

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.strokeRect(x - nodeW / 2, y - nodeH / 2, nodeW, nodeH);

      // Draw text
      ctx.fillStyle = getNodeTextColor(node.status);
      ctx.font = `bold ${14 * zoom}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Truncate text if too long
      const maxWidth = nodeW - 10;
      let displayText = node.label;
      if (displayText.length > 20) {
        displayText = displayText.substring(0, 17) + "...";
      }

      ctx.fillText(displayText, x, y - nodeH / 8);

      // Draw status text
      ctx.font = `${12 * zoom}px sans-serif`;
      ctx.fillStyle = getNodeTextColor(node.status);
      const statusText = node.status.replace(/_/g, " ").toUpperCase();
      ctx.fillText(statusText, x, y + nodeH / 4);

      // Draw progress bar
      if (node.progress && node.progress > 0) {
        const barWidth = nodeW - 10;
        const barHeight = 4 * zoom;
        const barX = x - barWidth / 2;
        const barY = y + nodeH / 2 - 8;

        ctx.fillStyle = "#e5e7eb";
        ctx.fillRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = "#10b981";
        ctx.fillRect(barX, barY, (barWidth * node.progress) / 100, barHeight);
      }
    });
  }, [graph, zoom, pan, selectedTaskId, hoveredNodeId, connectedNodes]);

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.5, Math.min(3, zoom * delta));
    setZoom(newZoom);
  };

  // Mouse pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 2 && e.button !== 1) return; // Only middle or right mouse button
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) {
      // Check if hovering over a node
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let hovered = false;
      if (graph) {
        graph.nodes.forEach(node => {
          const nodeX = (node.x || 0) * zoom + pan.x;
          const nodeY = (node.y || 0) * zoom + pan.y;
          const nodeW = NODE_WIDTH * zoom;
          const nodeH = NODE_HEIGHT * zoom;

          if (
            x >= nodeX - nodeW / 2 &&
            x <= nodeX + nodeW / 2 &&
            y >= nodeY - nodeH / 2 &&
            y <= nodeY + nodeH / 2
          ) {
            setHoveredNodeId(node.id);
            hovered = true;
          }
        });
      }
      if (!hovered) {
        setHoveredNodeId(null);
      }
      return;
    }

    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    setPan({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!canvasRef.current || !graph) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked on a node
    graph.nodes.forEach(node => {
      const nodeX = (node.x || 0) * zoom + pan.x;
      const nodeY = (node.y || 0) * zoom + pan.y;
      const nodeW = NODE_WIDTH * zoom;
      const nodeH = NODE_HEIGHT * zoom;

      if (
        x >= nodeX - nodeW / 2 &&
        x <= nodeX + nodeW / 2 &&
        y >= nodeY - nodeH / 2 &&
        y <= nodeY + nodeH / 2
      ) {
        onTaskSelect?.(node.id);
      }
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Loading execution graph...</p>
        </CardContent>
      </Card>
    );
  }

  if (!graph || graph.nodes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No tasks to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Execution Graph
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetView}
              >
                <Eye className="w-4 h-4 mr-1" />
                Reset View
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="overflow-hidden">
        <div
          ref={containerRef}
          className="w-full bg-white"
          style={{ height: "600px" }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleCanvasClick}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />
        </div>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded"
                style={{ backgroundColor: getNodeColor("pending") }}
              />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded"
                style={{ backgroundColor: getNodeColor("in_progress") }}
              />
              <span className="text-sm text-muted-foreground">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded"
                style={{ backgroundColor: getNodeColor("completed") }}
              />
              <span className="text-sm text-muted-foreground">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded"
                style={{ backgroundColor: getNodeColor("blocked") }}
              />
              <span className="text-sm text-muted-foreground">Blocked</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Scroll to zoom • Right-click drag to pan • Click a node to select
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
