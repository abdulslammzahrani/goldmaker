/**
 * TechnicalInputNode Component
 * عقدة المؤشرات الفنية
 */

import { memo } from 'react';
import { BarChart3 } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface TechnicalInputNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const TechnicalInputNode = memo(function TechnicalInputNode(props: TechnicalInputNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<BarChart3 className="w-4 h-4 text-[#7C4DFF]" />}
      color="#7C4DFF"
    />
  );
});

