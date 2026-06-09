'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { TreeNode, TreeNodeData } from './tree-node';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface FamilyTreeProps {
  tree: TreeNodeData[];
  onNodeClick?: (person: TreeNodeData) => void;
}

export function FamilyTree({ tree, onNodeClick }: FamilyTreeProps) {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [scrollStart, setScrollStart] = useState({ x: 0, y: 0 });

  const zoomIn = useCallback(() => setScale(s => Math.min(s + 0.15, 2)), []);
  const zoomOut = useCallback(() => setScale(s => Math.max(s - 0.15, 0.3)), []);
  const zoomReset = useCallback(() => {
    setScale(1);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.08 : 0.08;
        setScale(s => Math.min(Math.max(s + delta, 0.3), 2));
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      setScrollStart({
        x: containerRef.current?.scrollLeft || 0,
        y: containerRef.current?.scrollTop || 0,
      });
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning || !containerRef.current) return;
    const dx = e.clientX - panStart.x;
    const dy = e.clientY - panStart.y;
    containerRef.current.scrollLeft = scrollStart.x - dx;
    containerRef.current.scrollTop = scrollStart.y - dy;
  }, [isPanning, panStart, scrollStart]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  if (!tree || tree.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <p>Pohon keluarga kosong. Tambahkan anggota untuk memulai.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Zoom Controls */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1 bg-background/80 backdrop-blur-sm rounded-lg border p-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomIn}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomOut}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={zoomReset}>
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Tree Container */}
      <div
        ref={containerRef}
        className="overflow-auto border rounded-lg bg-gradient-to-br from-amber-50/50 to-orange-50/30 dark:from-gray-900 dark:to-gray-950"
        style={{ height: 'calc(100vh - 280px)', minHeight: '400px', cursor: isPanning ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          className="inline-flex justify-center p-8 sm:p-12 min-w-full"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }}
        >
          <div className="flex flex-col items-center gap-0">
            {tree.map((root, index) => (
              <TreeBranch key={root.id} person={root} onNodeClick={onNodeClick} isLast={index === tree.length - 1} />
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-2 text-center">
        Gunakan Ctrl+Scroll untuk zoom. Klik dan seret untuk menggeser. Klik anggota untuk melihat detail.
      </p>
    </div>
  );
}

function TreeBranch({
  person,
  onNodeClick,
  isLast = true,
}: {
  person: TreeNodeData;
  onNodeClick?: (person: TreeNodeData) => void;
  isLast?: boolean;
}) {
  const hasSpouse = !!person.spouse;
  const hasChildren = person.children && person.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Person + Spouse row */}
      <div className="flex items-start">
        {/* Person */}
        <div className="relative">
          <TreeNode person={person} onClick={onNodeClick} />
          {/* Connection line to spouse */}
          {hasSpouse && (
            <div className="absolute top-1/2 -right-2 w-4 h-[2px] bg-amber-400 dark:bg-amber-600" />
          )}
        </div>
        {/* Spouse */}
        {hasSpouse && (
          <div className="ml-4">
            <TreeNode person={person.spouse!} isSpouse onClick={onNodeClick} />
          </div>
        )}
      </div>

      {/* Children section */}
      {hasChildren && (
        <div className="flex flex-col items-center">
          {/* Vertical line down from parent */}
          <div className="w-[2px] h-6 bg-amber-400 dark:bg-amber-600" />

          {/* Horizontal line spanning all children */}
          <div className="relative">
            {person.children.length > 1 && (
              <div
                className="absolute top-0 h-[2px] bg-amber-400 dark:bg-amber-600"
                style={{
                  left: '0',
                  right: '0',
                }}
              />
            )}
            {/* Children container */}
            <div className="flex items-start gap-2 sm:gap-4">
              {person.children.map((child, index) => (
                <div key={child.id} className="flex flex-col items-center">
                  {/* Vertical line up to horizontal connector */}
                  <div className="w-[2px] h-4 bg-amber-400 dark:bg-amber-600" />
                  <TreeBranch
                    person={child}
                    onNodeClick={onNodeClick}
                    isLast={index === person.children.length - 1}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
