/**
 * CorrelationNode Component
 * عقدة صمام الأمان المترابط (Kill Switch)
 */

import { memo } from 'react';
import { GitBranch } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface CorrelationNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const CorrelationNode = memo(function CorrelationNode(props: CorrelationNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<GitBranch className="w-4 h-4 text-[#FF1744]" />}
      color="#FF1744"
    />
  );
});
















