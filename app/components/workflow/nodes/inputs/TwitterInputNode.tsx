/**
 * TwitterInputNode Component
 * عقدة بيانات تويتر/X
 */

import { memo } from 'react';
import { Twitter } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface TwitterInputNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const TwitterInputNode = memo(function TwitterInputNode(props: TwitterInputNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Twitter className="w-4 h-4 text-[#1DA1F2]" />}
      color="#1DA1F2"
    />
  );
});
















