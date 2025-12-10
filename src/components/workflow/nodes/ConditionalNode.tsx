import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { GitBranch, ArrowRight } from 'lucide-react';

interface ConditionalNodeProps {
  data: {
    label: string;
    configured: boolean;
    status?: string;
    description?: string;
    conditions: { id: string; label: string }[];
  };
  selected?: boolean;
}

export const ConditionalNode = memo<ConditionalNodeProps>(({ data, selected }) => {
  const numOutputs = Math.max(2, (data.conditions?.length || 0) + 1);
  
  return (
    <BaseNode
      nodeType="Decision"
      icon={<GitBranch className="w-4 h-4" />}
      color="conditional"
      data={data}
      selected={selected}
      multipleOutputs={numOutputs}
    >
      <div className="space-y-2">
        {data.conditions?.length > 0 ? (
          data.conditions.slice(0, 3).map((condition, i) => (
            <div key={condition.id} className="flex items-center gap-1 text-[10px] bg-node-conditional/10 rounded px-1.5 py-0.5">
              <ArrowRight className="w-3 h-3 text-node-conditional" />
              <span className="font-medium text-foreground truncate">{condition.label}</span>
            </div>
          ))
        ) : (
          <p className="text-xs text-muted-foreground italic">No conditions</p>
        )}
      </div>
    </BaseNode>
  );
});

ConditionalNode.displayName = 'ConditionalNode';
