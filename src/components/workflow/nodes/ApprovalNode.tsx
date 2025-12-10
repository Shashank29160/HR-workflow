import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { CheckSquare, Users, ArrowRight, ArrowRightLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ApprovalNodeProps {
  data: {
    label: string;
    configured: boolean;
    status?: string;
    description?: string;
    approvalMode: 'sequential' | 'parallel';
    approvers: { id: string; value: string }[];
    delegationAllowed: boolean;
  };
  selected?: boolean;
}

export const ApprovalNode = memo<ApprovalNodeProps>(({ data, selected }) => {
  return (
    <BaseNode
      nodeType="Approval"
      icon={<CheckSquare className="w-4 h-4" />}
      color="approval"
      data={data}
      selected={selected}
    >
      <div className="space-y-2">
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{data.description}</p>
        )}
        
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-node-approval/20 text-node-approval border-0 gap-1">
            {data.approvalMode === 'parallel' ? <ArrowRightLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
            {data.approvalMode}
          </Badge>
          
          {data.approvers?.length > 0 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-secondary/50 gap-1">
              <Users className="w-3 h-3" />
              {data.approvers.length}
            </Badge>
          )}
        </div>
      </div>
    </BaseNode>
  );
});

ApprovalNode.displayName = 'ApprovalNode';
