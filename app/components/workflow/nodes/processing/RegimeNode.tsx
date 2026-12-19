/**
 * RegimeNode Component
 * عقدة كاشف النظام (Market Regime)
 */

import { memo } from 'react';
import { Activity } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface RegimeNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const RegimeNode = memo(function RegimeNode(props: RegimeNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Activity className="w-4 h-4 text-[#9C27B0]" />}
      color="#9C27B0"
    />
  );
});

