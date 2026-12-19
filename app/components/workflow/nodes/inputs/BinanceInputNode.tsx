/**
 * BinanceInputNode Component
 * عقدة بيانات Binance للعملات الرقمية
 */

import { memo } from 'react';
import { Bitcoin } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface BinanceInputNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const BinanceInputNode = memo(function BinanceInputNode(props: BinanceInputNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Bitcoin className="w-4 h-4 text-[#F0B90B]" />}
      color="#F0B90B"
    />
  );
});
















