import { memo } from 'react';
import { motion } from 'framer-motion';
import { NodeType } from '@/types/workflow';
import { cn } from '@/lib/utils';
import { Play, ClipboardList, CheckSquare, Zap, GitBranch, Split, Square, GripVertical } from 'lucide-react';

interface NodePaletteItem {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

const nodeItems: NodePaletteItem[] = [
  { type: 'start', label: 'Start', description: 'Workflow entry point', icon: <Play className="w-4 h-4" />, color: 'text-node-start', bgColor: 'bg-node-start-bg hover:bg-node-start/20' },
  { type: 'task', label: 'Task', description: 'Human action required', icon: <ClipboardList className="w-4 h-4" />, color: 'text-node-task', bgColor: 'bg-node-task-bg hover:bg-node-task/20' },
  { type: 'approval', label: 'Approval', description: 'Request sign-off', icon: <CheckSquare className="w-4 h-4" />, color: 'text-node-approval', bgColor: 'bg-node-approval-bg hover:bg-node-approval/20' },
  { type: 'automated', label: 'Automation', description: 'System action', icon: <Zap className="w-4 h-4" />, color: 'text-node-automated', bgColor: 'bg-node-automated-bg hover:bg-node-automated/20' },
  { type: 'conditional', label: 'Decision', description: 'Branch by condition', icon: <GitBranch className="w-4 h-4" />, color: 'text-node-conditional', bgColor: 'bg-node-conditional-bg hover:bg-node-conditional/20' },
  { type: 'parallel', label: 'Parallel', description: 'Split/join paths', icon: <Split className="w-4 h-4" />, color: 'text-node-parallel', bgColor: 'bg-node-parallel-bg hover:bg-node-parallel/20' },
  { type: 'end', label: 'End', description: 'Workflow completion', icon: <Square className="w-4 h-4" />, color: 'text-node-end', bgColor: 'bg-node-end-bg hover:bg-node-end/20' },
];

interface NodePaletteProps {
  onDragStart: (type: NodeType) => void;
}

export const NodePalette = memo<NodePaletteProps>(({ onDragStart }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, type: NodeType) => {
    e.dataTransfer.setData('application/reactflow', type);
    e.dataTransfer.effectAllowed = 'move';
    onDragStart(type);
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">Node Types</h3>
      <div className="space-y-1">
        {nodeItems.map((item, index) => (
          <motion.div
            key={item.type}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            draggable
            onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent<HTMLDivElement>, item.type)}
            className={cn(
              'group flex items-center gap-3 p-2.5 rounded-lg cursor-grab active:cursor-grabbing',
              'border border-transparent transition-all duration-200 hover:border-border',
              item.bgColor
            )}
          >
            <div className={cn('flex items-center justify-center w-8 h-8 rounded-md bg-background/50', item.color)}>
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground truncate">{item.description}</p>
            </div>
            <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        ))}
      </div>
    </div>
  );
});

NodePalette.displayName = 'NodePalette';
