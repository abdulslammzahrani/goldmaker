/**
 * MacroDataNode Component
 * عقدة البيانات الاقتصادية الكلية
 */

import { memo } from 'react';
import { Globe2 } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface MacroDataNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const MacroDataNode = memo(function MacroDataNode(props: MacroDataNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Globe2 className="w-4 h-4 text-[#FF6B35]" />}
      color="#FF6B35"
    />
  );
});

