import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NodePalette } from './NodePalette';
import { useWorkflowStore } from '@/store/workflowStore';
import { NodeType } from '@/types/workflow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  PanelLeftClose,
  PanelLeft,
  Search,
  Download,
  Trash2,
  Workflow,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface WorkflowSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const WorkflowSidebar = memo<WorkflowSidebarProps>(({ collapsed, onToggle }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [draggingType, setDraggingType] = useState<NodeType | null>(null);
  
  const { 
    nodes, 
    edges, 
    validationErrors, 
    clearWorkflow,
    validateWorkflow,
    pages,
    currentPageId,
    createPage,
    selectPage,
    deletePage,
    goBackPage,
    goForwardPage,
    history,
    historyIndex,
  } = useWorkflowStore();

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  const handleExport = () => {
    const workflow = { nodes, edges };
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'Workflow exported',
      description: 'Your workflow has been downloaded as JSON.',
    });
  };

  const handleValidate = () => {
    const errors = validateWorkflow();
    if (errors.length === 0) {
      toast({
        title: 'Validation passed',
        description: 'Your workflow has no errors.',
      });
    } else {
      toast({
        title: 'Validation issues found',
        description: `${errors.filter(e => e.severity === 'error').length} errors, ${errors.filter(e => e.severity === 'warning').length} warnings`,
        variant: 'destructive',
      });
    }
  };

  const handleClear = () => {
    if (nodes.length === 0) return;
    clearWorkflow();
    toast({
      title: 'Canvas cleared',
      description: 'All nodes and connections have been removed.',
    });
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 56 : 280 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className={cn(
        'h-full bg-sidebar border-r border-sidebar-border flex flex-col',
        'relative z-10'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-sidebar-border">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Workflow className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-sidebar-foreground">HR Workflow</h1>
                <p className="text-xs text-muted-foreground">Designer</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="shrink-0 text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {collapsed ? (
            <PanelLeft className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {/* Pages */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-sidebar-foreground">Pages</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
                    onClick={goBackPage}
                    disabled={historyIndex <= 0}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
                    onClick={goForwardPage}
                    disabled={historyIndex >= history.length - 1}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
                    onClick={() => createPage()}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {pages.map((page) => (
                  <Button
                    key={page.id}
                    variant={page.id === currentPageId ? 'default' : 'secondary'}
                    size="sm"
                    onClick={() => selectPage(page.id)}
                    className="h-8"
                  >
                    {page.name}
                    {pages.length > 1 && (
                      <Trash2
                        className="w-3.5 h-3.5 ml-2 opacity-70 hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePage(page.id);
                        }}
                      />
                    )}
                  </Button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="p-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search nodes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 bg-sidebar-accent border-sidebar-border text-sm"
                />
              </div>
            </div>

            {/* Node Palette */}
            <ScrollArea className="flex-1 px-3">
              <NodePalette 
                onDragStart={(type) => setDraggingType(type)}
              />
            </ScrollArea>

            <Separator className="bg-sidebar-border" />

            {/* Stats & Actions */}
            <div className="p-3 space-y-3">
              {/* Workflow Stats */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Nodes</span>
                <Badge variant="secondary" className="bg-sidebar-accent">
                  {nodes.length}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Connections</span>
                <Badge variant="secondary" className="bg-sidebar-accent">
                  {edges.length}
                </Badge>
              </div>

              {/* Validation Status */}
              {validationErrors.length > 0 && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-sidebar-accent">
                  {errorCount > 0 ? (
                    <AlertCircle className="w-4 h-4 text-destructive" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-sim-running" />
                  )}
                  <span className="text-xs text-sidebar-foreground">
                    {errorCount > 0 ? `${errorCount} error${errorCount > 1 ? 's' : ''}` : 'Valid'}
                    {warningCount > 0 && `, ${warningCount} warning${warningCount > 1 ? 's' : ''}`}
                  </span>
                </div>
              )}

              <Separator className="bg-sidebar-border" />

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleValidate}
                  className="bg-sidebar-accent border-sidebar-border hover:bg-sidebar-accent/80"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Validate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  className="bg-sidebar-accent border-sidebar-border hover:bg-sidebar-accent/80"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Export
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
                disabled={nodes.length === 0}
                className="w-full bg-sidebar-accent border-sidebar-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Clear Canvas
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed State Icons */}
      <AnimatePresence mode="wait">
        {collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center gap-2 py-3"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={handleValidate}
              className="text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <CheckCircle2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleExport}
              className="text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClear}
              disabled={nodes.length === 0}
              className="text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
});

WorkflowSidebar.displayName = 'WorkflowSidebar';
