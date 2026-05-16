import { TimingEntry, SectorData, RaceMessage, PID } from '../types';

export function parseSectors(e: any): SectorData[] {
  const sectors: SectorData[] = [];
  for (let i = 1; i <= 9; i++) {
    const time = e[`S${i}TIME`];
    if (time !== undefined) {
      sectors.push({
        time: e[`S${i}TIME`],
        status: e[`ST${i}T`],
        speed: e[`S${i}SPEED`],
        speedStatus: e[`ST${i}V`]
      });
    }
  }
  return sectors;
}

export function parseEntry(e: any): TimingEntry {
  return {
    key: e.STNR,
    startingNumber: e.STNR,
    position: e.POSITION,
    positionChange: parseInt(e.CHG) || 0,
    rank: e.RANK,
    dynamicRank: e.DYNARANK,
    classRank: e.CLASSRANK,
    dynamicClassRank: e.DYNACLASSRANK,
    driverName: e.NAME,
    teamName: e.TEAM,
    vehicle: e.CAR,
    className: e.CLASSNAME,
    pro: e.PRO,
    laps: e.LAPS,
    gap: e.GAP,
    lastLapTime: e.LASTLAPTIME,
    lastLapTimeStatus: e.LLTS,
    fastestLap: e.FASTESTLAP,
    fastestLapStatus: e.FLTS,
    pitStopCount: e.PITSTOPCOUNT,
    totalPitStopTime: e.TPST,
    eta: e.ETA,
    isQualified: e.ISQUA === '1' || e.ISQUA === 1,
    leadingLapsTotal: e.LLT,
    leadingLapsClass: e.LLC,
    lastIntermediateNumber: e.LASTINTERMEDIATENUMBER,
    lastImTime: e.LASTIMTIME,
    currentDriver: e.C_DRIVER || e.D_NAME || undefined,
    sectors: parseSectors(e)
  };
}

export function getFlagDetails(state: string) {
  switch (state) {
    case '0': return { label: 'GREEN', color: 'bg-green-500', text: 'text-green-50' };
    case '1': return { label: 'YELLOW', color: 'bg-yellow-400', text: 'text-yellow-950' };
    case '2': return { label: 'RED', color: 'bg-red-600', text: 'text-red-50' };
    case 'Code 60': return { label: 'CODE 60', color: 'bg-orange-500', text: 'text-orange-50' };
    default: return { label: 'UNKNOWN', color: 'bg-gray-800', text: 'text-gray-400' };
  }
}

export function formatTime(ms: number) {
  if (isNaN(ms) || ms <= 0) return '00:00:00';
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function parseLapTimeToMs(timeStr: string): number {
  if (!timeStr || timeStr === '---' || timeStr.includes('PIT')) return Infinity;
  const cleaned = timeStr.replace(/[^\d:.]/g, '');
  if (!cleaned) return Infinity;
  
  const parts = cleaned.split(':');
  let mins = 0;
  let secs = 0;
  if (parts.length === 2) {
    mins = parseFloat(parts[0]);
    secs = parseFloat(parts[1]);
  } else if (parts.length === 1) {
    secs = parseFloat(parts[0]);
  }
  return (mins * 60 + secs) * 1000;
}

export function getCarLogo(carName: string): string | null {
  if (!carName) return null;
  const car = carName.toLowerCase();
  
  if (car.includes('porsche')) return 'https://www.carlogos.org/car-logos/porsche-logo.png';
  if (car.includes('audi')) return 'https://www.carlogos.org/car-logos/audi-logo.png';
  if (car.includes('bmw')) return 'https://www.carlogos.org/car-logos/bmw-logo.png';
  if (car.includes('mercedes') || car.includes('amg')) return 'https://www.carlogos.org/car-logos/mercedes-benz-logo.png';
  if (car.includes('lamborghini')) return 'https://www.carlogos.org/car-logos/lamborghini-logo.png';
  if (car.includes('ferrari')) return 'https://www.carlogos.org/car-logos/ferrari-logo.png';
  if (car.includes('aston')) return 'https://www.carlogos.org/car-logos/aston-martin-logo.png';
  if (car.includes('toyota')) return 'https://www.carlogos.org/car-logos/toyota-logo.png';
  if (car.includes('hyundai')) return 'https://www.carlogos.org/car-logos/hyundai-logo.png';
  if (car.includes('vw') || car.includes('volkswagen')) return 'https://www.carlogos.org/car-logos/volkswagen-logo.png';
  if (car.includes('ktm')) return 'https://www.ktm.com/etc.clientlibs/ktm/clientlibs/clientlib-site/resources/images/ktm-logo.svg';
  if (car.includes('dacia')) return 'https://www.carlogos.org/car-logos/dacia-logo.png';
  if (car.includes('subaru')) return 'https://www.carlogos.org/car-logos/subaru-logo.png';
  
  return null;
}

export function getStatusColor(status: string) {
  switch (String(status)) {
    case '1': return 'text-green-400'; // Personal best
    case '2': return 'text-purple-400'; // Overall best
    default: return 'text-gray-300';
  }
}

export function categorizeMessage(msg: string): 'penalty' | 'safety' | 'info' | 'technical' | 'track' {
  const m = msg.toLowerCase();
  if (m.includes('penalty') || m.includes('stop & go') || m.includes('drive through') || m.includes('investigation')) return 'penalty';
  if (m.includes('safety car') || m.includes('fcy') || m.includes('code 60') || m.includes('yellow')) return 'safety';
  if (m.includes('technical') || m.includes('retired') || m.includes('stopped') || m.includes('accident')) return 'technical';
  if (m.includes('green') || m.includes('resumed') || m.includes('track clear') || m.includes('start')) return 'track';
  return 'info';
}

export function getMessageTypeStyles(type: string) {
  switch (type) {
    case 'penalty': return { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-400', label: 'PENALTY' };
    case 'safety': return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-400', label: 'CAUTION' };
    case 'technical': return { bg: 'bg-blue-500/20', border: 'border-blue-500/50', text: 'text-blue-400', label: 'TECH' };
    case 'track': return { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-400', label: 'TRACK' };
    default: return { bg: 'bg-gray-800/40', border: 'border-gray-700/50', text: 'text-gray-400', label: 'INFO' };
  }
}
