<script lang="ts">
  import { checkChipConservation } from '../../rules/poker';
  import { gameStore } from '../../state/gameStore.svelte';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  let autoRefresh = $state(true);
  let copiedId = $state(false);
  let copiedJson = $state(false);

  // Fetch when opened, and auto-refresh on turn updates when enabled
  $effect(() => {
    if (!open || !gameStore.gameId) return;
    if (autoRefresh) {
      // Track views and uiStage so state changes trigger refresh
      void gameStore.views;
      void gameStore.uiStage;
    }
    void gameStore.refreshFullState();
  });

  const chipCheck = $derived.by(() => {
    const fs = gameStore.fullState;
    if (!fs) return null;
    return checkChipConservation(
      [
        {
          name: fs.players[0].name,
          chips: fs.players[0].chips,
          current_bet: fs.players[0].current_bet,
          last_action: fs.players[0].last_action,
        },
        {
          name: fs.players[1].name,
          chips: fs.players[1].chips,
          current_bet: fs.players[1].current_bet,
          last_action: fs.players[1].last_action,
        },
      ],
      fs.pot,
    );
  });

  async function copyGameId() {
    if (!gameStore.gameId) return;
    await navigator.clipboard?.writeText(gameStore.gameId).catch(() => {});
    copiedId = true;
    window.setTimeout(() => (copiedId = false), 1500);
  }

  async function copyJson() {
    if (!gameStore.fullState) return;
    await navigator.clipboard?.writeText(JSON.stringify(gameStore.fullState, null, 2)).catch(() => {});
    copiedJson = true;
    window.setTimeout(() => (copiedJson = false), 1500);
  }
</script>

{#if open}
  <div class="fixed inset-0 z-40 flex justify-end bg-[#090C11]/70 backdrop-blur-[2px]">
    <button
      type="button"
      aria-label="Close Debug Inspector"
      onclick={onClose}
      class="flex-1 cursor-default"
    ></button>

    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="debug-heading"
      class="animate-drawer-in flex h-full w-full max-w-lg flex-col border-l border-[#A3E635]/40 bg-[#141923] shadow-2xl"
    >
      <div class="flex items-center justify-between border-b border-[#263042] px-5 py-4">
        <div class="flex items-center gap-2">
          <span class="font-mono-tabular text-sm font-bold text-[#A3E635]">{'{}'}</span>
          <h2 id="debug-heading" class="font-display text-lg font-bold tracking-wider text-[#F4F6FA] uppercase">
            Debug State Inspector
          </h2>
        </div>
        <button
          type="button"
          onclick={onClose}
          aria-label="Close Debug Inspector"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#263042] text-[#94A3B8] hover:border-[#22D3EE] hover:text-[#F4F6FA]"
        >
          ×
        </button>
      </div>

      <div class="flex flex-col gap-3 border-b border-[#263042] bg-[#0E1117] px-5 py-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-[#94A3B8]">game_id:</span>
            <code class="truncate max-w-[180px] rounded bg-[#141923] px-1.5 py-0.5 font-mono-tabular text-[#22D3EE]">
              {gameStore.gameId ?? 'none'}
            </code>
            <button
              type="button"
              onclick={copyGameId}
              class="rounded border border-[#263042] px-1.5 py-0.5 text-[10px] font-bold text-[#F4F6FA] hover:border-[#22D3EE]"
            >
              {copiedId ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div class="flex items-center gap-2">
            <label class="flex items-center gap-1.5 text-[#94A3B8] cursor-pointer">
              <input type="checkbox" bind:checked={autoRefresh} class="accent-[#A3E635]" />
              Auto
            </label>
            <button
              type="button"
              disabled={gameStore.fullStateLoading}
              onclick={() => gameStore.refreshFullState()}
              class="rounded-md border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-2 py-0.5 font-bold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#090C11]"
            >
              {gameStore.fullStateLoading ? '...' : 'Refresh'}
            </button>
          </div>
        </div>

        {#if gameStore.fullState}
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tabular">
            <div class="rounded-lg border border-[#263042] bg-[#141923] px-2.5 py-1.5">
              <div class="text-[10px] text-[#94A3B8]">PHASE</div>
              <div class="font-bold text-[#22D3EE]">{gameStore.fullState.phase}</div>
            </div>
            <div class="rounded-lg border border-[#263042] bg-[#141923] px-2.5 py-1.5">
              <div class="text-[10px] text-[#94A3B8]">ACTIVE / 1ST</div>
              <div class="font-bold text-[#F4F6FA]">
                P{gameStore.fullState.active_player + 1} / P{gameStore.fullState.acts_first_this_hand + 1}
              </div>
            </div>
            <div class="rounded-lg border border-[#263042] bg-[#141923] px-2.5 py-1.5">
              <div class="text-[10px] text-[#94A3B8]">CARD DECK</div>
              <div class="font-bold text-[#F4F6FA]">
                {gameStore.fullState.card_deck?.cards?.length ?? '—'} left
              </div>
            </div>
            <div class="rounded-lg border border-[#263042] bg-[#141923] px-2.5 py-1.5">
              <div class="text-[10px] text-[#94A3B8]">PU DECK</div>
              <div class="font-bold text-[#A3E635]">
                {gameStore.fullState.power_up_deck?.cards?.length ?? '—'} left
              </div>
            </div>
          </div>

          {#if chipCheck}
            <div
              class="flex items-center justify-between rounded-lg border px-3 py-1.5 font-mono-tabular font-bold {chipCheck.valid
                ? 'border-[#A3E635]/60 bg-[#A3E635]/10 text-[#A3E635]'
                : 'border-[#EF4444] bg-[#EF4444]/15 text-[#EF4444]'}"
            >
              <span>Chip Conservation Check</span>
              <span>{chipCheck.total} / 30 {chipCheck.valid ? '✓' : '✗ VIOLATION'}</span>
            </div>
          {/if}
        {/if}
      </div>

      <!-- Raw JSON -->
      <div class="flex-1 overflow-auto bg-[#090C11] p-4">
        <div class="mb-2 flex items-center justify-between">
          <span class="font-mono-tabular text-[11px] text-[#94A3B8]">
            GET /games/full-state
          </span>
          <button
            type="button"
            onclick={copyJson}
            class="rounded border border-[#263042] bg-[#141923] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#F4F6FA] hover:border-[#A3E635]"
          >
            {copiedJson ? 'Copied JSON!' : 'Copy JSON'}
          </button>
        </div>
        <pre class="font-mono-tabular text-[11px] leading-relaxed text-[#94A3B8] whitespace-pre-wrap break-all">{gameStore.fullState
            ? JSON.stringify(gameStore.fullState, null, 2)
            : 'No state loaded.'}</pre>
      </div>
    </div>
  </div>
{/if}
