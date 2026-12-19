/**
 * SentimentNode Component
 * عقدة تحليل المشاعر
 */

import { memo } from 'react';
import { Heart } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface SentimentNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const SentimentNode = memo(function SentimentNode(props: SentimentNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Heart className="w-4 h-4 text-[#E91E63]" />}
      color="#E91E63"
    />
  );
});

