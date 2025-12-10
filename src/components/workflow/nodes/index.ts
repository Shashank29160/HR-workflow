import { StartNode } from './StartNode';
import { TaskNode } from './TaskNode';
import { ApprovalNode } from './ApprovalNode';
import { AutomatedNode } from './AutomatedNode';
import { ConditionalNode } from './ConditionalNode';
import { ParallelNode } from './ParallelNode';
import { EndNode } from './EndNode';

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  conditional: ConditionalNode,
  parallel: ParallelNode,
  end: EndNode,
};

export {
  StartNode,
  TaskNode,
  ApprovalNode,
  AutomatedNode,
  ConditionalNode,
  ParallelNode,
  EndNode,
};
