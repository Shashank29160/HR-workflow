import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { GitMerge, Split, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ParallelNodeProps {
  data: {
    label: string;
    configured: boolean;
    status?: string;
    mode: 'split' | 'join';
    waitFor: 'all' | 'any' | 'count';
    waitCount?: number;
    timeoutMinutes?: number;
    branches?: string[];
  };
  selected?: boolean;
}

export const ParallelNode = memo<ParallelNodeProps>(({ data, selected }) => {
  const numOutputs = data.mode === 'split' ? Math.max(2, data.branches?.length || 2) : 1;
  
  return (
    <BaseNode
      nodeType={data.mode === 'split' ? 'Split' : 'Join'}
      icon={data.mode === 'split' ? <Split className="w-4 h-4" /> : <GitMerge className="w-4 h-4" />}
      color="parallel"
      data={data}
      selected={selected}
      multipleOutputs={data.mode === 'split' ? numOutputs : undefined}
    >
      <div className="space-y-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-node-parallel/20 text-node-parallel border-0">
          Wait for {data.waitFor}
        </Badge>

        {data.timeoutMinutes && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="w-3 h-3" />
            {data.timeoutMinutes}m timeout
          </div>
        )}
      </div>
    </BaseNode>
  );
});

ParallelNode.displayName = 'ParallelNode';
