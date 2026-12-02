import type { PlayerId } from '../api/types';

export interface RecentGameEntry {
  gameId: string;
  playerNames: [string, string];
  chips: [number, number];
  round: number;
  finished: boolean;
  winnerId: PlayerId | null;
  updatedAt: number;
}

export type FeedEventKind = 'hand' | 'action' | 'phase' | 'powerup' | 'fold' | 'showdown' | 'victory';

export interface ActionFeedItem {
  id: string;
  round: number;
  kind: FeedEventKind;
  text: string;
  subtext?: string;
  timestamp: number;
}

export interface MatchStats {
  handsPlayed: number;
  showdownsWon: [number, number];
  foldWins: [number, number];
  powerUpsUsed: [number, number];
  bestHand: {
    label: string;
    score: number;
    playerName: string;
  } | null;
}

const RECENT_KEY = 'pup.recentGames.v1';
const FEED_PREFIX = 'pup.feed.v1.';
const STATS_PREFIX = 'pup.stats.v1.';
const MAX_RECENT = 8;

export function emptyMatchStats(): MatchStats {
  return {
    handsPlayed: 0,
    showdownsWon: [0, 0],
    foldWins: [0, 0],
    powerUpsUsed: [0, 0],
    bestHand: null,
  };
}

function loadRecent(): RecentGameEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecent(list: RecentGameEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
  } catch {
    // ignore
  }
}

function loadFeed(gameId: string): ActionFeedItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FEED_PREFIX + gameId);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFeed(gameId: string, items: ActionFeedItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FEED_PREFIX + gameId, JSON.stringify(items.slice(-200)));
  } catch {
    // ignore
  }
}

function loadStats(gameId: string): MatchStats {
  if (typeof window === 'undefined') return emptyMatchStats();
  try {
    const raw = window.localStorage.getItem(STATS_PREFIX + gameId);
    if (!raw) return emptyMatchStats();
    const parsed = JSON.parse(raw) as Partial<MatchStats>;
    return {
      handsPlayed: parsed.handsPlayed ?? 0,
      showdownsWon: parsed.showdownsWon ?? [0, 0],
      foldWins: parsed.foldWins ?? [0, 0],
      powerUpsUsed: parsed.powerUpsUsed ?? [0, 0],
      bestHand: parsed.bestHand ?? null,
    };
  } catch {
    return emptyMatchStats();
  }
}

function saveStats(gameId: string, stats: MatchStats) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STATS_PREFIX + gameId, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

function createHistoryStore() {
  let recentGames = $state<RecentGameEntry[]>(loadRecent());
  let activeGameId = $state<string | null>(null);
  let feed = $state<ActionFeedItem[]>([]);
  let unreadCount = $state<number>(0);
  let stats = $state<MatchStats>(emptyMatchStats());

  function selectGame(gameId: string) {
    activeGameId = gameId;
    feed = loadFeed(gameId);
    stats = loadStats(gameId);
    unreadCount = 0;
  }

  function clearActiveGame() {
    activeGameId = null;
    feed = [];
    stats = emptyMatchStats();
    unreadCount = 0;
  }

  function upsertRecent(entry: RecentGameEntry) {
    const filtered = recentGames.filter((g) => g.gameId !== entry.gameId);
    recentGames = [entry, ...filtered].slice(0, MAX_RECENT);
    saveRecent(recentGames);
  }

  function removeRecent(gameId: string) {
    recentGames = recentGames.filter((g) => g.gameId !== gameId);
    saveRecent(recentGames);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(FEED_PREFIX + gameId);
        window.localStorage.removeItem(STATS_PREFIX + gameId);
      } catch {
        // ignore
      }
    }
  }

  function appendEvent(
    round: number,
    kind: FeedEventKind,
    text: string,
    subtext?: string,
    markUnread = true,
  ) {
    if (!activeGameId) return;
    const item: ActionFeedItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      round,
      kind,
      text,
      subtext,
      timestamp: Date.now(),
    };
    feed = [...feed, item];
    if (markUnread) {
      unreadCount += 1;
    }
    saveFeed(activeGameId, feed);
  }

  function markFeedRead() {
    unreadCount = 0;
  }

  function updateStats(mutator: (draft: MatchStats) => MatchStats) {
    if (!activeGameId) return;
    stats = mutator(stats);
    saveStats(activeGameId, stats);
  }

  return {
    get recentGames() {
      return recentGames;
    },
    get feed() {
      return feed;
    },
    get unreadCount() {
      return unreadCount;
    },
    get stats() {
      return stats;
    },
    selectGame,
    clearActiveGame,
    upsertRecent,
    removeRecent,
    appendEvent,
    markFeedRead,
    updateStats,
  };
}

export const historyStore = createHistoryStore();
