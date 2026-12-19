/**
 * Node Grouping Utilities
 * أدوات تجميع العقد في مجموعات
 */

import { WorkflowNode, WorkflowEdge, nodeRegistry, PortDefinition, GroupNodeData } from './nodeTypes';
import { generateNodeId } from './workflowStorage';

/**
 * Create a group node from selected nodes
 */
export function createGroup(
  selectedNodes: WorkflowNode[],
  allEdges: WorkflowEdge[],
  groupName: string = 'مجموعة جديدة',
  groupColor: string = '#9C27B0'
): {
  groupNode: WorkflowNode;
  internalEdges: WorkflowEdge[];
  externalEdges: WorkflowEdge[];
  updatedExternalEdges: WorkflowEdge[];
} {
  const selectedNodeIds = new Set(selectedNodes.map(n => n.id));
  
  // Separate internal and external edges
  const internalEdges: WorkflowEdge[] = [];
  const externalEdges: WorkflowEdge[] = [];
  
  allEdges.forEach(edge => {
    const sourceInGroup = selectedNodeIds.has(edge.source);
    const targetInGroup = selectedNodeIds.has(edge.target);
    
    if (sourceInGroup && targetInGroup) {
      // Internal edge
      internalEdges.push(edge);
    } else if (sourceInGroup || targetInGroup) {
      // External edge - connects to/from the group
      externalEdges.push(edge);
    }
  });
  
  // Find external inputs (edges coming INTO the group from outside)
  const externalInputs: PortDefinition[] = [];
  const externalOutputs: PortDefinition[] = [];
  
  externalEdges.forEach(edge => {
    if (selectedNodeIds.has(edge.target)) {
      // This edge comes INTO the group
      const targetNode = selectedNodes.find(n => n.id === edge.target);
      const targetNodeType = nodeRegistry[targetNode?.data?.type || ''];
      const inputPort = targetNodeType?.inputs.find(i => i.id === edge.targetHandle) || {
        id: edge.targetHandle || 'input',
        label: 'Input',
        labelAr: 'مدخل',
        type: 'any' as const,
      };
      
      // Avoid duplicates
      if (!externalInputs.find(i => i.id === inputPort.id)) {
        externalInputs.push(inputPort);
      }
    } else if (selectedNodeIds.has(edge.source)) {
      // This edge goes OUT from the group
      const sourceNode = selectedNodes.find(n => n.id === edge.source);
      const sourceNodeType = nodeRegistry[sourceNode?.data?.type || ''];
      const outputPort = sourceNodeType?.outputs.find(o => o.id === edge.sourceHandle) || {
        id: edge.sourceHandle || 'output',
        label: 'Output',
        labelAr: 'مخرج',
        type: 'any' as const,
      };
      
      // Avoid duplicates
      if (!externalOutputs.find(o => o.id === outputPort.id)) {
        externalOutputs.push(outputPort);
      }
    }
  });
  
  // Calculate center position of selected nodes
  const avgX = selectedNodes.reduce((sum, n) => sum + n.position.x, 0) / selectedNodes.length;
  const avgY = selectedNodes.reduce((sum, n) => sum + n.position.y, 0) / selectedNodes.length;
  
  // Create the group node
  const groupNode: WorkflowNode = {
    id: generateNodeId(),
    type: 'group',
    position: { x: avgX, y: avgY },
    data: {
      type: 'group',
      name: groupName,
      childNodes: selectedNodes,
      childEdges: internalEdges,
      collapsed: true,
      color: groupColor,
      config: {},
      externalInputs,
      externalOutputs,
      // Store original external edges for ungrouping
      originalExternalEdges: externalEdges.map(edge => ({ ...edge })),
    } as GroupNodeData,
  };
  
  // Update external edges to point to/from the group node
  const updatedExternalEdges = externalEdges.map(edge => {
    if (selectedNodeIds.has(edge.target)) {
      // Edge coming INTO the group - update target to group node
      return {
        ...edge,
        target: groupNode.id,
        targetHandle: edge.targetHandle || 'input',
      };
    } else {
      // Edge going OUT from the group - update source to group node
      return {
        ...edge,
        source: groupNode.id,
        sourceHandle: edge.sourceHandle || 'output',
      };
    }
  });
  
  return {
    groupNode,
    internalEdges,
    externalEdges,
    updatedExternalEdges,
  };
}

/**
 * Ungroup a group node back to individual nodes
 */
export function ungroupNode(
  groupNode: WorkflowNode,
  allEdges: WorkflowEdge[]
): {
  restoredNodes: WorkflowNode[];
  restoredEdges: WorkflowEdge[];
  updatedExternalEdges: WorkflowEdge[];
} {
  const groupData = groupNode.data as GroupNodeData;
  const childNodes = groupData.childNodes || [];
  const childEdges = groupData.childEdges || [];
  const originalExternalEdges = groupData.originalExternalEdges || [];
  
  // Arrange nodes horizontally with proper spacing
  // Start from the group's position and spread nodes to the right
  const NODE_WIDTH = 220;  // Approximate width of a node
  const NODE_SPACING = 50; // Space between nodes
  const startX = groupNode.position.x;
  const startY = groupNode.position.y;
  
  // Restore child nodes arranged horizontally
  const restoredNodes = childNodes.map((node, index) => ({
    ...node,
    position: {
      x: startX + (index * (NODE_WIDTH + NODE_SPACING)),
      y: startY,
    },
    selected: false,
  }));
  
  // Use stored original external edges if available (best method)
  if (originalExternalEdges.length > 0) {
    return {
      restoredNodes,
      restoredEdges: childEdges,
      updatedExternalEdges: originalExternalEdges,
    };
  }
  
  // Fallback: Get all edges that connect to/from the group and try to reconstruct
  const groupEdges = allEdges.filter(
    edge => edge.source === groupNode.id || edge.target === groupNode.id
  );
  
  // Map group handles back to original nodes
  const updatedExternalEdges: WorkflowEdge[] = [];
  
  groupEdges.forEach(edge => {
    if (edge.source === groupNode.id) {
      // Find the original source node that had this output
      const originalNode = childNodes.find(n => {
        const nodeType = nodeRegistry[n.data?.type || ''];
        return nodeType?.outputs.some(o => o.id === edge.sourceHandle);
      });
      
      if (originalNode) {
        updatedExternalEdges.push({
          ...edge,
          source: originalNode.id,
        });
      }
    } else if (edge.target === groupNode.id) {
      // Find the original target node that had this input
      const originalNode = childNodes.find(n => {
        const nodeType = nodeRegistry[n.data?.type || ''];
        return nodeType?.inputs.some(i => i.id === edge.targetHandle);
      });
      
      if (originalNode) {
        updatedExternalEdges.push({
          ...edge,
          target: originalNode.id,
        });
      }
    }
  });
  
  return {
    restoredNodes,
    restoredEdges: childEdges,
    updatedExternalEdges,
  };
}

/**
 * Check if a node is a group
 */
export function isGroupNode(node: WorkflowNode): boolean {
  return node.data?.type === 'group' || node.type === 'group';
}

/**
 * Get the number of nodes inside a group
 */
export function getGroupNodeCount(node: WorkflowNode): number {
  if (!isGroupNode(node)) return 0;
  const data = node.data as GroupNodeData;
  return data.childNodes?.length || 0;
}

/**
 * Add a node to an existing group
 */
export function addNodeToGroup(
  groupNode: WorkflowNode,
  nodeToAdd: WorkflowNode,
  connectingEdges: WorkflowEdge[] = []
): WorkflowNode {
  if (!isGroupNode(groupNode)) {
    throw new Error('Target node is not a group');
  }
  
  const groupData = groupNode.data as GroupNodeData;
  const existingChildNodes = groupData.childNodes || [];
  const existingChildEdges = groupData.childEdges || [];
  
  // Calculate position for the new node inside the group
  const lastNode = existingChildNodes[existingChildNodes.length - 1];
  const newNodePosition = lastNode 
    ? { x: (lastNode.position?.x || 0) + 200, y: lastNode.position?.y || 0 }
    : { x: 0, y: 0 };
  
  // Add node to childNodes with adjusted position
  const adjustedNode = {
    ...nodeToAdd,
    position: newNodePosition,
  };
  
  // Find edges that connect the new node to existing child nodes
  const internalEdges = connectingEdges.filter(edge => {
    const childIds = new Set(existingChildNodes.map(n => n.id));
    return (
      (edge.source === nodeToAdd.id && childIds.has(edge.target)) ||
      (edge.target === nodeToAdd.id && childIds.has(edge.source))
    );
  });
  
  // Find edges that are external (connect to nodes outside the group)
  const externalEdges = connectingEdges.filter(edge => {
    const childIds = new Set(existingChildNodes.map(n => n.id));
    childIds.add(nodeToAdd.id);
    return !(childIds.has(edge.source) && childIds.has(edge.target));
  });
  
  // Update external inputs/outputs based on the new node
  const newNodeType = nodeRegistry[nodeToAdd.data?.type || ''];
  const currentInputs = groupData.externalInputs || [];
  const currentOutputs = groupData.externalOutputs || [];
  
  // Check if new node adds external inputs (if it has unconnected inputs)
  const newExternalInputs = [...currentInputs];
  externalEdges.forEach(edge => {
    if (edge.target === nodeToAdd.id) {
      const inputPort = newNodeType?.inputs.find(i => i.id === edge.targetHandle) || {
        id: edge.targetHandle || 'input',
        label: 'Input',
        labelAr: 'مدخل',
        type: 'any' as const,
      };
      if (!newExternalInputs.find(i => i.id === inputPort.id)) {
        newExternalInputs.push(inputPort);
      }
    }
  });
  
  // Check if new node adds external outputs
  const newExternalOutputs = [...currentOutputs];
  externalEdges.forEach(edge => {
    if (edge.source === nodeToAdd.id) {
      const outputPort = newNodeType?.outputs.find(o => o.id === edge.sourceHandle) || {
        id: edge.sourceHandle || 'output',
        label: 'Output',
        labelAr: 'مخرج',
        type: 'any' as const,
      };
      if (!newExternalOutputs.find(o => o.id === outputPort.id)) {
        newExternalOutputs.push(outputPort);
      }
    }
  });
  
  // Return updated group node
  return {
    ...groupNode,
    data: {
      ...groupData,
      childNodes: [...existingChildNodes, adjustedNode],
      childEdges: [...existingChildEdges, ...internalEdges],
      externalInputs: newExternalInputs,
      externalOutputs: newExternalOutputs,
    } as GroupNodeData,
  };
}

/**
 * Remove a node from a group
 */
export function removeNodeFromGroup(
  groupNode: WorkflowNode,
  nodeIdToRemove: string
): {
  updatedGroup: WorkflowNode;
  removedNode: WorkflowNode | null;
  removedEdges: WorkflowEdge[];
} {
  if (!isGroupNode(groupNode)) {
    throw new Error('Target node is not a group');
  }
  
  const groupData = groupNode.data as GroupNodeData;
  const childNodes = groupData.childNodes || [];
  const childEdges = groupData.childEdges || [];
  
  // Find the node to remove
  const removedNode = childNodes.find(n => n.id === nodeIdToRemove) || null;
  
  // Filter out the node
  const remainingNodes = childNodes.filter(n => n.id !== nodeIdToRemove);
  
  // Filter out edges connected to the removed node
  const removedEdges = childEdges.filter(
    e => e.source === nodeIdToRemove || e.target === nodeIdToRemove
  );
  const remainingEdges = childEdges.filter(
    e => e.source !== nodeIdToRemove && e.target !== nodeIdToRemove
  );
  
  // Update external inputs/outputs - recalculate based on remaining nodes
  const remainingNodeIds = new Set(remainingNodes.map(n => n.id));
  
  // Return updated group
  return {
    updatedGroup: {
      ...groupNode,
      data: {
        ...groupData,
        childNodes: remainingNodes,
        childEdges: remainingEdges,
      } as GroupNodeData,
    },
    removedNode,
    removedEdges,
  };
}

/**
 * Update child nodes inside a group (for sub-canvas editing)
 */
export function updateGroupChildren(
  groupNode: WorkflowNode,
  updatedChildNodes: WorkflowNode[],
  updatedChildEdges: WorkflowEdge[]
): WorkflowNode {
  if (!isGroupNode(groupNode)) {
    throw new Error('Target node is not a group');
  }
  
  const groupData = groupNode.data as GroupNodeData;
  
  // Recalculate external inputs/outputs based on updated children
  const childNodeIds = new Set(updatedChildNodes.map(n => n.id));
  const externalInputs: PortDefinition[] = [];
  const externalOutputs: PortDefinition[] = [];
  
  // Find nodes that have inputs not connected internally
  updatedChildNodes.forEach(node => {
    const nodeType = nodeRegistry[node.data?.type || ''];
    if (!nodeType) return;
    
    // Check each input - if not connected internally, it's external
    nodeType.inputs.forEach(input => {
      const hasInternalConnection = updatedChildEdges.some(
        e => e.target === node.id && e.targetHandle === input.id
      );
      if (!hasInternalConnection && !externalInputs.find(i => i.id === input.id)) {
        externalInputs.push(input);
      }
    });
    
    // Check each output - if not connected internally, it's external
    nodeType.outputs.forEach(output => {
      const hasInternalConnection = updatedChildEdges.some(
        e => e.source === node.id && e.sourceHandle === output.id
      );
      if (!hasInternalConnection && !externalOutputs.find(o => o.id === output.id)) {
        externalOutputs.push(output);
      }
    });
  });
  
  return {
    ...groupNode,
    data: {
      ...groupData,
      childNodes: updatedChildNodes,
      childEdges: updatedChildEdges,
      externalInputs,
      externalOutputs,
    } as GroupNodeData,
  };
}

