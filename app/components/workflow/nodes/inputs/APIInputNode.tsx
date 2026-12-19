/**
 * API Input Node
 * عقدة إدخال API
 */

import React, { useState, useEffect } from 'react';
import { NodeProps, Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Plug, RefreshCw, Check, X, ChevronDown } from 'lucide-react';
import { getAPIRegistry } from '../../../../services/api';
import { APIProviderInfo, APICategory } from '../../../../services/api/providers/BaseAPIProvider';

interface APIInputNodeData {
  label: string;
  labelAr: string;
  status?: 'idle' | 'running' | 'success' | 'error';
  config?: {
    providerId?: string;
    category?: APICategory;
    endpoint?: string;
  };
  result?: any;
  error?: string;
}

const categoryColors: Record<APICategory, string> = {
  ai: 'from-emerald-500 to-teal-600',
  market: 'from-blue-500 to-indigo-600',
  news: 'from-red-500 to-rose-600',
  economic: 'from-purple-500 to-violet-600',
};

export function APIInputNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as APIInputNodeData;
  const [providers, setProviders] = useState<APIProviderInfo[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<APIProviderInfo | null>(null);

  useEffect(() => {
    const registry = getAPIRegistry();
    const allProviders = registry.getProvidersInfo();
    setProviders(allProviders.filter(p => p.enabled && p.status === 'connected'));
    
    if (nodeData.config?.providerId) {
      const provider = allProviders.find(p => p.id === nodeData.config?.providerId);
      if (provider) {
        setSelectedProvider(provider);
      }
    }
  }, [nodeData.config?.providerId]);

  const getStatusColor = () => {
    switch (nodeData.status) {
      case 'running':
        return 'border-amber-500 shadow-amber-500/20';
      case 'success':
        return 'border-emerald-500 shadow-emerald-500/20';
      case 'error':
        return 'border-red-500 shadow-red-500/20';
      default:
        return selected ? 'border-amber-500' : 'border-slate-600';
    }
  };

  const getStatusIcon = () => {
    switch (nodeData.status) {
      case 'running':
        return <RefreshCw className="w-3 h-3 animate-spin text-amber-500" />;
      case 'success':
        return <Check className="w-3 h-3 text-emerald-500" />;
      case 'error':
        return <X className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`
        min-w-[220px] bg-gradient-to-br from-slate-800/90 to-slate-900/90
        border-2 ${getStatusColor()}
        rounded-xl shadow-lg backdrop-blur-sm
        ${selected ? 'shadow-xl' : ''}
      `}
    >
      {/* Header */}
      <div className={`px-4 py-3 bg-gradient-to-r ${selectedProvider ? categoryColors[selectedProvider.category] : 'from-slate-600 to-slate-700'} rounded-t-xl`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plug className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-white">
              {nodeData.labelAr || 'اتصال API'}
            </span>
          </div>
          {getStatusIcon()}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Provider Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-full flex items-center justify-between px-3 py-2 bg-slate-700/50 rounded-lg text-sm text-slate-300 hover:bg-slate-600/50 transition"
          >
            {selectedProvider ? (
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${selectedProvider.status === 'connected' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                <span>{selectedProvider.nameAr}</span>
              </div>
            ) : (
              <span className="text-slate-500">اختر API...</span>
            )}
            <ChevronDown className={`w-4 h-4 transition ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-10 max-h-48 overflow-y-auto">
              {providers.length === 0 ? (
                <div className="p-3 text-sm text-slate-500 text-center">
                  لا توجد APIs متصلة
                </div>
              ) : (
                providers.map(provider => (
                  <button
                    key={provider.id}
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-700 transition ${
                      selectedProvider?.id === provider.id ? 'bg-slate-700' : ''
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${provider.status === 'connected' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                    <span className="text-slate-300">{provider.nameAr}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Selected Provider Info */}
        {selectedProvider && (
          <div className="text-xs text-slate-500">
            {selectedProvider.descriptionAr}
          </div>
        )}

        {/* Result Preview */}
        {nodeData.result && (
          <div className="text-xs bg-slate-700/50 rounded-lg p-2 font-mono text-emerald-400 truncate">
            {JSON.stringify(nodeData.result).slice(0, 50)}...
          </div>
        )}

        {/* Error */}
        {nodeData.error && (
          <div className="text-xs bg-red-500/10 border border-red-500/30 rounded-lg p-2 text-red-400">
            {nodeData.error}
          </div>
        )}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Left}
        className="!w-3 !h-3 !bg-amber-500 !border-2 !border-slate-800"
      />
    </motion.div>
  );
}

export default APIInputNode;
















