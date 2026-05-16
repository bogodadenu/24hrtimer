/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { useTiming } from './hooks/useTiming';
import { useLiveTicker } from './hooks/useLiveTicker';
import { useWeather } from './hooks/useWeather';
import { getFlagDetails, formatTime, getStatusColor, getMessageTypeStyles, getCarLogo, parseLapTimeToMs } from './lib/timing-utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Flag, 
  Timer, 
  MessageSquare, 
  CircleDot, 
  ArrowUp, 
  ArrowDown, 
  Maximize2,
  ChevronRight,
  Settings2,
  Activity,
  Tv,
  Layout,
  Languages,
  ScrollText,
  Radio,
  Thermometer,
  Cloud,
  Wind,
  Droplets,
  Video
} from 'lucide-react';

export default function App() {
  const [eventId, setEventId] = useState('50');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [isLiveView, setIsLiveView] = useState(true);
  const [liveInfoTab, setLiveInfoTab] = useState<'ticker' | 'racecontrol'>('racecontrol');
  const [showOriginalTicker, setShowOriginalTicker] = useState(false);
  const [activeStream, setActiveStream] = useState<'main' | 'car3'>('main');
  
  const { connected, entries, trackState, messages, trackName, sessionName, carsOnTrack, carsInPits } = useTiming(eventId);
  const { weather } = useWeather();

  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      if (trackState?.endTime) {
        const remaining = parseInt(trackState.endTime) - Date.now();
        setTimeRemaining(Math.max(0, remaining));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [trackState]);

  const classes = useMemo(() => {
    return ['ALL', ...Array.from(new Set(entries.map(e => e.className).filter(Boolean)))];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (classFilter === 'ALL') return entries;
    return entries.filter(e => e.className === classFilter);
  }, [entries, classFilter]);

  const selectedEntry = useMemo(() => {
    return entries.find(e => e.startingNumber === selectedEntryId);
  }, [entries, selectedEntryId]);

  const stats = useMemo(() => {
    const validFastest = [...entries]
      .filter(e => e.fastestLap && e.fastestLap !== '---' && !e.fastestLap.includes('PIT'))
      .sort((a, b) => parseLapTimeToMs(a.fastestLap) - parseLapTimeToMs(b.fastestLap));
    
    return {
      top3: validFastest.slice(0, 3)
    };
  }, [entries]);

  const flag = getFlagDetails(trackState?.trackState || 'offline');

  return (
    <div className="min-h-screen flex flex-col bg-black text-gray-100 overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-gray-800 bg-gray-950/50 backdrop-blur-md flex items-center px-6 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            {sessionName ? (
              <>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] bg-purple-600 text-white font-black px-1.5 rounded-sm tracking-wider">LIVE</span>
                  <h1 className="font-black text-xl tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                    {sessionName}
                  </h1>
                </div>
                <p className="text-[10px] text-gray-500 font-mono flex items-center gap-2 uppercase tracking-widest">
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  {trackName || 'NÜRBURGRING'}
                </p>
              </>
            ) : (
              <>
                <h1 className="font-bold text-lg tracking-tight uppercase">NÜRBURGRING LIVE</h1>
                <p className="text-[10px] text-gray-500 font-mono flex items-center gap-2 uppercase">
                  <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  {trackName || 'WAITING FOR DATA CONNECTION...'}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mx-auto flex items-center gap-8">
          <div className="flex items-center gap-4">
            <div className={`px-4 py-1.5 rounded-md font-bold text-xs flex items-center gap-2 transition-colors ${flag.color} ${flag.text}`}>
              <Flag className="w-3.5 h-3.5" />
              {flag.label}
            </div>
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 text-gray-400 text-[10px]">
                <Timer className="w-3 h-3" />
                REMAINING
              </div>
              <span className="font-mono text-xl font-bold tracking-widest text-white leading-none">
                {formatTime(timeRemaining)}
              </span>
            </div>
            <div className="h-8 w-[1px] bg-gray-800 mx-2" />
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 text-gray-400 text-[10px]">
                <Activity className="w-3 h-3" />
                ON TRACK
              </div>
              <span className="font-mono text-xl font-bold tracking-widest text-purple-400 leading-none">
                {carsOnTrack}
              </span>
            </div>
            <div className="h-8 w-[1px] bg-gray-800 mx-2" />
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 text-gray-400 text-[10px]">
                <CircleDot className="w-3 h-3 text-orange-500" />
                IN PITS
              </div>
              <span className="font-mono text-xl font-bold tracking-widest text-orange-500 leading-none">
                {carsInPits}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsLiveView(!isLiveView)}
            className={`p-2 rounded-lg flex items-center gap-2 text-xs font-bold transition-all ${isLiveView ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]' : 'bg-gray-900 text-gray-400 hover:text-white'}`}
          >
            <Tv className="w-4 h-4" />
            <span className="hidden md:inline">LIVE CENTER</span>
          </button>
          
          <div className="hidden lg:flex bg-gray-900 rounded-lg p-1">
             <button 
              className={`px-3 py-1 text-[10px] font-bold rounded transition-colors ${classFilter === 'ALL' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}
              onClick={() => setClassFilter('ALL')}
            >
              OVERALL
            </button>
            {classes.slice(1, 4).map(c => (
              <button 
                key={c}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-colors ${classFilter === c ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}
                onClick={() => setClassFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Live Video Panel */}
        <AnimatePresence>
          {isLiveView && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '40%', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-r border-gray-800 bg-gray-950 flex flex-col overflow-hidden"
            >
              <div className="aspect-video w-full bg-black relative">
                <iframe 
                  src={activeStream === 'main' ? "https://www.youtube.com/embed/ykB5jleVsAM?autoplay=1&mute=1" : "https://www.youtube.com/embed/Keqjx5zqeDE?autoplay=1&mute=1"} 
                  title="YouTube video player" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                  allowFullScreen
                  className="w-full h-full"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button 
                    onClick={() => setActiveStream('main')}
                    className={`px-2 py-0.5 text-[8px] font-black rounded backdrop-blur-md transition-all ${activeStream === 'main' ? 'bg-purple-600 text-white' : 'bg-black/60 text-gray-400 hover:text-white'}`}
                  >
                    WORLD FEED
                  </button>
                  <button 
                    onClick={() => setActiveStream('car3')}
                    className={`px-2 py-0.5 text-[8px] font-black rounded backdrop-blur-md transition-all ${activeStream === 'car3' ? 'bg-purple-600 text-white' : 'bg-black/60 text-gray-400 hover:text-white'}`}
                  >
                    #3 ONBOARD
                  </button>
                </div>
              </div>
              <div className="flex-1 p-4 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between mb-4 bg-gray-900/50 p-1 rounded-lg shrink-0 gap-1">
                  <button 
                    onClick={() => setLiveInfoTab('ticker')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[9px] font-bold rounded transition-all ${liveInfoTab === 'ticker' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <ScrollText className="w-3 h-3" />
                    LIVE TICKER
                  </button>
                  <button 
                    onClick={() => setLiveInfoTab('racecontrol')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[9px] font-bold rounded transition-all ${liveInfoTab === 'racecontrol' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <Radio className="w-3 h-3" />
                    RACE CONTROL
                  </button>
                </div>

                {liveInfoTab === 'ticker' && (
                  <div className="flex items-center justify-end mb-2">
                    <button 
                      onClick={() => setShowOriginalTicker(!showOriginalTicker)}
                      className="text-[9px] flex items-center gap-1.5 px-2 py-1 bg-gray-900/80 rounded border border-gray-800 hover:bg-gray-800 text-gray-400 transition-colors"
                    >
                      <Languages className="w-3 h-3 text-purple-500" />
                      {showOriginalTicker ? 'SHOW ENGLISH' : 'SHOW ORIGINAL (DE)'}
                    </button>
                  </div>
                )}

                <div className="flex-1 overflow-hidden relative">
                  {liveInfoTab === 'ticker' ? (
                    <div className="absolute inset-0 rounded-lg overflow-hidden border border-gray-800 bg-black">
                      <iframe 
                        src="https://www.24h-rennen.de/liveticker.php" 
                        className="w-full h-full grayscale invert opacity-80 contrast-125"
                        style={{ filter: 'invert(1) hue-rotate(180deg) brightness(0.8) contrast(1.2)' }}
                        title="Official Live Ticker"
                      />
                    </div>
                  ) : (
                    <div className="h-full overflow-y-auto space-y-3 scrollbar-hide pr-1">
                      {messages.map((m) => {
                        const styles = getMessageTypeStyles(m.type);
                        return (
                          <div key={m.id} className={`p-3 rounded-lg border ${styles.bg} ${styles.border} transition-all`}>
                            <div className="flex justify-between items-center mb-1">
                              <span className={`text-[8px] font-black uppercase px-1 rounded ${styles.text} border border-current`}>
                                {styles.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-white font-bold leading-relaxed">
                              {m.translatedMessage || m.message}
                            </p>
                            {m.translatedMessage && (
                              <p className="mt-1.5 text-[9px] text-gray-400 italic opacity-50 border-t border-gray-800/50 pt-1.5">
                                DE: {m.message.substring(0, 80)}...
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leaderboard Section */}
        <section className="flex-1 flex flex-col border-r border-gray-800 bg-black/40">
          <div className="overflow-y-auto scrollbar-hide flex-1">
            <table className="timing-table">
              <thead className="sticky top-0 bg-gray-950 z-10 shadow-xl">
                <tr>
                  <th className="w-12 text-center">POS</th>
                  <th className="w-16">CAR</th>
                  <th>TEAM / DRIVER</th>
                  <th className="hidden xl:table-cell">VEHICLE</th>
                  <th className="w-16">CLASS</th>
                  <th className="w-12 text-center">LAPS</th>
                  <th className="w-24">GAP</th>
                  <th className="w-28">LAST LAP</th>
                  <th className="w-28">BEST LAP</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filteredEntries.map((entry) => (
                    <motion.tr 
                      layout
                      key={entry.startingNumber}
                      className={`timing-row-hover ${selectedEntryId === entry.startingNumber ? 'bg-purple-900/20' : ''}`}
                      onClick={() => setSelectedEntryId(entry.startingNumber)}
                    >
                      <td className="text-center font-bold">
                        <div className="flex flex-col items-center">
                          <span className={parseInt(entry.position) <= 3 ? 'text-purple-400' : 'text-white'}>
                            {entry.position || '-'}
                          </span>
                          {entry.positionChange !== 0 && (
                            <span className={`text-[8px] flex items-center ${entry.positionChange > 0 ? 'text-red-500' : 'text-green-500'}`}>
                              {entry.positionChange > 0 ? <ArrowDown className="w-2 h-2" /> : <ArrowUp className="w-2 h-2" />}
                              {Math.abs(entry.positionChange)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="text-gray-400">#{entry.startingNumber}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          {getCarLogo(entry.vehicle) && (
                            <img 
                              src={getCarLogo(entry.vehicle)!} 
                              alt="" 
                              className="w-4 h-4 object-contain opacity-80" 
                              referrerPolicy="no-referrer"
                              onError={(e) => (e.currentTarget.style.display = 'none')}
                            />
                          )}
                          <div className="flex flex-col max-w-[150px] lg:max-w-none">
                            <span className="text-white font-medium text-[12px] tracking-tight truncate">
                              {entry.teamName || 'NO TEAM'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {entry.currentDriver && (
                                <span className="bg-purple-500/10 text-purple-400 px-1 rounded-[2px] text-[8px] font-bold">
                                  DRIVING
                                </span>
                              )}
                              <span className="text-gray-500 text-[9px] uppercase truncate">
                                {entry.currentDriver || entry.driverName}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden xl:table-cell text-gray-500 text-[10px] truncate max-w-[150px]">
                        {entry.vehicle}
                      </td>
                      <td className="text-center">
                        <span className="px-1.5 py-0.5 rounded bg-gray-800 text-[9px] font-bold text-gray-400">
                          {entry.className}
                        </span>
                      </td>
                      <td className="text-center text-white">{entry.laps}</td>
                      <td className="text-gray-400 font-mono text-[11px]">{entry.gap || '---'}</td>
                      <td className={`font-mono text-[11px] ${entry.lastLapTime?.includes('PIT') ? 'text-orange-500 font-bold' : getStatusColor(entry.lastLapTimeStatus)}`}>
                        {entry.lastLapTime?.includes('PIT') ? (
                          <span className="flex items-center gap-1">
                            <CircleDot className="w-2.5 h-2.5 animate-pulse" />
                            PIT
                          </span>
                        ) : (
                          entry.lastLapTime || '---'
                        )}
                      </td>
                      <td className={`font-mono text-[11px] ${getStatusColor(entry.fastestLapStatus)}`}>
                        {entry.fastestLap || '---'}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>

        {/* Info Sidebar */}
        <aside className="w-full md:w-80 flex flex-col bg-gray-950/30 border-l border-gray-800 shrink-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {/* Sector Telemetry */}
            <div className="p-4 border-b border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Maximize2 className="w-3 h-3" />
                  Sector Telemetry
                </h2>
                {selectedEntry && (
                  <span className="text-[10px] px-1 bg-purple-600 rounded font-bold">CAR #{selectedEntry.startingNumber}</span>
                )}
              </div>

              {selectedEntry ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-900/50 p-2 rounded">
                      <p className="text-[8px] text-gray-500 uppercase">Class Rank</p>
                      <p className="text-lg font-bold font-mono">P{selectedEntry.classRank}</p>
                    </div>
                    <div className="bg-gray-900/50 p-2 rounded">
                      <p className="text-[8px] text-gray-500 uppercase">Pits</p>
                      <p className="text-lg font-bold font-mono">{selectedEntry.pitStopCount}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {selectedEntry.sectors.map((s, i) => (
                      <div key={i} className="flex items-center justify-between py-1 border-b border-gray-900 text-[11px]">
                        <span className="text-gray-500 font-mono">S{i+1}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-gray-400">{s.speed} <span className="text-[8px]">km/h</span></span>
                          <span className={`font-mono ${getStatusColor(s.status)}`}>{s.time || '---'}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Specific Onboard for Car #3 */}
                  {selectedEntry.startingNumber === '3' && (
                    <div className="mt-4 pt-4 border-t border-gray-800">
                      <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Video className="w-2.5 h-2.5 text-purple-500" />
                        Live Onboard #3
                      </p>
                      <div className="aspect-video bg-black rounded overflow-hidden border border-gray-800">
                        <iframe 
                          src="https://www.youtube.com/embed/Keqjx5zqeDE?autoplay=1&mute=1" 
                          title="Car #3 Onboard"
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-40 flex flex-col items-center justify-center text-center p-6 text-gray-600 border border-dashed border-gray-800/50 rounded-lg">
                  <CircleDot className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-[10px] uppercase tracking-tighter">Select a car to view data</p>
                </div>
              )}
            </div>

            {/* Weather & Overall Stats */}
            <div className="p-4 space-y-6">
              {/* Weather Info */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                    <Cloud className="w-3 h-3" />
                    Track Conditions
                  </h3>
                  {weather && <span className="text-[8px] text-purple-400 font-bold uppercase tracking-tighter">Live Updates</span>}
                </div>
                {weather ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-900/40 p-2 rounded border border-gray-800/50 flex flex-col">
                      <span className="text-[7px] text-gray-500 uppercase flex items-center gap-1">
                        <Thermometer className="w-2 h-2 text-red-500" /> Air Temp
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-1">{weather.temp}°C</span>
                    </div>
                    <div className="bg-gray-900/40 p-2 rounded border border-gray-800/50 flex flex-col">
                      <span className="text-[7px] text-gray-500 uppercase flex items-center gap-1">
                        <Layout className="w-2 h-2 text-blue-500" /> Ground
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-1 truncate">{weather.condition}</span>
                    </div>
                    <div className="bg-gray-900/40 p-2 rounded border border-gray-800/50 flex flex-col">
                      <span className="text-[7px] text-gray-500 uppercase flex items-center gap-1">
                        <Wind className="w-2 h-2 text-green-500" /> Wind
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-1">{weather.windSpeed} km/h</span>
                    </div>
                    <div className="bg-gray-900/40 p-2 rounded border border-gray-800/50 flex flex-col">
                      <span className="text-[7px] text-gray-500 uppercase flex items-center gap-1">
                        <Droplets className="w-2 h-2 text-purple-500" /> Humidity
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-1">{weather.humidity}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-16 flex items-center justify-center bg-gray-900/20 rounded-lg border border-dashed border-gray-800">
                    <span className="text-[8px] text-gray-600 uppercase animate-pulse">Requesting weather data...</span>
                  </div>
                )}
              </div>

              {/* Fastest Laps */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Trophy className="w-3 h-3 text-yellow-500" />
                  Top Fast Laps
                </h3>
                <div className="space-y-2">
                  {stats.top3.length > 0 ? (
                    stats.top3.map((entry, i) => (
                      <div key={entry.startingNumber} className="flex items-center gap-3 bg-gray-900/30 p-2 rounded border border-gray-800/30 group hover:border-purple-500/30 transition-all">
                        <div className={`w-5 h-5 rounded-sm flex items-center justify-center font-black text-[10px] ${i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : 'bg-orange-600 text-white'}`}>
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-white">#{entry.startingNumber}</span>
                            {getCarLogo(entry.vehicle) && (
                              <img 
                                src={getCarLogo(entry.vehicle)!} 
                                alt="" 
                                className="w-3 h-3 object-contain opacity-50" 
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <p className="text-[9px] text-gray-500 font-mono italic truncate">{entry.driverName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-mono font-bold text-purple-400">{entry.fastestLap}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-gray-600 italic text-center py-4 border border-dashed border-gray-900 rounded">Sector 1 pending...</p>
                  )}
                </div>
              </div>
            </div>

            {/* Race Control at Bottom of scroll (only if not live view to avoid overlap) */}
            {!isLiveView && messages.length > 0 && (
              <div className="p-4 border-t border-gray-800 space-y-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <MessageSquare className="w-3 h-3" />
                  Race Control
                </h3>
                <div className="space-y-3">
                  {messages.slice(0, 10).map((m) => {
                    const styles = getMessageTypeStyles(m.type);
                    return (
                      <div key={m.id} className={`p-3 rounded-lg border ${styles.bg} ${styles.border} transition-all`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className={`text-[8px] font-black uppercase px-1 rounded ${styles.text} border border-current`}>
                            {styles.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-100 font-medium">
                          {m.translatedMessage || m.message}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="h-8 bg-gray-950 border-t border-gray-800 flex items-center px-6 justify-between text-[10px] text-gray-500 z-20">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <div className={`w-1 h-1 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
            WIGE SOLUTIONS ENGINE
          </span>
          <span className="text-gray-700">|</span>
          <span className="hidden sm:inline uppercase">{trackName || 'TRACK STANDBY'}</span>
          <span className="text-gray-700">|</span>
          <span className="text-gray-400 font-bold uppercase tracking-tight">NÜRBURGRING DASHBOARD</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline">EVENT: {eventId}</span>
          <span className="font-mono">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </footer>
    </div>
  );
}
