import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  Pause, 
  SkipForward, 
  RotateCcw, 
  X,
  Zap,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const SimulationControls = memo(() => {
  const {
    isSimulating,
    simulationSpeed,
    currentSimulationStep,
    simulationSteps,
    nodes,
    canvasMode,
    startSimulation,
    stopSimulation,
    stepSimulation,
    setSimulationSpeed,
    resetSimulation,
    setCanvasMode,
  } = useWorkflowStore();

  const progress = nodes.length > 0 ? (currentSimulationStep / nodes.length) * 100 : 0;
  const completedSteps = simulationSteps.filter(s => s.status === 'completed').length;

  return (
    <AnimatePresence>
      {canvasMode === 'simulate' && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-panel p-4 min-w-[400px]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={cn(
                  'p-1.5 rounded-lg',
                  isSimulating ? 'bg-sim-running/20' : 'bg-muted'
                )}>
                  <Zap className={cn(
                    'w-4 h-4',
                    isSimulating ? 'text-sim-running animate-pulse' : 'text-muted-foreground'
                  )} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Simulation</h3>
                  <p className="text-xs text-muted-foreground">
                    {isSimulating ? 'Running...' : 'Paused'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  stopSimulation();
                  resetSimulation();
                  setCanvasMode('edit');
                }}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Progress */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-mono text-foreground">{completedSteps}/{nodes.length}</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="text-xs gap-1">
                <CheckCircle2 className="w-3 h-3 text-sim-running" />
                {completedSteps} completed
              </Badge>
              <Badge variant="secondary" className="text-xs gap-1">
                <Clock className="w-3 h-3" />
                {simulationSteps.reduce((acc, s) => acc + s.duration, 0).toFixed(0)}ms
              </Badge>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant={isSimulating ? 'secondary' : 'default'}
                size="sm"
                onClick={() => isSimulating ? stopSimulation() : startSimulation()}
                className="flex-1"
              >
                {isSimulating ? (
                  <>
                    <Pause className="w-4 h-4 mr-1.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-1.5" />
                    Run
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={stepSimulation}
                disabled={isSimulating || currentSimulationStep >= nodes.length}
              >
                <SkipForward className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetSimulation}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* Speed Control */}
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-muted-foreground">Speed</span>
                <span className="font-mono text-foreground">{simulationSpeed}x</span>
              </div>
              <Slider
                value={[simulationSpeed]}
                onValueChange={([value]) => setSimulationSpeed(value)}
                min={0.5}
                max={5}
                step={0.5}
                className="w-full"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

SimulationControls.displayName = 'SimulationControls';
