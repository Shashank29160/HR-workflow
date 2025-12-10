import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { Zap, RefreshCw, AlertTriangle, SkipForward, ArrowLeftRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const errorHandlingConfig = {
  fail: { label: 'Fail', icon: AlertTriangle, className: 'bg-destructive/20 text-destructive' },
  skip: { label: 'Skip', icon: SkipForward, className: 'bg-node-approval/20 text-node-approval' },
  fallback: { label: 'Fallback', icon: ArrowLeftRight, className: 'bg-node-task/20 text-node-task' },
};

interface AutomatedNodeProps {
  data: {
    label: string;
    configured: boolean;
    status?: string;
    description?: string;
    actionLabel?: string;
    errorHandling: 'fail' | 'skip' | 'fallback';
    retryConfig?: { maxAttempts: number };
  };
  selected?: boolean;
}

export const AutomatedNode = memo<AutomatedNodeProps>(({ data, selected }) => {
  const errorConfig = errorHandlingConfig[data.errorHandling] || errorHandlingConfig.fail;
  const ErrorIcon = errorConfig.icon;
  
  return (
    <BaseNode
      nodeType="Automation"
      icon={<Zap className="w-4 h-4" />}
      color="automated"
      data={data}
      selected={selected}
    >
      <div className="space-y-2">
        {data.actionLabel && (
          <p className="text-xs text-foreground font-medium">{data.actionLabel}</p>
        )}
        
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0 border-0 gap-1', errorConfig.className)}>
            <ErrorIcon className="w-3 h-3" />
            {errorConfig.label}
          </Badge>
        </div>

        {data.retryConfig && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <RefreshCw className="w-3 h-3" />
            {data.retryConfig.maxAttempts} retries
          </div>
        )}
      </div>
    </BaseNode>
  );
});

AutomatedNode.displayName = 'AutomatedNode';
