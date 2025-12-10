import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Play, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StartNodeProps {
  data: {
    label: string;
    description?: string;
    configured: boolean;
    status?: string;
    inputParameters?: { name: string; type: string }[];
    tags?: string[];
  };
  selected?: boolean;
}

export const StartNode = memo<StartNodeProps>(({ data, selected }) => {
  return (
    <BaseNode
      nodeType="Start"
      icon={<Play className="w-4 h-4" />}
      color="start"
      hasTarget={false}
      data={data}
      selected={selected}
    >
      <div className="space-y-2">
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {data.description}
          </p>
        )}
        
        {data.inputParameters && data.inputParameters.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">{data.inputParameters.length}</span> input params
          </div>
        )}

        {data.tags && data.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {data.tags.slice(0, 3).map((tag, i) => (
              <Badge 
                key={i} 
                variant="secondary" 
                className="text-[10px] px-1.5 py-0 bg-node-start/20 text-node-start border-0"
              >
                <Tag className="w-2.5 h-2.5 mr-0.5" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </BaseNode>
  );
});

StartNode.displayName = 'StartNode';
