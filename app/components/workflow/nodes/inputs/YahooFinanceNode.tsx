/**
 * YahooFinanceNode Component
 * عقدة بيانات Yahoo Finance
 */

import { memo } from 'react';
import { LineChart } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface YahooFinanceNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const YahooFinanceNode = memo(function YahooFinanceNode(props: YahooFinanceNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<LineChart className="w-4 h-4 text-[#720e9e]" />}
      color="#720e9e"
    />
  );
});
















