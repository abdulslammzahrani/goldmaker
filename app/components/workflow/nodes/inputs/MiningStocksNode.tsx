/**
 * MiningStocksNode Component
 * عقدة بيانات أسهم المناجم
 */

import { memo } from 'react';
import { Pickaxe } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface MiningStocksNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const MiningStocksNode = memo(function MiningStocksNode(props: MiningStocksNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Pickaxe className="w-4 h-4 text-[#8B4513]" />}
      color="#8B4513"
    />
  );
});
















