/**
 * NewsInputNode Component
 * عقدة تغذية الأخبار
 */

import { memo } from 'react';
import { Newspaper } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface NewsInputNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const NewsInputNode = memo(function NewsInputNode(props: NewsInputNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Newspaper className="w-4 h-4 text-[#00E676]" />}
      color="#00E676"
    />
  );
});

