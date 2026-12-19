/**
 * NormalizerNode Component
 * عقدة التطبيع (Z-Score)
 */

import { memo } from 'react';
import { Sigma } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface NormalizerNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const NormalizerNode = memo(function NormalizerNode(props: NormalizerNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Sigma className="w-4 h-4 text-[#00BCD4]" />}
      color="#00BCD4"
    />
  );
});

