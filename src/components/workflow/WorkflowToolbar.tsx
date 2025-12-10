import { memo } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize,
  Play,
  Save,
  MoreHorizontal,
  Grid3X3,
  MousePointer,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorkflowToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  zoomLevel: number;
}

export const WorkflowToolbar = memo<WorkflowToolbarProps>(({
  onZoomIn,
  onZoomOut,
  onFitView,
  zoomLevel,
}) => {
  const { 
    canvasMode, 
    setCanvasMode, 
    startSimulation,
    isDirty,
    nodes,
  } = useWorkflowStore();

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
      <div className="flex items-center gap-1 bg-card/95 backdrop-blur-xl border border-border rounded-lg shadow-panel p-1">
        {/* Selection Tools */}
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-8 px-3 gap-1.5',
            canvasMode === 'edit' && 'bg-accent'
          )}
          onClick={() => setCanvasMode('edit')}
        >
          <MousePointer className="w-4 h-4" />
          <span className="text-xs">Edit</span>
        </Button>

        <Separator orientation="vertical" className="h-6" />

        {/* Zoom Controls */}
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onZoomOut}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-xs font-mono text-muted-foreground min-w-[40px] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onZoomIn}>
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onFitView}>
            <Maximize className="w-4 h-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Undo/Redo */}
        <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" disabled>
          <Redo2 className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        {/* Simulate */}
        <Button
          variant={canvasMode === 'simulate' ? 'default' : 'ghost'}
          size="sm"
          className="h-8 px-3 gap-1.5"
          onClick={() => {
            if (canvasMode === 'simulate') {
              setCanvasMode('edit');
            } else {
              startSimulation();
            }
          }}
          disabled={nodes.length === 0}
        >
          <Play className="w-4 h-4" />
          <span className="text-xs">Simulate</span>
        </Button>

        {/* Save Indicator */}
        {isDirty && (
          <>
            <Separator orientation="vertical" className="h-6" />
            <Badge variant="secondary" className="text-xs bg-sim-paused/20 text-sim-paused">
              Unsaved
            </Badge>
          </>
        )}
      </div>
    </div>
  );
});

WorkflowToolbar.displayName = 'WorkflowToolbar';
