/**
 * AI Analysis Service
 * خدمة تحليل الأخبار باستخدام AI خارجي (OpenAI/Gemini) أو محلي
 */

export interface AIAnalysisConfig {
  provider: 'openai' | 'gemini' | 'local';
  apiKey?: string;
  model?: string;
  enabled: boolean;
}

export interface AINewsAnalysis {
  sentiment: number;           // 0-100
  priceImpact: number;         // بالدولار
  confidence: number;          // 0-100
  reasoning: string;
  reasoningAr: string;
  keyFactors: string[];
  timeToImpact: number;        // بالدقائق
  direction: 'up' | 'down' | 'neutral';
}

/**
 * الإعدادات الافتراضية
 */
let aiConfig: AIAnalysisConfig = {
  provider: 'local',
  enabled: false,
  model: 'gpt-4',
};

/**
 * تعيين إعدادات AI
 */
export function setAIConfig(config: Partial<AIAnalysisConfig>): void {
  aiConfig = { ...aiConfig, ...config };
}

/**
 * الحصول على الإعدادات الحالية
 */
export function getAIConfig(): AIAnalysisConfig {
  return { ...aiConfig };
}

/**
 * تحليل خبر باستخدام OpenAI
 */
async function analyzeWithOpenAI(
  newsTitle: string,
  newsSummary: string,
  currentPrice: number
): Promise<AINewsAnalysis> {
  if (!aiConfig.apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `You are a gold market analyst. Analyze the following news and predict its impact on gold price (XAU/USD).

Current Gold Price: $${currentPrice.toFixed(2)}
News Title: ${newsTitle}
News Summary: ${newsSummary}

Provide your analysis in JSON format with:
1. sentiment: number (0-100, where 50 is neutral, >50 is bullish, <50 is bearish)
2. priceImpact: number (expected price change in USD, can be negative)
3. confidence: number (0-100, how confident you are in this prediction)
4. reasoning: string (brief explanation in English)
5. reasoningAr: string (brief explanation in Arabic)
6. keyFactors: array of strings (main factors affecting the prediction)
7. timeToImpact: number (minutes until expected impact)
8. direction: "up" | "down" | "neutral"

Be realistic and consider:
- Fed policy changes typically impact gold within 30-60 minutes
- Geopolitical events have faster impact (15-45 minutes)
- USD strength/weakness impacts over 1-2 hours
- Typical gold price movements are $5-50 for high-impact news

Response format (JSON only, no markdown):`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aiConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: aiConfig.model || 'gpt-4',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional gold market analyst. Provide accurate, data-driven predictions in JSON format only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3, // Lower temperature for more consistent predictions
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '{}';
    
    // Parse JSON response (remove markdown if present)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonContent = jsonMatch ? jsonMatch[0] : content;
    const analysis = JSON.parse(jsonContent);

    return {
      sentiment: Math.max(0, Math.min(100, analysis.sentiment || 50)),
      priceImpact: analysis.priceImpact || 0,
      confidence: Math.max(0, Math.min(100, analysis.confidence || 50)),
      reasoning: analysis.reasoning || 'AI analysis completed',
      reasoningAr: analysis.reasoningAr || 'تم التحليل بواسطة الذكاء الاصطناعي',
      keyFactors: analysis.keyFactors || [],
      timeToImpact: analysis.timeToImpact || 60,
      direction: analysis.direction || 'neutral',
    };
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    // Fallback to local analysis
    return analyzeLocally(newsTitle, newsSummary, currentPrice);
  }
}

/**
 * تحليل خبر باستخدام Google Gemini
 */
async function analyzeWithGemini(
  newsTitle: string,
  newsSummary: string,
  currentPrice: number
): Promise<AINewsAnalysis> {
  if (!aiConfig.apiKey) {
    throw new Error('Gemini API key not configured');
  }

  const prompt = `أنت محلل ذهب محترف. قم بتحليل الخبر التالي وتوقع تأثيره على سعر الذهب (XAU/USD).

السعر الحالي: $${currentPrice.toFixed(2)}
عنوان الخبر: ${newsTitle}
ملخص الخبر: ${newsSummary}

قم بتحديد:
1. المشاعر (sentiment): رقم من 0-100 (50 محايد، >50 صعودي، <50 هبوطي)
2. التأثير السعري (priceImpact): التغير المتوقع بالدولار (يمكن أن يكون سالب)
3. الثقة (confidence): رقم من 0-100
4. السبب (reasoning): شرح مختصر بالإنجليزية
5. السبب بالعربية (reasoningAr): شرح مختصر بالعربية
6. العوامل الرئيسية (keyFactors): قائمة بالعوامل المؤثرة
7. وقت التأثير (timeToImpact): بالدقائق
8. الاتجاه (direction): "up" أو "down" أو "neutral"

كن واقعياً واعتبر:
- تغييرات الفيدرالي تؤثر خلال 30-60 دقيقة
- الأحداث الجيوسياسية أسرع (15-45 دقيقة)
- قوة/ضعف الدولار يؤثر خلال 1-2 ساعة
- تحركات الذهب النموذجية $5-50 للأخبار عالية التأثير

أجب بصيغة JSON فقط:`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${aiConfig.model || 'gemini-pro'}:generateContent?key=${aiConfig.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content =
      data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

    // Parse JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonContent = jsonMatch ? jsonMatch[0] : content;
    const analysis = JSON.parse(jsonContent);

    return {
      sentiment: Math.max(0, Math.min(100, analysis.sentiment || 50)),
      priceImpact: analysis.priceImpact || 0,
      confidence: Math.max(0, Math.min(100, analysis.confidence || 50)),
      reasoning: analysis.reasoning || 'AI analysis completed',
      reasoningAr: analysis.reasoningAr || 'تم التحليل بواسطة الذكاء الاصطناعي',
      keyFactors: analysis.keyFactors || [],
      timeToImpact: analysis.timeToImpact || 60,
      direction: analysis.direction || 'neutral',
    };
  } catch (error) {
    console.error('Gemini analysis error:', error);
    // Fallback to local analysis
    return analyzeLocally(newsTitle, newsSummary, currentPrice);
  }
}

/**
 * تحليل محلي (بدون AI خارجي) - يستخدم قواعد بسيطة
 */
function analyzeLocally(
  newsTitle: string,
  newsSummary: string,
  currentPrice: number
): AINewsAnalysis {
  const text = `${newsTitle} ${newsSummary}`.toLowerCase();

  // Keywords analysis
  const bullishKeywords = [
    'crisis',
    'war',
    'inflation',
    'uncertainty',
    'rate cut',
    'weak dollar',
    'أزمة',
    'حرب',
    'تضخم',
    'عدم اليقين',
    'خفض الفائدة',
    'ضعف الدولار',
  ];
  const bearishKeywords = [
    'rate hike',
    'strong dollar',
    'stability',
    'growth',
    'strength',
    'رفع الفائدة',
    'قوة الدولار',
    'استقرار',
    'نمو',
  ];

  let bullishCount = 0;
  let bearishCount = 0;

  bullishKeywords.forEach(kw => {
    if (text.includes(kw)) bullishCount++;
  });
  bearishKeywords.forEach(kw => {
    if (text.includes(kw)) bearishCount++;
  });

  // Calculate sentiment
  let sentiment = 50; // neutral
  if (bullishCount > bearishCount) {
    sentiment = 50 + Math.min(40, (bullishCount - bearishCount) * 10);
  } else if (bearishCount > bullishCount) {
    sentiment = 50 - Math.min(40, (bearishCount - bullishCount) * 10);
  }

  // Estimate price impact
  const sentimentFactor = (sentiment - 50) / 50; // -1 to 1
  const priceImpact = sentimentFactor * 15; // Base impact of $15

  // Determine direction
  const direction: 'up' | 'down' | 'neutral' =
    sentiment > 55 ? 'up' : sentiment < 45 ? 'down' : 'neutral';

  return {
    sentiment: Math.round(sentiment),
    priceImpact: Math.round(priceImpact * 100) / 100,
    confidence: 60, // Lower confidence for local analysis
    reasoning: 'Local keyword-based analysis',
    reasoningAr: 'تحليل محلي بناءً على الكلمات المفتاحية',
    keyFactors: [
      bullishCount > 0 ? `${bullishCount} bullish indicators` : '',
      bearishCount > 0 ? `${bearishCount} bearish indicators` : '',
    ].filter(Boolean),
    timeToImpact: 60,
    direction,
  };
}

/**
 * تحليل خبر باستخدام AI (الوظيفة الرئيسية)
 */
export async function analyzeNewsWithAI(
  newsTitle: string,
  newsSummary: string,
  currentPrice: number
): Promise<AINewsAnalysis> {
  // إذا كان AI معطل، استخدم التحليل المحلي
  if (!aiConfig.enabled || aiConfig.provider === 'local') {
    return analyzeLocally(newsTitle, newsSummary, currentPrice);
  }

  try {
    if (aiConfig.provider === 'openai') {
      return await analyzeWithOpenAI(newsTitle, newsSummary, currentPrice);
    } else if (aiConfig.provider === 'gemini') {
      return await analyzeWithGemini(newsTitle, newsSummary, currentPrice);
    } else {
      return analyzeLocally(newsTitle, newsSummary, currentPrice);
    }
  } catch (error) {
    console.error('AI analysis failed, falling back to local:', error);
    return analyzeLocally(newsTitle, newsSummary, currentPrice);
  }
}

/**
 * تحليل مجموعة من الأخبار
 */
export async function analyzeNewsBatchWithAI(
  newsItems: Array<{ title: string; summary: string }>,
  currentPrice: number
): Promise<AINewsAnalysis[]> {
  const analyses = await Promise.all(
    newsItems.map(news =>
      analyzeNewsWithAI(news.title, news.summary, currentPrice)
    )
  );
  return analyses;
}





