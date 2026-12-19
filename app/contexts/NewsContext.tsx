import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { NewsItem, analyzeNewsBatch, NewsAnalysisResult, analyzeNewsSentiment } from '../services/NewsAnalysisService';
import { registerNewsContextSetter } from './DataIntegrationContext';

interface NewsContextType {
  // News data
  news: NewsItem[];
  setNews: (news: NewsItem[]) => void;
  
  // Analysis results
  newsAnalysis: {
    averageSentiment: number;
    totalImpact: number;
    highImpactNews: NewsItem[];
    sentimentBreakdown: {
      bullish: number;
      bearish: number;
      neutral: number;
    };
  } | null;
  
  // Individual news analyses
  getNewsAnalysis: (newsId: string) => NewsAnalysisResult | null;
  
  // Real-time updates
  isAnalyzing: boolean;
}

const NewsContext = createContext<NewsContextType | undefined>(undefined);

export function NewsProvider({ children }: { children: ReactNode }) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsAnalyses, setNewsAnalyses] = useState<Map<string, NewsAnalysisResult>>(new Map());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Register setter with DataIntegrationContext for auto-sync
  // This allows DataIntegrationContext to automatically update NewsContext when news is fetched
  useEffect(() => {
    registerNewsContextSetter(setNews);
    return () => {
      registerNewsContextSetter(() => {});
    };
  }, []);

  // Analyze news when it changes
  useEffect(() => {
    if (news.length === 0) return;

    setIsAnalyzing(true);
    
    // Simulate analysis delay
    const timeoutId = setTimeout(() => {
      try {
        // Analyze each news item
        const analyses = new Map<string, NewsAnalysisResult>();
        news.forEach(item => {
          try {
            const analysis = analyzeNewsSentiment(item);
            analyses.set(item.id, analysis);
          } catch (error) {
            console.error(`Error analyzing news item ${item.id}:`, error);
            // Continue with other items even if one fails
          }
        });
        
        setNewsAnalyses(analyses);
        setIsAnalyzing(false);
      } catch (error) {
        console.error('Error in news analysis:', error);
        setIsAnalyzing(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [news]);

  // Calculate batch analysis
  const newsAnalysis = news.length > 0 ? analyzeNewsBatch(news) : null;

  const getNewsAnalysis = (newsId: string): NewsAnalysisResult | null => {
    return newsAnalyses.get(newsId) || null;
  };

  const value: NewsContextType = {
    news,
    setNews,
    newsAnalysis,
    getNewsAnalysis,
    isAnalyzing,
  };

  return (
    <NewsContext.Provider value={value}>
      {children}
    </NewsContext.Provider>
  );
}

/**
 * Hook للوصول إلى News context
 */
export function useNews() {
  const context = useContext(NewsContext);
  if (!context) {
    throw new Error('useNews must be used within NewsProvider');
  }
  return context;
}

