import type {
  CreateNewGameRequest,
  FullGameState,
  Phase,
  PlayerActionRequest,
  PlayerId,
  PlayerViewResponse,
  ShowdownResponse,
  TurnResponse,
} from './types';

export class ApiError extends Error {
  status: number;
  detail: string;
  isNetworkError: boolean;

  constructor(status: number, detail: string, isNetworkError = false) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.isNetworkError = isNetworkError;
  }
}

function normalizeBase(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

async function request<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${normalizeBase(baseUrl)}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch (err) {
    const msg =
      err instanceof Error
        ? `Cannot reach PowerUp Poker backend (${err.message})`
        : 'Cannot reach PowerUp Poker backend';
    throw new ApiError(0, msg, true);
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status} ${response.statusText}`;
    try {
      const body = await response.json();
      if (typeof body?.detail === 'string') {
        detail = body.detail;
      } else if (Array.isArray(body?.detail)) {
        detail = body.detail
          .map((d: { msg?: string; loc?: unknown[] }) => d.msg ?? JSON.stringify(d))
          .join('; ');
      }
    } catch {
      // keep default detail
    }
    throw new ApiError(response.status, detail, false);
  }

  return (await response.json()) as T;
}

export function createApiClient(getBaseUrl: () => string) {
  return {
    async ping(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
      const start = performance.now();
      try {
        const url = `${normalizeBase(getBaseUrl())}/openapi.json`;
        const res = await fetch(url, { method: 'GET' });
        const latencyMs = Math.round(performance.now() - start);
        if (!res.ok) {
          return { ok: false, latencyMs, error: `HTTP ${res.status}` };
        }
        return { ok: true, latencyMs };
      } catch (err) {
        return {
          ok: false,
          latencyMs: Math.round(performance.now() - start),
          error: err instanceof Error ? err.message : 'Network error',
        };
      }
    },

    newGame(body: CreateNewGameRequest): Promise<string> {
      return request<string>(getBaseUrl(), '/games/new-game', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    nextHand(gameId: string): Promise<PlayerViewResponse> {
      const qs = new URLSearchParams({ game_id: gameId });
      return request<PlayerViewResponse>(getBaseUrl(), `/games/next-hand?${qs}`, {
        method: 'POST',
      });
    },

    playerAction(
      gameId: string,
      playerId: PlayerId,
      body: PlayerActionRequest,
    ): Promise<TurnResponse> {
      const qs = new URLSearchParams({
        game_id: gameId,
        player_id: String(playerId),
      });
      return request<TurnResponse>(getBaseUrl(), `/games/player-action?${qs}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },

    resolveShowdown(gameId: string): Promise<ShowdownResponse> {
      const qs = new URLSearchParams({ game_id: gameId });
      return request<ShowdownResponse>(getBaseUrl(), `/games/resolve-showdown?${qs}`, {
        method: 'POST',
      });
    },

    getPlayerView(gameId: string, playerId: PlayerId): Promise<PlayerViewResponse> {
      const qs = new URLSearchParams({
        game_id: gameId,
        player_id: String(playerId),
      });
      return request<PlayerViewResponse>(getBaseUrl(), `/games/player-view?${qs}`, {
        method: 'GET',
      });
    },

    getCurrentPhase(gameId: string): Promise<Phase> {
      const qs = new URLSearchParams({ game_id: gameId });
      return request<Phase>(getBaseUrl(), `/games/current-phase?${qs}`, {
        method: 'GET',
      });
    },

    getActivePlayer(gameId: string): Promise<PlayerId> {
      const qs = new URLSearchParams({ game_id: gameId });
      return request<PlayerId>(getBaseUrl(), `/games/active-player?${qs}`, {
        method: 'GET',
      });
    },

    getFullState(gameId: string): Promise<FullGameState> {
      const qs = new URLSearchParams({ game_id: gameId });
      return request<FullGameState>(getBaseUrl(), `/games/full-state?${qs}`, {
        method: 'GET',
      });
    },
  };
}
