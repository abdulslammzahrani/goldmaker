/**
 * SignalOutputNode Component
 * عقدة إشارة التداول
 */

import { memo } from 'react';
import { Radio } from 'lucide-react';
import { BaseNode, BaseNodeData } from '../BaseNode';

interface SignalOutputNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
}

export const SignalOutputNode = memo(function SignalOutputNode(props: SignalOutputNodeProps) {
  return (
    <BaseNode
      {...props}
      icon={<Radio className="w-4 h-4 text-[#00E676]" />}
      color="#00E676"
    />
  );
});

