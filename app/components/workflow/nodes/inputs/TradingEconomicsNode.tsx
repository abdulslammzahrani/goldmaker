/**
 * TradingEconomicsNode Component
 * عقدة بيانات Trading Economics
 */

import { memo } from 'react';
import { Calendar } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface TradingEconomicsNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const TradingEconomicsNode = memo(function TradingEconomicsNode(props: TradingEconomicsNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Calendar className="w-4 h-4 text-[#1E88E5]" />}
      color="#1E88E5"
    />
  );
});
















