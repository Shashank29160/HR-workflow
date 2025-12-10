import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { WorkflowNode, WorkflowEdge, ValidationError, SimulationStep, NodeType, BaseNodeData, WorkflowPage } from '@/types/workflow';
import { nanoid } from 'nanoid';
import { applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange, Connection, addEdge } from '@xyflow/react';

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  isDirty: boolean;
  selectedNodeId: string | null;
  validationErrors: ValidationError[];
  isPanelOpen: boolean;
  canvasMode: 'edit' | 'simulate' | 'view';
  zoomLevel: number;
  isSimulating: boolean;
  simulationSpeed: number;
  currentSimulationStep: number;
  simulationSteps: SimulationStep[];
  pages: WorkflowPage[];
  currentPageId: string;
  history: string[];
  historyIndex: number;
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNode: (nodeId: string, data: Partial<BaseNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  selectNode: (nodeId: string | null) => void;
  setIsPanelOpen: (open: boolean) => void;
  setCanvasMode: (mode: 'edit' | 'simulate' | 'view') => void;
  setValidationErrors: (errors: ValidationError[]) => void;
  validateWorkflow: () => ValidationError[];
  createPage: (name?: string) => void;
  selectPage: (pageId: string) => void;
  deletePage: (pageId: string) => void;
  goBackPage: () => void;
  goForwardPage: () => void;
  startSimulation: () => void;
  stopSimulation: () => void;
  stepSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;
  resetSimulation: () => void;
  clearWorkflow: () => void;
}

const getDefaultNodeData = (type: NodeType): BaseNodeData => {
  const base = { label: type.charAt(0).toUpperCase() + type.slice(1), configured: type === 'start' || type === 'end', status: 'idle' as const };
  const extras: Record<NodeType, object> = {
    start: { inputParameters: [], tags: [] },
    task: { title: '', priority: 'medium', assigneeType: 'single', attachmentRequired: false },
    approval: { approvalMode: 'sequential', approvers: [], delegationAllowed: true },
    automated: { actionId: '', parameters: {}, errorHandling: 'fail' },
    conditional: { conditions: [] },
    parallel: { mode: 'split', waitFor: 'all' },
    end: { endStatus: 'success' },
  };
  return { ...base, ...extras[type] };
};

let simulationTimeout: ReturnType<typeof setTimeout> | null = null;

const clearSimulationTimer = () => {
  if (simulationTimeout) {
    clearTimeout(simulationTimeout);
    simulationTimeout = null;
  }
};

export const useWorkflowStore = create<WorkflowState>()(
  devtools((set, get) => {
    const bootstrapPage = (): WorkflowPage => {
      const id = nanoid(6);
      return {
        id,
        name: 'Page 1',
        createdAt: new Date().toISOString(),
        nodes: [],
        edges: [],
      };
    };

    const resetNodeStatuses = () =>
      get().nodes.map((node) => ({
        ...node,
        data: { ...node.data, status: 'idle' },
      }));

    const runNextSimulationStep = () => {
      const { nodes, currentSimulationStep, simulationSpeed, isSimulating } = get();

      if (!isSimulating) return;
      if (nodes.length === 0 || currentSimulationStep >= nodes.length) {
        clearSimulationTimer();
        set({ isSimulating: false });
        return;
      }

      const activeNode = nodes[currentSimulationStep];
      const duration = Math.max(400, Math.round(1200 / simulationSpeed));

      // Mark the active node as executing and older ones as completed for visual feedback.
      set((state) => ({
        nodes: state.nodes.map((node, index) => {
          if (index < state.currentSimulationStep) {
            return { ...node, data: { ...node.data, status: 'completed' } };
          }
          if (index === state.currentSimulationStep) {
            return { ...node, data: { ...node.data, status: 'executing' } };
          }
          return { ...node, data: { ...node.data, status: 'idle' } };
        }),
      }));

      simulationTimeout = setTimeout(() => {
        const timestamp = new Date().toISOString();

        set((state) => {
          const nextStep = state.currentSimulationStep + 1;
          const updatedNodes = state.nodes.map((node, index) =>
            index === state.currentSimulationStep
              ? { ...node, data: { ...node.data, status: 'completed' } }
              : node
          );

          return {
            nodes: updatedNodes,
            simulationSteps: [
              ...state.simulationSteps,
              { nodeId: activeNode.id, timestamp, status: 'completed', duration },
            ],
            currentSimulationStep: nextStep,
            isSimulating: nextStep < state.nodes.length,
          };
        });

        if (get().isSimulating) {
          runNextSimulationStep();
        } else {
          clearSimulationTimer();
        }
      }, duration);
    };

    const syncCurrentPage = (draftNodes?: WorkflowNode[], draftEdges?: WorkflowEdge[]) => {
      const nodesToPersist = draftNodes ?? get().nodes;
      const edgesToPersist = draftEdges ?? get().edges;

      set((state) => ({
        pages: state.pages.map((page) =>
          page.id === state.currentPageId
            ? { ...page, nodes: nodesToPersist, edges: edgesToPersist }
            : page
        ),
      }));
    };

    const loadPageById = (pageId: string) => {
      const page = get().pages.find((p) => p.id === pageId);
      if (!page) return;
      set({
        currentPageId: pageId,
        nodes: page.nodes,
        edges: page.edges,
        selectedNodeId: null,
        isPanelOpen: false,
        validationErrors: [],
        isDirty: false,
      });
    };

    const initialPage = bootstrapPage();

    return ({
      nodes: [], edges: [], isDirty: false, selectedNodeId: null, validationErrors: [],
      isPanelOpen: false, canvasMode: 'edit', zoomLevel: 1, isSimulating: false,
      simulationSpeed: 1, currentSimulationStep: 0, simulationSteps: [],
      pages: [initialPage],
      currentPageId: initialPage.id,
      history: [initialPage.id],
      historyIndex: 0,

      setNodes: (nodes) => {
        set({ nodes, isDirty: true });
        syncCurrentPage(nodes, get().edges);
      },
      setEdges: (edges) => {
        set({ edges, isDirty: true });
        syncCurrentPage(get().nodes, edges);
      },
      onNodesChange: (changes) => {
        const updated = applyNodeChanges(changes, get().nodes) as WorkflowNode[];
        set({ nodes: updated, isDirty: true });
        syncCurrentPage(updated, get().edges);
      },
      onEdgesChange: (changes) => {
        const updated = applyEdgeChanges(changes, get().edges);
        set({ edges: updated, isDirty: true });
        syncCurrentPage(get().nodes, updated);
      },
      onConnect: (connection) => {
        const updated = addEdge({ ...connection, type: 'smoothstep' }, get().edges);
        set({ edges: updated, isDirty: true });
        syncCurrentPage(get().nodes, updated);
      },

      addNode: (type, position) => {
        const id = nanoid(8);
        const newNode: WorkflowNode = { id, type, position, data: getDefaultNodeData(type) };
        const updatedNodes = [...get().nodes, newNode];
        set({ nodes: updatedNodes, isDirty: true, selectedNodeId: id, isPanelOpen: true });
        syncCurrentPage(updatedNodes, get().edges);
      },

      updateNode: (nodeId, data) => {
        const updatedNodes = get().nodes.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n);
        set({
          nodes: updatedNodes,
          isDirty: true,
        });
        syncCurrentPage(updatedNodes, get().edges);
      },

      deleteNode: (nodeId) => {
        const nextNodes = get().nodes.filter((n) => n.id !== nodeId);
        const nextEdges = get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
        set({
          nodes: nextNodes,
          edges: nextEdges,
          selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
          isPanelOpen: get().selectedNodeId === nodeId ? false : get().isPanelOpen,
          isDirty: true,
        });
        syncCurrentPage(nextNodes, nextEdges);
      },

      duplicateNode: (nodeId) => {
        const node = get().nodes.find((n) => n.id === nodeId);
        if (!node) return;
        const newId = nanoid(8);
        const clonedNode = { ...node, id: newId, position: { x: node.position.x + 50, y: node.position.y + 50 }, data: { ...node.data, label: `${node.data.label} (copy)` } };
        const updatedNodes = [...get().nodes, clonedNode];
        set({ nodes: updatedNodes, selectedNodeId: newId, isDirty: true });
        syncCurrentPage(updatedNodes, get().edges);
      },

      selectNode: (nodeId) => set({ selectedNodeId: nodeId, isPanelOpen: nodeId !== null }),
      setIsPanelOpen: (open) => set({ isPanelOpen: open }),
      setCanvasMode: (mode) => set({ canvasMode: mode }),
      setValidationErrors: (errors) => set({ validationErrors: errors }),

      validateWorkflow: () => {
        const { nodes, edges } = get();
        const errors: ValidationError[] = [];
        if (!nodes.find((n) => n.type === 'start')) errors.push({ nodeId: '', type: 'missing_connection', message: 'Need a Start node', severity: 'error' });
        if (!nodes.find((n) => n.type === 'end')) errors.push({ nodeId: '', type: 'missing_connection', message: 'Need an End node', severity: 'error' });
        set({ validationErrors: errors });
        return errors;
      },

      createPage: (name) => {
        syncCurrentPage();
        const id = nanoid(6);
        const newPage: WorkflowPage = {
          id,
          name: name?.trim() || `Page ${get().pages.length + 1}`,
          createdAt: new Date().toISOString(),
          nodes: [],
          edges: [],
        };

        set((state) => {
          const newHistory = state.history.slice(0, state.historyIndex + 1).concat(id);
          return {
            pages: [...state.pages, newPage],
            currentPageId: id,
            nodes: [],
            edges: [],
            selectedNodeId: null,
            isPanelOpen: false,
            isDirty: false,
            history: newHistory,
            historyIndex: newHistory.length - 1,
          };
        });
      },

      selectPage: (pageId) => {
        if (pageId === get().currentPageId) return;
        syncCurrentPage();
        const page = get().pages.find((p) => p.id === pageId);
        if (!page) return;

        set((state) => {
          const newHistory = state.history.slice(0, state.historyIndex + 1).concat(pageId);
          return {
            currentPageId: pageId,
            nodes: page.nodes,
            edges: page.edges,
            selectedNodeId: null,
            isPanelOpen: false,
            isDirty: false,
            history: newHistory,
            historyIndex: newHistory.length - 1,
          };
        });
      },

      deletePage: (pageId) => {
        if (get().pages.length === 1) return; // keep at least one page

        syncCurrentPage();
        set((state) => {
          const remainingPages = state.pages.filter((p) => p.id !== pageId);
          const nextPage = pageId === state.currentPageId ? remainingPages[0] : state.pages.find((p) => p.id === state.currentPageId);

          const cleanedHistory = state.history.filter((id) => id !== pageId);
          const newHistoryIndex = Math.min(state.historyIndex, cleanedHistory.length - 1);
          const activePageId = nextPage?.id ?? remainingPages[0].id;
          const activePage = remainingPages.find((p) => p.id === activePageId) ?? remainingPages[0];

          return {
            pages: remainingPages,
            currentPageId: activePage.id,
            nodes: activePage.nodes,
            edges: activePage.edges,
            selectedNodeId: null,
            isPanelOpen: false,
            isDirty: false,
            history: cleanedHistory.length ? cleanedHistory : [activePage.id],
            historyIndex: Math.max(0, newHistoryIndex),
          };
        });
      },

      goBackPage: () => {
        syncCurrentPage();
        const { historyIndex, history } = get();
        if (historyIndex <= 0) return;
        const targetId = history[historyIndex - 1];
        set({ historyIndex: historyIndex - 1 });
        loadPageById(targetId);
      },

      goForwardPage: () => {
        syncCurrentPage();
        const { historyIndex, history } = get();
        if (historyIndex >= history.length - 1) return;
        const targetId = history[historyIndex + 1];
        set({ historyIndex: historyIndex + 1 });
        loadPageById(targetId);
      },

      startSimulation: () => {
        const errors = get().validateWorkflow();
        if (errors.some((e) => e.severity === 'error')) return;

        clearSimulationTimer();
        set({
          nodes: resetNodeStatuses(),
          simulationSteps: [],
          currentSimulationStep: 0,
          isSimulating: true,
          canvasMode: 'simulate',
        });
        runNextSimulationStep();
      },

      stopSimulation: () => {
        clearSimulationTimer();
        set({ isSimulating: false, canvasMode: 'edit' });
      },

      stepSimulation: () => {
        if (get().isSimulating) return;

        const { nodes, currentSimulationStep } = get();
        if (currentSimulationStep >= nodes.length) return;

        clearSimulationTimer();

        set((state) => ({
          nodes: state.nodes.map((node, index) => {
            if (index < state.currentSimulationStep) {
              return { ...node, data: { ...node.data, status: 'completed' } };
            }
            if (index === state.currentSimulationStep) {
              return { ...node, data: { ...node.data, status: 'executing' } };
            }
            return { ...node, data: { ...node.data, status: 'idle' } };
          }),
        }));

        simulationTimeout = setTimeout(() => {
          const timestamp = new Date().toISOString();

          set((state) => ({
            nodes: state.nodes.map((node, index) =>
              index === state.currentSimulationStep
                ? { ...node, data: { ...node.data, status: 'completed' } }
                : node
            ),
            simulationSteps: [
              ...state.simulationSteps,
              { nodeId: nodes[currentSimulationStep].id, timestamp, status: 'completed', duration: 500 },
            ],
            currentSimulationStep: state.currentSimulationStep + 1,
          }));

          clearSimulationTimer();
        }, 500);
      },

      setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),

      resetSimulation: () => {
        clearSimulationTimer();
        set({
          currentSimulationStep: 0,
          simulationSteps: [],
          isSimulating: false,
          nodes: resetNodeStatuses(),
        });
        syncCurrentPage();
      },

      clearWorkflow: () => {
        clearSimulationTimer();
        set({ nodes: [], edges: [], selectedNodeId: null, isPanelOpen: false, isDirty: false, validationErrors: [], currentSimulationStep: 0, simulationSteps: [], isSimulating: false });
        syncCurrentPage([], []);
      },
    });
  })
);
