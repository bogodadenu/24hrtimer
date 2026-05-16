export interface TimingEntry {
  key: string;
  startingNumber: string;
  position: string;
  positionChange: number;
  rank: string;
  dynamicRank: string;
  classRank: string;
  dynamicClassRank: string;
  driverName: string;
  teamName: string;
  vehicle: string;
  className: string;
  pro: string;
  laps: string;
  gap: string;
  lastLapTime: string;
  lastLapTimeStatus: string;
  fastestLap: string;
  fastestLapStatus: string;
  pitStopCount: string;
  totalPitStopTime: string;
  eta: string;
  isQualified: boolean;
  leadingLapsTotal: string;
  leadingLapsClass: string;
  lastIntermediateNumber: string;
  lastImTime: string;
  currentDriver?: string;
  sectors: SectorData[];
}

export interface SectorData {
  time: string;
  status: string;
  speed: string;
  speedStatus: string;
}

export interface TrackState {
  trackState: string;
  timeState: string;
  endTime: string;
  tod: string;
}

export interface RaceMessage {
  id: string;
  time: number;
  message: string;
  translatedMessage?: string;
  group: string;
  type: 'penalty' | 'safety' | 'info' | 'technical' | 'track';
}

export enum PID {
  RESULTS = '0',
  TRACK_STATE = '4',
  MESSAGES = '3',
  STATISTICS = '9002',
  TOP_QUALIFYING = '501',
  TIME_SYNC = 'LTS_TIMESYNC',
  NOT_FOUND = 'LTS_NOT_FOUND'
}
