/**
 * PredictionNode Component
 * عقدة التنبؤ بالسعر
 */

import { memo } from 'react';
import { TrendingUp } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface PredictionNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const PredictionNode = memo(function PredictionNode(props: PredictionNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<TrendingUp className="w-4 h-4 text-[#F5C518]" />}
      color="#F5C518"
    />
  );
});

