import { useEffect, useState } from 'react';
import { WorkflowSidebar } from '@/components/workflow/WorkflowSidebar';
import { WorkflowCanvas } from '@/components/workflow/WorkflowCanvas';
import { Toaster } from '@/components/ui/toaster';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);

  useEffect(() => {
    setShowTutorial(true);
  }, []);

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-background">
      {/* Sidebar */}
      <WorkflowSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Canvas */}
      <WorkflowCanvas />

      <Toaster />

      <Dialog open={showTutorial} onOpenChange={setShowTutorial}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Welcome to FlowForge HR</DialogTitle>
            <DialogDescription>
              Quick walkthrough so you can start building workflows with confidence.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 text-sm text-muted-foreground">
            <div className="flex items-start gap-3">
              <Badge variant="secondary">1</Badge>
              <div>
                <p className="text-foreground font-semibold">Build the flow</p>
                <p>Drag nodes from the left sidebar into the canvas. Click any node to configure details and connections.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="secondary">2</Badge>
              <div>
                <p className="text-foreground font-semibold">Simulate</p>
                <p>Use the top toolbar&apos;s Simulate button to run the workflow. Watch the progress bar advance as each step completes.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Badge variant="secondary">3</Badge>
              <div>
                <p className="text-foreground font-semibold">Iterate &amp; save</p>
                <p>Adjust nodes, re-run simulations, and refine until you&apos;re ready to share.</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTutorial(false)}>
              Skip for now
            </Button>
            <Button onClick={() => setShowTutorial(false)}>
              Start building
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
