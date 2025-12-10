import { memo, useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
  Node,
  Edge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '@/store/workflowStore';
import { nodeTypes } from './nodes';
import { WorkflowToolbar } from './WorkflowToolbar';
import { SimulationControls } from './SimulationControls';
import { ConfigPanel } from './ConfigPanel';
import { NodeType } from '@/types/workflow';

const WorkflowCanvasInner = memo(() => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView, zoomIn, zoomOut, getZoom } = useReactFlow();
  const [zoomLevel, setZoomLevel] = useState(1);

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectNode,
    selectedNodeId,
    isPanelOpen,
    setIsPanelOpen,
  } = useWorkflowStore();

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowWrapper.current) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleZoomChange = useCallback(() => {
    setZoomLevel(getZoom());
  }, [getZoom]);

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full relative">
      <ReactFlow
        nodes={nodes as Node[]}
        edges={edges as Edge[]}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onMoveEnd={handleZoomChange}
        nodeTypes={nodeTypes as any}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: {
            stroke: 'hsl(217, 91%, 60%)',
            strokeWidth: 2.25,
            strokeDasharray: '6 3',
            animationDuration: '1.8s',
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: 'hsl(217, 91%, 60%)',
            width: 16,
            height: 16,
          },
        }}
        proOptions={{ hideAttribution: true }}
        className="bg-canvas-bg"
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} className="bg-canvas-bg" />
        <Controls showZoom={false} showFitView={false} showInteractive={false} className="!bottom-4 !left-4" />
        <MiniMap
          nodeColor={(node) => {
            const colors: Record<string, string> = {
              start: 'hsl(142, 76%, 46%)',
              task: 'hsl(217, 91%, 60%)',
              approval: 'hsl(45, 93%, 47%)',
              automated: 'hsl(24, 95%, 53%)',
              conditional: 'hsl(263, 70%, 60%)',
              parallel: 'hsl(199, 89%, 48%)',
              end: 'hsl(0, 0%, 45%)',
            };
            return colors[node.type || ''] || 'hsl(217, 33%, 17%)';
          }}
          maskColor="hsl(222, 47%, 6%, 0.8)"
          className="!bottom-4 !right-4"
        />
      </ReactFlow>

      <WorkflowToolbar onZoomIn={zoomIn} onZoomOut={zoomOut} onFitView={() => fitView()} zoomLevel={zoomLevel} />
      <SimulationControls />
      <ConfigPanel isOpen={isPanelOpen && selectedNodeId !== null} onClose={() => setIsPanelOpen(false)} />

      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Start Building</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Drag nodes from the sidebar to create your HR workflow</p>
          </div>
        </div>
      )}
    </div>
  );
});

WorkflowCanvasInner.displayName = 'WorkflowCanvasInner';

export const WorkflowCanvas = memo(() => (
  <ReactFlowProvider>
    <WorkflowCanvasInner />
  </ReactFlowProvider>
));

WorkflowCanvas.displayName = 'WorkflowCanvas';
