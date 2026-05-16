import { useState, useEffect, useCallback, useRef } from 'react';
import { translateToEnglish } from '../services/translationService';

export interface TickerMessage {
  id: string;
  time: string;
  content: string;
  translatedContent?: string;
}

export function useLiveTicker() {
  const [tickerMessages, setTickerMessages] = useState<TickerMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const processedIds = useRef<Set<string>>(new Set());

  const fetchTicker = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/ticker');
      if (!response.ok) throw new Error(`Proxy error: ${response.status}`);
      
      const messages: TickerMessage[] = await response.json();
      
      const newMessages = messages.filter(m => !processedIds.current.has(m.id));
      
      if (newMessages.length > 0) {
        const translated = await Promise.all(newMessages.map(async (m) => {
          processedIds.current.add(m.id);
          const isGerman = /[\u00c0-\u01ff]|Strafe|Runde|Stopp|Rennleitung|Fahrer|Auto|Unfall/i.test(m.content);
          let translatedText = undefined;
          
          if (isGerman) {
            translatedText = await translateToEnglish(m.content);
          }

          return { ...m, translatedContent: translatedText };
        }));

        setTickerMessages(prev => {
          const combined = [...translated, ...prev];
          // Keep unique by ID and maintain order (newest first)
          const unique = Array.from(new Map(combined.map(m => [m.id, m])).values());
          return unique.slice(0, 50);
        });
      }
    } catch (err: any) {
      console.error('Ticker fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTicker();
    const interval = setInterval(fetchTicker, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [fetchTicker]);

  return { tickerMessages, loading, refresh: fetchTicker };
}
