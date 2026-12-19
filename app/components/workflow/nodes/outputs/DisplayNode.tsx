/**
 * DisplayNode Component
 * عقدة العرض البصري
 */

import { memo } from 'react';
import { Monitor } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface DisplayNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const DisplayNode = memo(function DisplayNode(props: DisplayNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Monitor className="w-4 h-4 text-[#2196F3]" />}
      color="#2196F3"
    />
  );
});

