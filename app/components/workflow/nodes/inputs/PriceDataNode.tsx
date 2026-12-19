/**
 * PriceDataNode Component
 * عقدة بيانات السعر
 */

import { memo } from 'react';
import { TrendingUp } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface PriceDataNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const PriceDataNode = memo(function PriceDataNode(props: PriceDataNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<TrendingUp className="w-4 h-4 text-[#F5C518]" />}
      color="#F5C518"
    />
  );
});

