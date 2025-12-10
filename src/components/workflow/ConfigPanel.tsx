import { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkflowStore } from '@/store/workflowStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { X, Trash2, Copy, Play, ClipboardList, CheckSquare, Zap, GitBranch, Split, Square, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const nodeIcons: Record<string, any> = { start: Play, task: ClipboardList, approval: CheckSquare, automated: Zap, conditional: GitBranch, parallel: Split, end: Square };
const nodeColors: Record<string, string> = { start: 'text-node-start', task: 'text-node-task', approval: 'text-node-approval', automated: 'text-node-automated', conditional: 'text-node-conditional', parallel: 'text-node-parallel', end: 'text-node-end' };

interface ConfigPanelProps { isOpen: boolean; onClose: () => void; }

export const ConfigPanel = memo<ConfigPanelProps>(({ isOpen, onClose }) => {
  const { nodes, selectedNodeId, updateNode, deleteNode, duplicateNode } = useWorkflowStore();
  const selectedNode = useMemo(() => nodes.find(n => n.id === selectedNodeId), [nodes, selectedNodeId]);

  if (!selectedNode) return null;

  const nodeType = (selectedNode.type || 'task') as string;
  const Icon = nodeIcons[nodeType] || Settings;
  const colorClass = nodeColors[nodeType] || 'text-foreground';

  const handleUpdate = (updates: Record<string, unknown>) => selectedNodeId && updateNode(selectedNodeId, updates);
  const handleDelete = () => { selectedNodeId && deleteNode(selectedNodeId); onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }} transition={{ duration: 0.3 }} className="absolute right-0 top-0 h-full w-[360px] bg-card border-l border-border shadow-panel z-20">
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg bg-muted', colorClass)}><Icon className="w-4 h-4" /></div>
                <div>
                  <h2 className="text-sm font-semibold">Configure {nodeType}</h2>
                  <p className="text-xs text-muted-foreground font-mono">{selectedNodeId}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => duplicateNode(selectedNodeId!)}><Copy className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={handleDelete} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
              </div>
            </div>
            <ScrollArea className="flex-1">
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent px-4">
                  <TabsTrigger value="general" className="text-xs">General</TabsTrigger>
                  <TabsTrigger value="advanced" className="text-xs">Advanced</TabsTrigger>
                </TabsList>
                <TabsContent value="general" className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Label</Label>
                    <Input value={selectedNode.data.label} onChange={(e) => handleUpdate({ label: e.target.value })} className="h-9" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Description</Label>
                    <Textarea value={selectedNode.data.description || ''} onChange={(e) => handleUpdate({ description: e.target.value })} rows={3} className="resize-none" />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Configured</Label>
                    <Switch checked={selectedNode.data.configured} onCheckedChange={(c) => handleUpdate({ configured: c })} />
                  </div>
                </TabsContent>
                <TabsContent value="advanced" className="p-4">
                  <p className="text-xs text-muted-foreground">Advanced settings for this node type.</p>
                </TabsContent>
              </Tabs>
            </ScrollArea>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

ConfigPanel.displayName = 'ConfigPanel';
