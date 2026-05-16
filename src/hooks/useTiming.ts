import { useState, useEffect, useCallback, useRef } from 'react';
import { TimingEntry, TrackState, RaceMessage, PID } from '../types';
import { parseEntry, categorizeMessage } from '../lib/timing-utils';
import { translateToEnglish } from '../services/translationService';

const WS_URL = 'wss://livetiming.azurewebsites.net/';

export function useTiming(eventId: string) {
  const [connected, setConnected] = useState(false);
  const [entries, setEntries] = useState<TimingEntry[]>([]);
  const [trackState, setTrackState] = useState<TrackState | null>(null);
  const [messages, setMessages] = useState<RaceMessage[]>([]);
  const [trackName, setTrackName] = useState<string>('');
  const [sessionName, setSessionName] = useState<string>('');
  const [carsOnTrack, setCarsOnTrack] = useState<number>(0);
  const [carsInPits, setCarsInPits] = useState<number>(0);
  const [serverOffset, setServerOffset] = useState<number>(0);
  const wsRef = useRef<WebSocket | null>(null);
  const processedMessageIds = useRef<Set<string>>(new Set());

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      const subscribeMsg = {
        eventId: String(eventId),
        eventPid: [0, 3, 4, 9002],
        clientLocalTime: Date.now()
      };
      ws.send(JSON.stringify(subscribeMsg));
    };

    ws.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);
        const pid = String(data.PID);

        if (pid === PID.TIME_SYNC) {
          const now = Date.now();
          const serverTime = parseInt(data.serverLocalTime);
          setServerOffset(now - serverTime);
          return;
        }

        if (pid === PID.NOT_FOUND) {
          console.warn('Event not found or inactive');
          setConnected(false);
          return;
        }

        switch (pid) {
          case PID.RESULTS:
            if (data.TRACKNAME) setTrackName(data.TRACKNAME);
            if (data.S_NAME || data.SESSIONNAME || data.EVENTNAME || data.E_NAME || data.DESCRIPTION) {
              setSessionName(data.S_NAME || data.SESSIONNAME || data.EVENTNAME || data.E_NAME || data.DESCRIPTION || '');
            }
            if (data.RESULT) {
              const parsed = data.RESULT.map(parseEntry);
              setEntries(parsed.sort((a, b) => (parseInt(a.position) || 999) - (parseInt(b.position) || 999)));
              
              // Active vs Pits count
              const activeCount = parsed.filter(e => 
                parseInt(e.position) > 0 && 
                !e.lastLapTimeStatus?.includes('retired') &&
                !e.lastLapTime?.includes('PIT')
              ).length;
              setCarsOnTrack(activeCount);

              const pitCount = parsed.filter(e => 
                parseInt(e.position) > 0 && 
                e.lastLapTime?.includes('PIT')
              ).length;
              setCarsInPits(pitCount);
            }
            break;
          case PID.TRACK_STATE:
            setTrackState({
              trackState: data.TRACKSTATE,
              timeState: data.TIMESTATE,
              endTime: data.ENDTIME,
              tod: data.TOD
            });
            break;
          case PID.MESSAGES:
            if (data.MESSAGES) {
              const incoming = data.MESSAGES.filter((m: any) => !processedMessageIds.current.has(m.ID));
              
              if (incoming.length > 0) {
                const newMsgs: RaceMessage[] = await Promise.all(incoming.map(async (m: any) => {
                  processedMessageIds.current.add(m.ID);
                  const type = categorizeMessage(m.MESSAGE);
                  let translated = undefined;
                  
                  // Simple check for German or non-English characters/keywords
                  const isGerman = /[\u00c0-\u01ff]|Strafe|Runde|Stopp|Rennleitung/i.test(m.MESSAGE);
                  if (isGerman) {
                    translated = await translateToEnglish(m.MESSAGE);
                  }

                  const rawTime = m.MESSGETIME;
                  let parsedTime = parseInt(rawTime);
                  
                  // If timestamp is too small (e.g., HHMMSS or seconds), convert or fallback
                  if (isNaN(parsedTime) || parsedTime < 1000000000) {
                    // Try to parse HHMMSS if it's a string
                    if (typeof rawTime === 'string' && rawTime.length >= 4) {
                      const now = new Date();
                      const hh = parseInt(rawTime.substring(0, 2));
                      const mm = parseInt(rawTime.substring(2, 4));
                      const ss = rawTime.length >= 6 ? parseInt(rawTime.substring(4, 6)) : 0;
                      now.setHours(hh, mm, ss);
                      parsedTime = now.getTime();
                    } else {
                      parsedTime = Date.now();
                    }
                  }

                  return {
                    id: m.ID,
                    time: parsedTime,
                    message: m.MESSAGE,
                    translatedMessage: translated,
                    group: m.MESSAGEGROUP,
                    type
                  };
                }));

                setMessages(prev => {
                  const combined = [...newMsgs, ...prev];
                  const unique = combined.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
                  return unique.slice(0, 50);
                });
              }
            }
            break;
        }
      } catch (err) {
        console.error('Error parsing WS message', err);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      // Attempt reconnect after 3s
      setTimeout(connect, 3000);
    };

    ws.onerror = (err) => {
      console.error('WS Error:', err);
      ws.close();
    };
  }, [eventId]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  return {
    connected,
    entries,
    trackState,
    messages,
    trackName,
    sessionName,
    carsOnTrack,
    carsInPits,
    serverOffset
  };
}
