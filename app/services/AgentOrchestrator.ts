/**
 * Agent Orchestrator
 * منسق الوكلاء المتعددين لإدارة وتحليل القرارات
 */

export interface Agent {
  id: string;
  name: string;
  nameAr: string;
  weight: number; // Weight in decision (0-1)
  accuracy: number; // Historical accuracy (0-100)
  decision: 'BUY' | 'SELL' | 'HOLD' | 'STRONG_BUY' | 'STRONG_SELL';
  confidence: number; // Confidence in this decision (0-100)
  reasoning: string;
  reasoningAr: string;
  color: string;
}

export interface AgentVote {
  agentId: string;
  agentName: string;
  decision: Agent['decision'];
  confidence: number;
  weight: number;
  reasoning: string;
}

export interface ConsensusResult {
  finalDecision: 'BUY' | 'SELL' | 'HOLD' | 'STRONG_BUY' | 'STRONG_SELL';
  confidence: number; // Overall confidence (0-100)
  agentVotes: AgentVote[];
  buyScore: number;
  sellScore: number;
  holdScore: number;
  reasoning: string;
  reasoningAr: string;
}

/**
 * إنشاء الوكلاء الافتراضيين
 */
export function createDefaultAgents(): Agent[] {
  return [
    {
      id: 'market',
      name: 'Market Agent',
      nameAr: 'وكيل السوق',
      weight: 0.20,
      accuracy: 75,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Analyzing market movements',
      reasoningAr: 'تحليل حركة السوق',
      color: '#10B981',
    },
    {
      id: 'sentiment',
      name: 'Sentiment Agent',
      nameAr: 'وكيل المشاعر',
      weight: 0.15,
      accuracy: 72,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Analyzing market sentiment',
      reasoningAr: 'تحليل معنويات السوق',
      color: '#7C4DFF',
    },
    {
      id: 'risk',
      name: 'Risk Agent',
      nameAr: 'وكيل المخاطر',
      weight: 0.15,
      accuracy: 85,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Assessing risk levels',
      reasoningAr: 'تقييم مستويات المخاطر',
      color: '#6B7280',
    },
    {
      id: 'news',
      name: 'News Agent',
      nameAr: 'وكيل الأخبار',
      weight: 0.20,
      accuracy: 78,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Analyzing news impact',
      reasoningAr: 'تحليل تأثير الأخبار',
      color: '#00E676',
    },
    {
      id: 'technical',
      name: 'Technical Agent',
      nameAr: 'وكيل الفني',
      weight: 0.15,
      accuracy: 70,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Analyzing technical indicators',
      reasoningAr: 'تحليل المؤشرات الفنية',
      color: '#F5C518',
    },
    {
      id: 'institutional',
      name: 'Institutional Agent',
      nameAr: 'وكيل المؤسسات',
      weight: 0.15,
      accuracy: 80,
      decision: 'HOLD',
      confidence: 0,
      reasoning: 'Tracking institutional flows',
      reasoningAr: 'تتبع تدفقات المؤسسات',
      color: '#FF1744',
    },
  ];
}

/**
 * تحديث قرار وكيل بناءً على البيانات
 */
export function updateAgentDecision(
  agent: Agent,
  data: {
    sentiment?: number;
    newsImpact?: number;
    technicalSignals?: { type: 'buy' | 'sell' | 'hold'; strength: string }[];
    riskLevel?: 'low' | 'medium' | 'high' | 'extreme';
    marketTrend?: 'bullish' | 'bearish' | 'neutral';
  }
): Agent {
  let decision: Agent['decision'] = 'HOLD';
  let confidence = 50;
  let reasoning = '';
  let reasoningAr = '';

  switch (agent.id) {
    case 'sentiment':
      if (data.sentiment !== undefined) {
        if (data.sentiment > 70) {
          decision = 'BUY';
          confidence = Math.min(95, 60 + (data.sentiment - 70) * 1.5);
        } else if (data.sentiment < 30) {
          decision = 'SELL';
          confidence = Math.min(95, 60 + (30 - data.sentiment) * 1.5);
        } else {
          decision = 'HOLD';
          confidence = 50;
        }
        reasoning = `Sentiment at ${data.sentiment}%`;
        reasoningAr = `المشاعر عند ${data.sentiment}%`;
      }
      break;

    case 'news':
      if (data.newsImpact !== undefined) {
        if (data.newsImpact > 10) {
          decision = 'STRONG_BUY';
          confidence = 85;
        } else if (data.newsImpact > 0) {
          decision = 'BUY';
          confidence = 70;
        } else if (data.newsImpact < -10) {
          decision = 'STRONG_SELL';
          confidence = 85;
        } else if (data.newsImpact < 0) {
          decision = 'SELL';
          confidence = 70;
        } else {
          decision = 'HOLD';
          confidence = 50;
        }
        reasoning = `News impact: $${data.newsImpact.toFixed(2)}`;
        reasoningAr = `تأثير الأخبار: $${data.newsImpact.toFixed(2)}`;
      }
      break;

    case 'technical':
      if (data.technicalSignals && data.technicalSignals.length > 0) {
        const buySignals = data.technicalSignals.filter(s => s.type === 'buy');
        const sellSignals = data.technicalSignals.filter(s => s.type === 'sell');
        const strongSignals = data.technicalSignals.filter(s => s.strength === 'strong' || s.strength === 'very_strong');

        if (buySignals.length > sellSignals.length && strongSignals.length > 0) {
          decision = buySignals.length >= 3 ? 'STRONG_BUY' : 'BUY';
          confidence = Math.min(90, 60 + buySignals.length * 10);
        } else if (sellSignals.length > buySignals.length && strongSignals.length > 0) {
          decision = sellSignals.length >= 3 ? 'STRONG_SELL' : 'SELL';
          confidence = Math.min(90, 60 + sellSignals.length * 10);
        } else {
          decision = 'HOLD';
          confidence = 50;
        }
        reasoning = `${buySignals.length} buy, ${sellSignals.length} sell signals`;
        reasoningAr = `${buySignals.length} إشارة شراء، ${sellSignals.length} إشارة بيع`;
      }
      break;

    case 'risk':
      if (data.riskLevel) {
        if (data.riskLevel === 'extreme' || data.riskLevel === 'high') {
          decision = 'HOLD';
          confidence = 90;
          reasoning = 'High risk - recommend holding';
          reasoningAr = 'مخاطر عالية - يُنصح بالانتظار';
        } else if (data.riskLevel === 'low') {
          decision = 'BUY';
          confidence = 70;
          reasoning = 'Low risk environment';
          reasoningAr = 'بيئة مخاطر منخفضة';
        } else {
          decision = 'HOLD';
          confidence = 60;
          reasoning = 'Moderate risk';
          reasoningAr = 'مخاطر متوسطة';
        }
      }
      break;

    case 'market':
      if (data.marketTrend) {
        if (data.marketTrend === 'bullish') {
          decision = 'BUY';
          confidence = 75;
          reasoning = 'Bullish market trend';
          reasoningAr = 'اتجاه سوق صعودي';
        } else if (data.marketTrend === 'bearish') {
          decision = 'SELL';
          confidence = 75;
          reasoning = 'Bearish market trend';
          reasoningAr = 'اتجاه سوق هبوطي';
        } else {
          decision = 'HOLD';
          confidence = 50;
          reasoning = 'Neutral market trend';
          reasoningAr = 'اتجاه سوق محايد';
        }
      }
      break;

    case 'institutional':
      // Institutional agent would track large trades, ETF flows, etc.
      // For now, default to HOLD
      decision = 'HOLD';
      confidence = 50;
      reasoning = 'Monitoring institutional activity';
      reasoningAr = 'مراقبة نشاط المؤسسات';
      break;
  }

  return {
    ...agent,
    decision,
    confidence,
    reasoning,
    reasoningAr,
  };
}

/**
 * حساب الإجماع من جميع الوكلاء
 */
export function calculateConsensus(agents: Agent[]): ConsensusResult {
  const votes: AgentVote[] = agents.map(agent => ({
    agentId: agent.id,
    agentName: agent.nameAr,
    decision: agent.decision,
    confidence: agent.confidence,
    weight: agent.weight * (agent.accuracy / 100), // Weighted by accuracy
    reasoning: agent.reasoningAr,
  }));

  // Calculate weighted scores
  let buyScore = 0;
  let sellScore = 0;
  let holdScore = 0;
  let totalWeight = 0;

  votes.forEach(vote => {
    const weightedConfidence = vote.confidence * vote.weight;
    totalWeight += vote.weight;

    switch (vote.decision) {
      case 'STRONG_BUY':
        buyScore += weightedConfidence * 1.5;
        break;
      case 'BUY':
        buyScore += weightedConfidence;
        break;
      case 'HOLD':
        holdScore += weightedConfidence;
        break;
      case 'SELL':
        sellScore += weightedConfidence;
        break;
      case 'STRONG_SELL':
        sellScore += weightedConfidence * 1.5;
        break;
    }
  });

  // Normalize scores
  if (totalWeight > 0) {
    buyScore /= totalWeight;
    sellScore /= totalWeight;
    holdScore /= totalWeight;
  }

  // Determine final decision
  let finalDecision: ConsensusResult['finalDecision'] = 'HOLD';
  let confidence = 50;
  let reasoning = '';
  let reasoningAr = '';

  const maxScore = Math.max(buyScore, sellScore, holdScore);
  const buyVotes = votes.filter(v => v.decision === 'BUY' || v.decision === 'STRONG_BUY').length;
  const sellVotes = votes.filter(v => v.decision === 'SELL' || v.decision === 'STRONG_SELL').length;
  const strongBuyVotes = votes.filter(v => v.decision === 'STRONG_BUY').length;
  const strongSellVotes = votes.filter(v => v.decision === 'STRONG_SELL').length;

  if (buyScore > sellScore && buyScore > holdScore) {
    if (strongBuyVotes >= 2 && buyScore > 70) {
      finalDecision = 'STRONG_BUY';
      confidence = Math.min(95, buyScore);
      reasoning = `Strong consensus for buying (${buyVotes} agents)`;
      reasoningAr = `إجماع قوي على الشراء (${buyVotes} وكلاء)`;
    } else if (buyVotes >= 3 && buyScore > 60) {
      finalDecision = 'BUY';
      confidence = Math.min(90, buyScore);
      reasoning = `Consensus for buying (${buyVotes} agents)`;
      reasoningAr = `إجماع على الشراء (${buyVotes} وكلاء)`;
    } else {
      finalDecision = 'HOLD';
      confidence = 50;
      reasoning = 'Mixed signals - holding recommended';
      reasoningAr = 'إشارات مختلطة - يُنصح بالانتظار';
    }
  } else if (sellScore > buyScore && sellScore > holdScore) {
    if (strongSellVotes >= 2 && sellScore > 70) {
      finalDecision = 'STRONG_SELL';
      confidence = Math.min(95, sellScore);
      reasoning = `Strong consensus for selling (${sellVotes} agents)`;
      reasoningAr = `إجماع قوي على البيع (${sellVotes} وكلاء)`;
    } else if (sellVotes >= 3 && sellScore > 60) {
      finalDecision = 'SELL';
      confidence = Math.min(90, sellScore);
      reasoning = `Consensus for selling (${sellVotes} agents)`;
      reasoningAr = `إجماع على البيع (${sellVotes} وكلاء)`;
    } else {
      finalDecision = 'HOLD';
      confidence = 50;
      reasoning = 'Mixed signals - holding recommended';
      reasoningAr = 'إشارات مختلطة - يُنصح بالانتظار';
    }
  } else {
    finalDecision = 'HOLD';
    confidence = Math.max(50, holdScore);
    reasoning = 'No clear consensus - holding recommended';
    reasoningAr = 'لا يوجد إجماع واضح - يُنصح بالانتظار';
  }

  return {
    finalDecision,
    confidence: Math.round(confidence),
    agentVotes: votes,
    buyScore: Math.round(buyScore),
    sellScore: Math.round(sellScore),
    holdScore: Math.round(holdScore),
    reasoning,
    reasoningAr,
  };
}

/**
 * تحديث دقة الوكلاء بناءً على النتائج الفعلية
 */
export function updateAgentAccuracy(
  agents: Agent[],
  agentId: string,
  wasCorrect: boolean
): Agent[] {
  return agents.map(agent => {
    if (agent.id === agentId) {
      // Update accuracy (simple moving average)
      const newAccuracy = wasCorrect
        ? Math.min(100, agent.accuracy + 1)
        : Math.max(0, agent.accuracy - 2);
      
      // Adjust weight based on accuracy
      const newWeight = Math.max(0.05, Math.min(0.30, agent.weight * (newAccuracy / agent.accuracy)));

      return {
        ...agent,
        accuracy: newAccuracy,
        weight: newWeight,
      };
    }
    return agent;
  });
}



























