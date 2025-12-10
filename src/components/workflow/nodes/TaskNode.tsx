import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { ClipboardList, User, Users, UserCog, Paperclip, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const priorityConfig = {
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
  medium: { label: 'Medium', className: 'bg-node-task/20 text-node-task' },
  high: { label: 'High', className: 'bg-node-approval/20 text-node-approval' },
  urgent: { label: 'Urgent', className: 'bg-destructive/20 text-destructive' },
};

interface TaskNodeProps {
  data: {
    label: string;
    configured: boolean;
    status?: string;
    title?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    assigneeType: string;
    assignees?: string[];
    role?: string;
    dueDate?: { type: string; value: string };
    attachmentRequired: boolean;
    customFields?: unknown[];
  };
  selected?: boolean;
}

export const TaskNode = memo<TaskNodeProps>(({ data, selected }) => {
  const priority = priorityConfig[data.priority] || priorityConfig.medium;
  
  return (
    <BaseNode
      nodeType="Task"
      icon={<ClipboardList className="w-4 h-4" />}
      color="task"
      data={data}
      selected={selected}
    >
      <div className="space-y-2">
        {data.title && (
          <p className="text-xs text-muted-foreground line-clamp-2">{data.title}</p>
        )}
        
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0 border-0', priority.className)}>
            {priority.label}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          {data.dueDate && (
            <span className="flex items-center gap-0.5">
              <Calendar className="w-3 h-3" />
              {data.dueDate.value}
            </span>
          )}
          {data.attachmentRequired && (
            <span className="flex items-center gap-0.5">
              <Paperclip className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>
    </BaseNode>
  );
});

TaskNode.displayName = 'TaskNode';
