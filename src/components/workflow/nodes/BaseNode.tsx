import { memo, ReactNode } from 'react';
import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertCircle, Clock, Loader2 } from 'lucide-react';

interface BaseNodeProps {
  children: ReactNode;
  nodeType: string;
  icon: ReactNode;
  color: 'start' | 'task' | 'approval' | 'automated' | 'conditional' | 'parallel' | 'end';
  hasSource?: boolean;
  hasTarget?: boolean;
  data: { label: string; configured: boolean; status?: string };
  selected?: boolean;
  multipleOutputs?: number;
}

const colorClasses = {
  start: 'border-node-start bg-node-start-bg',
  task: 'border-node-task bg-node-task-bg',
  approval: 'border-node-approval bg-node-approval-bg',
  automated: 'border-node-automated bg-node-automated-bg',
  conditional: 'border-node-conditional bg-node-conditional-bg',
  parallel: 'border-node-parallel bg-node-parallel-bg',
  end: 'border-node-end bg-node-end-bg',
};

const iconColorClasses = {
  start: 'text-node-start', task: 'text-node-task', approval: 'text-node-approval',
  automated: 'text-node-automated', conditional: 'text-node-conditional',
  parallel: 'text-node-parallel', end: 'text-node-end',
};

export const BaseNode = memo<BaseNodeProps>(({ children, nodeType, icon, color, hasSource = true, hasTarget = true, data, selected, multipleOutputs }) => {
  return (
    <div className={cn('relative min-w-[180px] max-w-[280px] rounded-lg border-2 transition-all duration-200 shadow-node hover:shadow-lg', colorClasses[color], selected && 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-105')}>
      {hasTarget && <Handle type="target" position={Position.Left} className="!w-3 !h-3 !border-2 !border-border !bg-card" />}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className={cn('p-1.5 rounded-md bg-background/50', iconColorClasses[color])}>{icon}</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{nodeType}</p>
            <p className="text-sm font-semibold text-foreground truncate">{data.label}</p>
          </div>
        </div>
        {children}
        <div className={cn('absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-background', data.configured ? 'bg-sim-running' : 'bg-sim-paused')} />
      </div>
      {hasSource && !multipleOutputs && <Handle type="source" position={Position.Right} className="!w-3 !h-3 !border-2 !border-border !bg-card" />}
      {multipleOutputs && Array.from({ length: multipleOutputs }).map((_, i) => (
        <Handle key={i} type="source" position={Position.Right} id={`output-${i}`} className="!w-3 !h-3 !border-2 !border-border !bg-card" style={{ top: `${((i + 1) / (multipleOutputs + 1)) * 100}%` }} />
      ))}
    </div>
  );
});

BaseNode.displayName = 'BaseNode';
