/**
 * QuantitativeNode Component
 * عقدة التحليل الكمي (القناص الكمي)
 */

import { memo } from 'react';
import { Target } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface QuantitativeNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const QuantitativeNode = memo(function QuantitativeNode(props: QuantitativeNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Target className="w-4 h-4 text-[#FF9800]" />}
      color="#FF9800"
    />
  );
});

