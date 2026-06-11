'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from 'lucide-react';
import type { Paper } from '@/types/paper';

const SOURCE_NODE_COLORS: Record<string, string> = {
  arXiv: '#10b981',
  INSPIRE: '#8b5cf6',
  CORE: '#f97316',
  'NASA ADS': '#0ea5e9',
  CERN: '#ef4444',
  DOAJ: '#14b8a6',
  Unpaywall: '#f59e0b',
};

const MAX_PAPERS = 20;
const SVG_WIDTH = 700;
const SVG_HEIGHT = 420;

interface Node {
  paper: Paper;
  x: number;
  y: number;
  r: number;
  color: string;
}

interface Edge {
  from: number;
  to: number;
}

interface CitationGraphProps {
  papers: Paper[];
  onPaperClick?: (paper: Paper) => void;
}

function computeLayout(papers: Paper[]): { nodes: Node[]; edges: Edge[] } {
  const limited = papers.slice(0, MAX_PAPERS);
  const cx = SVG_WIDTH / 2;
  const cy = SVG_HEIGHT / 2;
  const radius = Math.min(cx, cy) - 50;

  // Circular layout
  const nodes: Node[] = limited.map((paper, i) => {
    const angle = (2 * Math.PI * i) / limited.length - Math.PI / 2;
    const r = Math.max(12, Math.min(28, 12 + (paper.citations ?? 0) * 0.3));
    return {
      paper,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
      r,
      color: SOURCE_NODE_COLORS[paper.source] || '#6b7280',
    };
  });

  // Connect papers by shared authors or categories
  const edges: Edge[] = [];
  const edgeSet = new Set<string>();

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const sharedAuthors = nodes[i].paper.authors.some((a) =>
        nodes[j].paper.authors.some((b) => a === b)
      );
      const sharedCategories = nodes[i].paper.categories.some((c) =>
        nodes[j].paper.categories.includes(c)
      );

      if (sharedAuthors || sharedCategories) {
        const key = `${i}-${j}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push({ from: i, to: j });
        }
      }
    }
  }

  return { nodes, edges };
}

export function CitationGraph({ papers, onPaperClick }: CitationGraphProps) {
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const displayPapers = useMemo(() => papers.slice(0, MAX_PAPERS), [papers]);
  const { nodes, edges } = useMemo(
    () => computeLayout(displayPapers),
    [displayPapers]
  );

  const handleNodeHover = useCallback(
    (idx: number | null, event?: React.MouseEvent) => {
      setHoveredNode(idx);
      if (idx !== null && event && svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setTooltipPos({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
      }
    },
    []
  );

  if (papers.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Network className="h-5 w-5" />
            Citation Graph
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            Search for papers to see their relationships
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Network className="h-5 w-5" />
            Citation Graph
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            {displayPapers.length} paper{displayPapers.length !== 1 ? 's' : ''}
            {papers.length > MAX_PAPERS && ` (of ${papers.length})`}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-3">
          {['arXiv', 'INSPIRE', 'CORE'].map((source) => (
            <div key={source} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: SOURCE_NODE_COLORS[source] }}
              />
              {source}
            </div>
          ))}
        </div>

        {/* SVG Graph */}
        <div className="w-full overflow-x-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-auto min-w-[400px]"
            role="img"
            aria-label="Citation relationship graph"
          >
            {/* Edges */}
            {edges.map((edge, i) => {
              const isHighlighted =
                hoveredNode !== null &&
                (edge.from === hoveredNode || edge.to === hoveredNode);
              return (
                <line
                  key={`edge-${i}`}
                  x1={nodes[edge.from].x}
                  y1={nodes[edge.from].y}
                  x2={nodes[edge.to].x}
                  y2={nodes[edge.to].y}
                  stroke={
                    isHighlighted
                      ? 'hsl(var(--foreground))'
                      : 'hsl(var(--muted-foreground) / 0.2)'
                  }
                  strokeWidth={isHighlighted ? 1.5 : 0.8}
                  className="transition-all duration-150"
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node, i) => {
              const isHovered = hoveredNode === i;
              const isConnected =
                hoveredNode !== null &&
                edges.some(
                  (e) =>
                    (e.from === hoveredNode && e.to === i) ||
                    (e.to === hoveredNode && e.from === i)
                );
              const dimmed =
                hoveredNode !== null && !isHovered && !isConnected;

              return (
                <g
                  key={`node-${i}`}
                  className="cursor-pointer"
                  onMouseEnter={(e) => handleNodeHover(i, e)}
                  onMouseLeave={() => handleNodeHover(null)}
                  onClick={() => onPaperClick?.(node.paper)}
                  opacity={dimmed ? 0.25 : 1}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r + (isHovered ? 3 : 0)}
                    fill={node.color}
                    fillOpacity={isHovered ? 1 : 0.7}
                    stroke={node.color}
                    strokeWidth={isHovered ? 2.5 : 1}
                    className="transition-all duration-150"
                  />
                  {/* Citation count inside node (if big enough) */}
                  {node.r >= 16 && node.paper.citations !== null && (
                    <text
                      x={node.x}
                      y={node.y + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="fill-white text-[10px] font-semibold pointer-events-none select-none"
                    >
                      {node.paper.citations}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Tooltip */}
            {hoveredNode !== null && (
              <g>
                <rect
                  x={Math.min(tooltipPos.x + 12, SVG_WIDTH - 260)}
                  y={Math.max(tooltipPos.y - 40, 10)}
                  width={248}
                  height={36}
                  rx={6}
                  fill="hsl(var(--popover))"
                  stroke="hsl(var(--border))"
                  strokeWidth={1}
                />
                <text
                  x={Math.min(tooltipPos.x + 20, SVG_WIDTH - 252)}
                  y={Math.max(tooltipPos.y - 18, 32)}
                  fill="hsl(var(--popover-foreground))"
                  fontSize={12}
                  className="pointer-events-none select-none"
                >
                  {nodes[hoveredNode].paper.title.length > 40
                    ? nodes[hoveredNode].paper.title.substring(0, 37) + '...'
                    : nodes[hoveredNode].paper.title}
                </text>
              </g>
            )}
          </svg>
        </div>

        <p className="text-xs text-muted-foreground mt-2">
          Nodes are connected by shared authors or categories. Node size reflects citation count.
        </p>
      </CardContent>
    </Card>
  );
}