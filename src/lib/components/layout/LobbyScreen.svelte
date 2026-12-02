<script lang="ts">
  import { onMount } from 'svelte';
  import type { PlayMode } from '../../api/types';
  import { gameStore } from '../../state/gameStore.svelte';
  import { historyStore } from '../../state/historyStore.svelte';
  import { settingsStore } from '../../state/settingsStore.svelte';

  interface Props {
    onOpenHelp: () => void;
    onOpenSettings: () => void;
  }

  let { onOpenHelp, onOpenSettings }: Props = $props();

  let player1Name = $state('Player 1');
  let player2Name = $state('Player 2');
  let selectedMode = $state<PlayMode>(settingsStore.playMode);
  let logoFailed = $state(false);

  onMount(() => {
    void gameStore.checkBackendHealth();
  });

  function formatRelative(ts: number): string {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  }

  function handleStart(e: SubmitEvent) {
    e.preventDefault();
    void gameStore.startNewGame(player1Name, player2Name, selectedMode);
  }
</script>

<div class="carbon-table-bg min-h-screen flex flex-col justify-between px-4 py-8">
  <div class="mx-auto w-full max-w-4xl flex flex-col items-center gap-7">
    <!-- Hero Wordmark -->
    <div class="flex flex-col items-center text-center gap-3">
      {#if !logoFailed}
        <div class="relative overflow-hidden rounded-2xl border border-[#263042] bg-[#0E1117] px-4 py-2 shadow-[0_12px_40px_-14px_rgba(34,211,238,0.4)]">
          <img
            src="/assets/logo.png"
            alt="PowerUp Poker"
            class="h-24 sm:h-32 w-auto object-contain"
            onerror={() => (logoFailed = true)}
          />
        </div>
      {:else}
        <div class="inline-flex items-center gap-3 rounded-2xl border-2 border-[#22D3EE]/50 bg-[#0E1117] px-7 py-4 shadow-[0_0_32px_-8px_rgba(34,211,238,0.45)]">
          <span class="font-display text-4xl sm:text-5xl font-bold italic tracking-wider">
            <span class="text-[#F4F6FA]">POWER</span><span class="text-[#EF4444]">UP</span>
            <span class="text-[#22D3EE] ml-2">POKER</span>
          </span>
          <span class="text-3xl text-[#A3E635]" aria-hidden="true">⚡</span>
        </div>
      {/if}

      <p class="text-sm sm:text-base font-medium tracking-wide text-[#94A3B8]">
        2-Player High-Voltage Hold'em
        <span class="mx-2 text-[#263042]">•</span>
        2 Rounds
        <span class="mx-2 text-[#263042]">•</span>
        <span class="text-[#A3E635] font-semibold">5 Power-Ups</span>
      </p>
    </div>

    <!-- Main Grid: New Match + Recent Games -->
    <div class="grid w-full grid-cols-1 gap-6 {historyStore.recentGames.length > 0 ? 'lg:grid-cols-12' : 'max-w-lg'}">
      <!-- New Match Card -->
      <form
        onsubmit={handleStart}
        class="rounded-2xl border border-[#263042] bg-[#141923]/95 p-6 shadow-2xl flex flex-col gap-5 {historyStore.recentGames.length > 0 ? 'lg:col-span-7' : ''}"
      >
        <div class="flex items-center justify-between">
          <h2 class="font-display text-xl font-bold tracking-wide text-[#F4F6FA] uppercase">
            New Local Match
          </h2>
          <span class="rounded-full border border-[#263042] bg-[#0E1117] px-2.5 py-0.5 font-mono-tabular text-xs text-[#FACC15]">
            15 vs 15 Chips
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
              Player 1
            </span>
            <input
              type="text"
              maxlength="20"
              bind:value={player1Name}
              placeholder="Player 1"
              class="rounded-xl border border-[#263042] bg-[#0E1117] px-3.5 py-2.5 text-sm font-semibold text-[#F4F6FA] placeholder-[#94A3B8]/50 focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/30"
            />
          </label>

          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
              Player 2
            </span>
            <input
              type="text"
              maxlength="20"
              bind:value={player2Name}
              placeholder="Player 2"
              class="rounded-xl border border-[#263042] bg-[#0E1117] px-3.5 py-2.5 text-sm font-semibold text-[#F4F6FA] placeholder-[#94A3B8]/50 focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/30"
            />
          </label>
        </div>

        <!-- Mode Selector -->
        <div class="flex flex-col gap-2">
          <span class="text-xs font-semibold tracking-wider text-[#94A3B8] uppercase">
            Play Mode (Switchable Mid-Game)
          </span>
          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onclick={() => (selectedMode = 'hotseat')}
              class="flex flex-col items-start rounded-xl border-2 p-3 text-left transition-all {selectedMode === 'hotseat'
                ? 'border-[#22D3EE] bg-[#22D3EE]/10 shadow-[0_0_20px_-8px_rgba(34,211,238,0.5)]'
                : 'border-[#263042] bg-[#0E1117] hover:border-[#94A3B8]/50'}"
            >
              <span class="font-display text-sm font-bold text-[#F4F6FA] uppercase">Hotseat</span>
              <span class="mt-0.5 text-xs text-[#94A3B8]">Single screen + privacy curtain</span>
            </button>

            <button
              type="button"
              onclick={() => (selectedMode = 'splitscreen')}
              class="flex flex-col items-start rounded-xl border-2 p-3 text-left transition-all {selectedMode === 'splitscreen'
                ? 'border-[#22D3EE] bg-[#22D3EE]/10 shadow-[0_0_20px_-8px_rgba(34,211,238,0.5)]'
                : 'border-[#263042] bg-[#0E1117] hover:border-[#94A3B8]/50'}"
            >
              <span class="font-display text-sm font-bold text-[#F4F6FA] uppercase">Splitscreen</span>
              <span class="mt-0.5 text-xs text-[#94A3B8]">Side-by-side P1 & P2 view</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={gameStore.busy}
          class="arcade-btn mt-1 w-full rounded-xl bg-[#22D3EE] px-6 py-3.5 font-display text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#38E0F9] disabled:opacity-50"
        >
          {gameStore.busy ? 'Dealing Hand...' : 'Deal First Hand →'}
        </button>

        {#if gameStore.backendReachable === false}
          <div class="rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/10 p-3 text-xs text-[#F4F6FA]">
            <div class="font-bold text-[#EF4444]">Backend offline at {settingsStore.apiBaseUrl}</div>
            <div class="mt-1 text-[#94A3B8]">
              Start the FastAPI server in <code class="text-[#22D3EE]">powerup-poker-2</code>:
              <code class="mt-1 block rounded bg-[#090C11] px-2 py-1 font-mono-tabular text-[11px] text-[#A3E635]">
                uv run fastapi dev src/powerup_poker_2/api.py
              </code>
            </div>
            <button
              type="button"
              onclick={() => gameStore.checkBackendHealth()}
              class="mt-2 rounded-md border border-[#EF4444]/60 px-2.5 py-1 text-[11px] font-bold text-[#F4F6FA] hover:bg-[#EF4444]/20"
            >
              Retry Connection
            </button>
          </div>
        {/if}
      </form>

      <!-- Recent Local Games -->
      {#if historyStore.recentGames.length > 0}
        <div class="rounded-2xl border border-[#263042] bg-[#141923]/95 p-6 shadow-2xl lg:col-span-5 flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h2 class="font-display text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
              Recent Games
            </h2>
            <span class="font-mono-tabular text-xs text-[#94A3B8]">
              {historyStore.recentGames.length} saved
            </span>
          </div>

          <div class="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
            {#each historyStore.recentGames as g (g.gameId)}
              <div class="flex items-center justify-between gap-2 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
                <div class="min-w-0">
                  <div class="truncate text-sm font-bold text-[#F4F6FA]">
                    {g.playerNames[0]} <span class="text-[#94A3B8] font-normal">vs</span> {g.playerNames[1]}
                  </div>
                  <div class="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8] font-mono-tabular">
                    <span>R{g.round}</span>
                    <span>•</span>
                    <span class="text-[#FACC15]">{g.chips[0]}–{g.chips[1]}</span>
                    <span>•</span>
                    <span class={g.finished ? 'text-[#A3E635]' : 'text-[#22D3EE]'}>
                      {g.finished ? 'Finished' : 'In Progress'}
                    </span>
                    <span>•</span>
                    <span>{formatRelative(g.updatedAt)}</span>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={gameStore.busy}
                    onclick={() => gameStore.resumeGame(g.gameId)}
                    class="rounded-lg border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-2.5 py-1.5 text-xs font-bold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#090C11] transition-colors"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onclick={() => historyStore.removeRecent(g.gameId)}
                    aria-label="Remove saved game"
                    title="Remove from list"
                    class="flex h-7 w-7 items-center justify-center rounded-lg border border-[#263042] text-[#94A3B8] hover:border-[#EF4444]/60 hover:text-[#EF4444]"
                  >
                    ×
                  </button>
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- Footer bar -->
  <footer class="mx-auto mt-8 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 border-t border-[#263042]/70 pt-4 text-xs text-[#94A3B8]">
    <div class="flex items-center gap-2">
      <span
        class="inline-block h-2.5 w-2.5 rounded-full {gameStore.backendReachable === true
          ? 'bg-[#A3E635] shadow-[0_0_8px_#A3E635]'
          : gameStore.backendReachable === false
            ? 'bg-[#EF4444]'
            : 'bg-[#FACC15] animate-pulse'}"
      ></span>
      <span>
        {#if gameStore.backendReachable === true}
          API Connected ({settingsStore.apiBaseUrl}{#if gameStore.backendLatencyMs !== null}
            · {gameStore.backendLatencyMs}ms{/if})
        {:else if gameStore.backendReachable === false}
          API Offline ({settingsStore.apiBaseUrl})
        {:else}
          Checking local API...
        {/if}
      </span>
    </div>

    <div class="flex items-center gap-3">
      <button
        type="button"
        onclick={onOpenHelp}
        class="rounded-lg border border-[#263042] bg-[#141923] px-3 py-1.5 font-semibold text-[#F4F6FA] hover:border-[#22D3EE] hover:text-[#22D3EE]"
      >
        ? Rules & Power-Ups
      </button>
      <button
        type="button"
        onclick={onOpenSettings}
        class="rounded-lg border border-[#263042] bg-[#141923] px-3 py-1.5 font-semibold text-[#F4F6FA] hover:border-[#22D3EE] hover:text-[#22D3EE]"
      >
        ⚙ Settings
      </button>
    </div>
  </footer>
</div>
