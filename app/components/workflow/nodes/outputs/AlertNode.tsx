/**
 * AlertNode Component
 * عقدة التنبيهات
 */

import { memo } from 'react';
import { Bell } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface AlertNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const AlertNode = memo(function AlertNode(props: AlertNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Bell className="w-4 h-4 text-[#FF1744]" />}
      color="#FF1744"
    />
  );
});

