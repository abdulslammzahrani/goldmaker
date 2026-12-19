/**
 * WorldGoldCouncilNode Component
 * عقدة بيانات مجلس الذهب العالمي
 */

import { memo } from 'react';
import { Gem } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface WorldGoldCouncilNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const WorldGoldCouncilNode = memo(function WorldGoldCouncilNode(props: WorldGoldCouncilNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Gem className="w-4 h-4 text-[#D4AF37]" />}
      color="#D4AF37"
    />
  );
});
















