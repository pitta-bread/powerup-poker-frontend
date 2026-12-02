import { ApiError, createApiClient } from '../api/client';
import type {
  ActionName,
  FullGameState,
  PlayerId,
  PlayerViewResponse,
  PlayingCard,
  PlayMode,
  PowerUp,
} from '../api/types';
import { playSfx, type SfxName } from '../audio/sfx';
import {
  formatCardShort,
  formatHandRank,
  otherPlayer,
  POWERUP_NAMES,
  powerUpNeedsTarget,
} from '../rules/poker';
import { historyStore } from './historyStore.svelte';
import { settingsStore } from './settingsStore.svelte';

export type UiStage =
  | 'idle'
  | 'hotseat_curtain'
  | 'player_turn'
  | 'powerup_glimpse'
  | 'fold_summary'
  | 'showdown_reveal'
  | 'showdown_summary'
  | 'match_over';

export interface PowerUpGlimpseData {
  actorId: PlayerId;
  actorName: string;
  nextPlayerName: string;
  powerUp: PowerUp;
  beforeCards: [PlayingCard, PlayingCard];
  afterCards: [PlayingCard, PlayingCard];
  pocketPairNoMatch: boolean;
  actionSummary: string;
}

export interface FoldSummaryData {
  folderId: PlayerId;
  winnerId: PlayerId;
  folderName: string;
  winnerName: string;
  potWon: number;
  resultText: string;
}

export interface ToastItem {
  id: string;
  kind: 'error' | 'info' | 'success';
  message: string;
}

export const api = createApiClient(() => settingsStore.apiBaseUrl);

function createGameStore() {
  let screen = $state<'lobby' | 'table'>('lobby');
  let gameId = $state<string | null>(null);
  let views = $state<[PlayerViewResponse, PlayerViewResponse] | null>(null);
  let uiStage = $state<UiStage>('idle');
  let busy = $state<boolean>(false);

  // Hotseat handoff / glimpse / fold states
  let curtainRecap = $state<string>('');
  let armedPowerUp = $state<boolean>(false);
  let cardChosenIdx = $state<0 | 1 | null>(null);
  let powerUpGlimpse = $state<PowerUpGlimpseData | null>(null);
  let foldSummary = $state<FoldSummaryData | null>(null);

  // Choreographed showdown beat states
  let showdownRevealedCount = $state<number>(3); // 3 = flop, 4 = turn, 5 = river
  let showdownPowerUpsRevealed = $state<boolean>(false);
  let showdownResolving = $state<boolean>(false);
  let showdownTimers: number[] = [];

  // Debug inspector cache
  let fullState = $state<FullGameState | null>(null);
  let fullStateLoading = $state<boolean>(false);

  // Connection & Toasts
  let backendReachable = $state<boolean | null>(null);
  let backendLatencyMs = $state<number | null>(null);
  let toasts = $state<ToastItem[]>([]);

  function sfx(name: SfxName) {
    playSfx(name, settingsStore.sfxVolume, settingsStore.sfxMuted);
  }

  function pushToast(kind: ToastItem['kind'], message: string) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    toasts = [...toasts.slice(-3), { id, kind, message }];
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        toasts = toasts.filter((t) => t.id !== id);
      }, 4500);
    }
  }

  function dismissToast(id: string) {
    toasts = toasts.filter((t) => t.id !== id);
  }

  function clearShowdownTimers() {
    for (const id of showdownTimers) {
      window.clearTimeout(id);
    }
    showdownTimers = [];
  }

  function clearPowerUpArm() {
    armedPowerUp = false;
    cardChosenIdx = null;
  }

  function syncRecentEntry(v0: PlayerViewResponse) {
    if (!gameId) return;
    historyStore.upsertRecent({
      gameId,
      playerNames: [v0.players[0].name, v0.players[1].name],
      chips: [v0.players[0].chips, v0.players[1].chips],
      round: v0.round,
      finished: v0.game_winner !== null,
      winnerId: v0.game_winner,
      updatedAt: Date.now(),
    });
  }

  function handleError(err: unknown, fallback: string) {
    if (err instanceof ApiError) {
      if (err.isNetworkError) {
        backendReachable = false;
      }
      pushToast('error', err.detail || fallback);
    } else if (err instanceof Error) {
      pushToast('error', err.message || fallback);
    } else {
      pushToast('error', fallback);
    }
  }

  async function checkBackendHealth(): Promise<boolean> {
    const res = await api.ping();
    backendReachable = res.ok;
    backendLatencyMs = res.latencyMs;
    return res.ok;
  }

  async function refreshFullState() {
    if (!gameId) return;
    fullStateLoading = true;
    try {
      fullState = await api.getFullState(gameId);
    } catch (err) {
      handleError(err, 'Failed to fetch full state');
    } finally {
      fullStateLoading = false;
    }
  }

  function setPlayMode(mode: PlayMode) {
    if (settingsStore.playMode === mode) return;
    settingsStore.update({ playMode: mode });
    if (screen !== 'table' || !views) return;

    if (mode === 'splitscreen') {
      if (uiStage === 'hotseat_curtain' || uiStage === 'powerup_glimpse') {
        powerUpGlimpse = null;
        uiStage = 'player_turn';
      }
    } else {
      if (uiStage === 'player_turn') {
        const activeId = views[0].active_player;
        const activeName = views[0].players[activeId].name;
        curtainRecap = `Switched to Hotseat — ${activeName}'s turn`;
        clearPowerUpArm();
        uiStage = 'hotseat_curtain';
      }
    }
  }

  async function startNewGame(player1Name: string, player2Name: string, mode: PlayMode) {
    const p1 = player1Name.trim().slice(0, 20) || 'Player 1';
    const p2 = player2Name.trim().slice(0, 20) || 'Player 2';
    settingsStore.update({ playMode: mode });

    busy = true;
    clearShowdownTimers();
    clearPowerUpArm();
    foldSummary = null;
    powerUpGlimpse = null;

    try {
      const id = await api.newGame({ player_1_name: p1, player_2_name: p2 });
      backendReachable = true;
      gameId = id;
      historyStore.selectGame(id);
      screen = 'table';
      await dealNextHandInternal(id, true);
    } catch (err) {
      handleError(err, 'Could not start new game');
    } finally {
      busy = false;
    }
  }

  async function resumeGame(id: string) {
    busy = true;
    clearShowdownTimers();
    clearPowerUpArm();
    foldSummary = null;
    powerUpGlimpse = null;

    try {
      const [v0, v1] = await Promise.all([
        api.getPlayerView(id, 0),
        api.getPlayerView(id, 1),
      ]);
      backendReachable = true;
      gameId = id;
      views = [v0, v1];
      historyStore.selectGame(id);
      syncRecentEntry(v0);
      screen = 'table';

      if (v0.game_winner !== null) {
        uiStage = 'match_over';
      } else if (v0.phase === 'NotStarted') {
        if (v0.last_showdown) {
          uiStage = 'showdown_summary';
        } else {
          await dealNextHandInternal(id, false);
        }
      } else if (v0.phase === 'Showdown') {
        startShowdownChoreography();
      } else {
        const activeName = v0.players[v0.active_player].name;
        curtainRecap = `Resumed Round ${v0.round} (${v0.phase}) — ${activeName} to act`;
        uiStage = settingsStore.playMode === 'hotseat' ? 'hotseat_curtain' : 'player_turn';
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        historyStore.removeRecent(id);
        pushToast('error', 'Saved game not found on server (local.db may have been reset). Removed from Recent Games.');
      } else {
        handleError(err, 'Could not resume game');
      }
    } finally {
      busy = false;
    }
  }

  async function dealNextHand() {
    if (!gameId || busy) return;
    busy = true;
    try {
      await dealNextHandInternal(gameId, false);
    } catch (err) {
      handleError(err, 'Failed to deal next hand');
    } finally {
      busy = false;
    }
  }

  async function dealNextHandInternal(id: string, isFirstHand: boolean) {
    clearShowdownTimers();
    clearPowerUpArm();
    foldSummary = null;
    powerUpGlimpse = null;

    const activeView = await api.nextHand(id);
    const activeId = activeView.active_player;
    const inactiveId = otherPlayer(activeId);
    const inactiveView = await api.getPlayerView(id, inactiveId);

    const pair: [PlayerViewResponse, PlayerViewResponse] =
      activeId === 0 ? [activeView, inactiveView] : [inactiveView, activeView];
    views = pair;

    const v0 = pair[0];
    syncRecentEntry(v0);

    const firstActorName = v0.players[activeId].name;
    historyStore.appendEvent(
      v0.round,
      'hand',
      `Round ${v0.round} — Antes posted (1 chip each). ${firstActorName} acts first.`,
      undefined,
      !isFirstHand,
    );
    historyStore.updateStats((s) => ({
      ...s,
      handsPlayed: Math.max(s.handsPlayed, v0.round),
    }));

    sfx('cardFlip');
    curtainRecap = `Round ${v0.round} dealt • 1-chip antes in pot • ${firstActorName} acts first`;
    uiStage = settingsStore.playMode === 'hotseat' ? 'hotseat_curtain' : 'player_turn';
  }

  function revealHotseatCurtain() {
    if (uiStage !== 'hotseat_curtain') return;
    sfx('cardFlip');
    uiStage = 'player_turn';
  }

  function dismissPowerUpGlimpse() {
    if (uiStage !== 'powerup_glimpse' || !powerUpGlimpse) return;
    const nextName = powerUpGlimpse.nextPlayerName;
    curtainRecap = `${powerUpGlimpse.actionSummary} • Pass to ${nextName}`;
    powerUpGlimpse = null;
    sfx('cardFlip');
    uiStage = 'hotseat_curtain';
  }

  function toggleArmPowerUp() {
    if (!views || uiStage !== 'player_turn' || busy) return;
    const activeId = views[0].active_player;
    const activeView = views[activeId];
    if (activeView.phase !== 'Flop' || !activeView.your_hand?.power_up) return;

    if (armedPowerUp) {
      clearPowerUpArm();
    } else {
      armedPowerUp = true;
      cardChosenIdx = null;
      sfx('powerUpChime');
    }
  }

  function selectPowerUpCard(idx: 0 | 1) {
    if (!views || uiStage !== 'player_turn' || !armedPowerUp) return;
    const activeId = views[0].active_player;
    const pu = views[activeId].your_hand?.power_up;
    if (!pu || !powerUpNeedsTarget(pu)) return;
    cardChosenIdx = idx;
    sfx('chipClick');
  }

  async function submitAction(action: ActionName, betSize?: 1 | 2) {
    if (!gameId || !views || uiStage !== 'player_turn' || busy) return;

    const actorId = views[0].active_player;
    const actorView = views[actorId];
    const oppId = otherPlayer(actorId);
    const actorName = actorView.players[actorId].name;
    const oppName = actorView.players[oppId].name;
    const prevPhase = actorView.phase;
    const prevRound = actorView.round;
    const prevPot = actorView.pot;
    const prevP0Bet = actorView.players[0].current_bet;
    const prevP1Bet = actorView.players[1].current_bet;
    const beforeHand = actorView.your_hand;

    // Folding automatically disarms Power-Up
    const willUsePowerUp =
      action !== 'fold' &&
      armedPowerUp &&
      prevPhase === 'Flop' &&
      beforeHand?.power_up != null;

    if (willUsePowerUp && beforeHand?.power_up) {
      if (powerUpNeedsTarget(beforeHand.power_up) && cardChosenIdx === null) {
        pushToast('info', 'Select hole card 1 or 2 to target your Power-Up.');
        return;
      }
    }

    const reqBody = {
      action,
      bet_size: action === 'bet' ? (betSize ?? 1) : null,
      use_power_up: willUsePowerUp,
      card_chosen_idx:
        willUsePowerUp && beforeHand?.power_up && powerUpNeedsTarget(beforeHand.power_up)
          ? cardChosenIdx
          : null,
    };

    busy = true;
    try {
      const res = await api.playerAction(gameId, actorId, reqBody);
      const nextPair: [PlayerViewResponse, PlayerViewResponse] =
        actorId === 0
          ? [res.requested_player_view, res.other_player_view]
          : [res.other_player_view, res.requested_player_view];

      views = nextPair;
      const v0 = nextPair[0];
      syncRecentEntry(v0);
      clearPowerUpArm();

      // Build human-readable action text
      const wasFacingBet = actorView.players[oppId].current_bet > 0;
      let actionPhrase: string;
      if (action === 'fold') {
        actionPhrase = `${actorName} folded`;
      } else if (action === 'check_or_call') {
        actionPhrase = wasFacingBet
          ? `${actorName} called ${Math.min(actorView.players[actorId].chips, actorView.players[oppId].current_bet)}`
          : `${actorName} checked`;
      } else {
        actionPhrase = `${actorName} bet ${betSize ?? 1}`;
      }

      if (willUsePowerUp && beforeHand?.power_up) {
        historyStore.updateStats((s) => {
          const nextUsed: [number, number] = [...s.powerUpsUsed];
          nextUsed[actorId] += 1;
          return { ...s, powerUpsUsed: nextUsed };
        });
      }

      // 1. Fold outcome
      if (action === 'fold') {
        // Compute net pot won: pot + both players' matched/unrefunded stakes? Actually compute chip gain from before/after!
        const oppChipsBefore = actorView.players[oppId].chips;
        const oppChipsAfter = v0.players[oppId].chips;
        // Opponent receives pot + refunded own uncalled bet; pot won = pot + actor's contributed bets, or exact net gain = (oppChipsAfter - (oppChipsBefore + prevOppBet)) + pot?
        // Simplest accurate pot won: prevPot + prevP0Bet + prevP1Bet - refunded uncalled bet = prevPot (when folder didn't bet)
        const potAwarded = Math.max(prevPot, oppChipsAfter - oppChipsBefore);
        const totalInPotBeforeFold = prevPot + (actorId === 0 ? prevP0Bet : prevP1Bet);
        const displayPot = totalInPotBeforeFold > 0 ? totalInPotBeforeFold : potAwarded;

        foldSummary = {
          folderId: actorId,
          winnerId: oppId,
          folderName: actorName,
          winnerName: oppName,
          potWon: displayPot,
          resultText: res.result_text,
        };
        historyStore.appendEvent(
          prevRound,
          'fold',
          `${actorName} folded — ${oppName} wins ${displayPot} chip${displayPot === 1 ? '' : 's'}!`,
          res.result_text,
        );
        historyStore.updateStats((s) => {
          const nextFolds: [number, number] = [...s.foldWins];
          nextFolds[oppId] += 1;
          return { ...s, foldWins: nextFolds };
        });
        if (v0.game_winner !== null) {
          historyStore.appendEvent(
            prevRound,
            'victory',
            `${v0.players[v0.game_winner].name} wins the match (30 – 0)!`,
          );
        }
        sfx('winDing');
        uiStage = 'fold_summary';
        return;
      }

      // Non-fold action SFX + log
      sfx('chipClick');
      historyStore.appendEvent(prevRound, 'action', actionPhrase);

      // Log Flop transition if PreFlop -> Flop
      if (prevPhase === 'PreFlop' && v0.phase === 'Flop' && v0.community_cards) {
        const flopStr = v0.community_cards.map(formatCardShort).join('  ');
        historyStore.appendEvent(prevRound, 'phase', `Flop dealt: ${flopStr}`);
        sfx('cardFlip');
      }

      // 2. Showdown entered
      if (v0.phase === 'Showdown') {
        startShowdownChoreography();
        return;
      }

      // 3. Continuing hand (PreFlop or Flop)
      const nextActiveName = v0.players[v0.active_player].name;
      const flopNote =
        prevPhase === 'PreFlop' && v0.phase === 'Flop'
          ? `Flop dealt! ${nextActiveName} acts first`
          : actionPhrase;

      if (
        settingsStore.playMode === 'hotseat' &&
        settingsStore.postPowerUpGlimpse &&
        willUsePowerUp &&
        beforeHand?.power_up &&
        res.requested_player_view.your_hand
      ) {
        const afterCards = res.requested_player_view.your_hand.playing_cards;
        const pocketPairNoMatch =
          beforeHand.power_up === 'PocketPair' &&
          afterCards[0].rank !== afterCards[1].rank;

        powerUpGlimpse = {
          actorId,
          actorName,
          nextPlayerName: nextActiveName,
          powerUp: beforeHand.power_up,
          beforeCards: beforeHand.playing_cards,
          afterCards,
          pocketPairNoMatch,
          actionSummary: actionPhrase,
        };
        sfx('powerUpChime');
        uiStage = 'powerup_glimpse';
      } else if (settingsStore.playMode === 'hotseat') {
        curtainRecap = flopNote;
        uiStage = 'hotseat_curtain';
      } else {
        uiStage = 'player_turn';
      }
    } catch (err) {
      handleError(err, 'Action rejected by server');
    } finally {
      busy = false;
    }
  }

  function startShowdownChoreography() {
    clearShowdownTimers();
    uiStage = 'showdown_reveal';
    showdownRevealedCount = 3;
    showdownPowerUpsRevealed = false;
    showdownResolving = false;

    const t1 = window.setTimeout(() => {
      showdownRevealedCount = 4;
      sfx('cardFlip');
    }, 150);

    const t2 = window.setTimeout(() => {
      showdownRevealedCount = 5;
      sfx('cardFlip');
    }, 360);

    const t3 = window.setTimeout(() => {
      showdownPowerUpsRevealed = true;
      const played = views?.[0].played_power_ups;
      if (played && (played[0] || played[1])) {
        sfx('powerUpChime');
      }
    }, 460);

    const t4 = window.setTimeout(() => {
      void triggerResolveShowdown();
    }, 780);

    showdownTimers = [t1, t2, t3, t4];
  }

  function skipShowdownBeat() {
    if (uiStage !== 'showdown_reveal') return;
    clearShowdownTimers();
    showdownRevealedCount = 5;
    showdownPowerUpsRevealed = true;
    void triggerResolveShowdown();
  }

  async function triggerResolveShowdown() {
    if (!gameId || showdownResolving) return;
    showdownResolving = true;
    try {
      const res = await api.resolveShowdown(gameId);
      const pair: [PlayerViewResponse, PlayerViewResponse] = [
        res.player_0_view,
        res.player_1_view,
      ];
      views = pair;
      const v0 = pair[0];
      syncRecentEntry(v0);

      const summary = v0.last_showdown;
      if (summary) {
        const hr0 = formatHandRank(summary.hand_ranks[0]);
        const hr1 = formatHandRank(summary.hand_ranks[1]);
        const p0Name = v0.players[0].name;
        const p1Name = v0.players[1].name;

        const puNotes: string[] = [];
        if (summary.played_power_ups[0]) {
          puNotes.push(`${p0Name} used ${POWERUP_NAMES[summary.played_power_ups[0]]}`);
        }
        if (summary.played_power_ups[1]) {
          puNotes.push(`${p1Name} used ${POWERUP_NAMES[summary.played_power_ups[1]]}`);
        }

        const boardStr = summary.community_cards.map(formatCardShort).join(' ');
        const subParts = [`Board: ${boardStr}`];
        if (puNotes.length > 0) subParts.push(`Power-Ups: ${puNotes.join(', ')}`);

        if (summary.result === 'SplitPot') {
          historyStore.appendEvent(
            v0.round,
            'showdown',
            `Showdown: Split Pot (${summary.pot} chips) — ${p0Name} (${hr0.fullLabel}) tied ${p1Name} (${hr1.fullLabel})`,
            subParts.join(' • '),
          );
        } else {
          const wId = summary.result.Winner;
          const lId = otherPlayer(wId);
          const wName = v0.players[wId].name;
          const lName = v0.players[lId].name;
          const wHr = wId === 0 ? hr0 : hr1;
          const lHr = lId === 0 ? hr0 : hr1;

          historyStore.appendEvent(
            v0.round,
            'showdown',
            `Showdown: ${wName} (${wHr.fullLabel}) beat ${lName} (${lHr.fullLabel}) — +${summary.pot} chips`,
            subParts.join(' • '),
          );

          historyStore.updateStats((s) => {
            const nextWins: [number, number] = [...s.showdownsWon];
            nextWins[wId] += 1;
            let best = s.bestHand;
            for (const candidate of [
              { label: hr0.fullLabel, score: hr0.strengthScore, playerName: p0Name },
              { label: hr1.fullLabel, score: hr1.strengthScore, playerName: p1Name },
            ]) {
              if (!best || candidate.score > best.score) {
                best = candidate;
              }
            }
            return { ...s, showdownsWon: nextWins, bestHand: best };
          });
        }

        if (v0.game_winner !== null) {
          historyStore.appendEvent(
            v0.round,
            'victory',
            `${v0.players[v0.game_winner].name} wins the match (30 – 0)!`,
          );
        }
      }

      sfx('winDing');
      uiStage = 'showdown_summary';
    } catch (err) {
      handleError(err, 'Failed to resolve showdown');
    } finally {
      showdownResolving = false;
    }
  }

  function openMatchVictory() {
    if (!views || views[0].game_winner === null) return;
    uiStage = 'match_over';
  }

  async function rematch() {
    if (!views) return;
    const p1 = views[0].players[0].name;
    const p2 = views[0].players[1].name;
    await startNewGame(p1, p2, settingsStore.playMode);
  }

  function returnToLobby() {
    clearShowdownTimers();
    clearPowerUpArm();
    screen = 'lobby';
    gameId = null;
    views = null;
    uiStage = 'idle';
    foldSummary = null;
    powerUpGlimpse = null;
    fullState = null;
    historyStore.clearActiveGame();
  }

  return {
    get screen() {
      return screen;
    },
    get gameId() {
      return gameId;
    },
    get views() {
      return views;
    },
    get uiStage() {
      return uiStage;
    },
    get busy() {
      return busy;
    },
    get curtainRecap() {
      return curtainRecap;
    },
    get armedPowerUp() {
      return armedPowerUp;
    },
    get cardChosenIdx() {
      return cardChosenIdx;
    },
    get powerUpGlimpse() {
      return powerUpGlimpse;
    },
    get foldSummary() {
      return foldSummary;
    },
    get showdownRevealedCount() {
      return showdownRevealedCount;
    },
    get showdownPowerUpsRevealed() {
      return showdownPowerUpsRevealed;
    },
    get showdownResolving() {
      return showdownResolving;
    },
    get fullState() {
      return fullState;
    },
    get fullStateLoading() {
      return fullStateLoading;
    },
    get backendReachable() {
      return backendReachable;
    },
    get backendLatencyMs() {
      return backendLatencyMs;
    },
    get toasts() {
      return toasts;
    },
    sfx,
    pushToast,
    dismissToast,
    checkBackendHealth,
    refreshFullState,
    setPlayMode,
    startNewGame,
    resumeGame,
    dealNextHand,
    revealHotseatCurtain,
    dismissPowerUpGlimpse,
    toggleArmPowerUp,
    selectPowerUpCard,
    clearPowerUpArm,
    submitAction,
    skipShowdownBeat,
    openMatchVictory,
    rematch,
    returnToLobby,
  };
}

export const gameStore = createGameStore();
