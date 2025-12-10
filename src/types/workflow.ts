import { Node, Edge } from '@xyflow/react';

export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'conditional' | 'parallel' | 'end';

export interface BaseNodeData {
  label: string;
  description?: string;
  configured: boolean;
  status?: 'idle' | 'executing' | 'completed' | 'error' | 'waiting';
  [key: string]: unknown;
}

export type WorkflowNode = Node<BaseNodeData>;
export type WorkflowEdge = Edge;

export interface ValidationError {
  nodeId: string;
  type: 'missing_connection' | 'invalid_config' | 'circular_dependency' | 'orphaned_node';
  message: string;
  severity: 'error' | 'warning';
}

export interface SimulationStep {
  nodeId: string;
  timestamp: string;
  status: 'completed' | 'waiting' | 'executing' | 'error' | 'skipped';
  duration: number;
  output?: Record<string, unknown>;
  error?: string;
}

export interface AutomationAction {
  id: string;
  label: string;
  category: string;
  description: string;
  params: { name: string; type: string; required: boolean }[];
  outputs: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface WorkflowPage {
  id: string;
  name: string;
  createdAt: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}
