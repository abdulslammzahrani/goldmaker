/**
 * DecisionNode Component
 * عقدة محرك القرار (Alpha Matrix)
 */

import { memo } from 'react';
import { Zap } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface DecisionNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const DecisionNode = memo(function DecisionNode(props: DecisionNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Zap className="w-4 h-4 text-[#00E676]" />}
      color="#00E676"
    />
  );
});

