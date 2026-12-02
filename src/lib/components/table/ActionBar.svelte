<script lang="ts">
  import type { Hand, PlayerPublicInfo } from '../../api/types';
  import {
    computePowerUpPreview,
    getLegalActions,
    POWERUP_NAMES,
    powerUpNeedsTarget,
  } from '../../rules/poker';
  import { gameStore } from '../../state/gameStore.svelte';

  interface Props {
    me: PlayerPublicInfo;
    opponent: PlayerPublicInfo;
    hand: Hand | null;
    isFlop: boolean;
    compact?: boolean;
  }

  let { me, opponent, hand, isFlop, compact = false }: Props = $props();

  const legal = $derived(getLegalActions(me, opponent));
  const powerUp = $derived(hand?.power_up ?? null);
  const armed = $derived(gameStore.armedPowerUp && isFlop && powerUp !== null);
  const preview = $derived(
    armed && powerUp ? computePowerUpPreview(powerUp, hand, gameStore.cardChosenIdx) : null,
  );
  const needsCardFirst = $derived(
    armed && powerUp !== null && powerUpNeedsTarget(powerUp) && gameStore.cardChosenIdx === null,
  );
  const powerBadge = $derived(armed && powerUp ? ` + ${POWERUP_NAMES[powerUp]}` : '');
</script>

<div class="flex flex-col gap-2.5 w-full">
  <!-- Live Power-Up Preview Pill -->
  {#if preview}
    <div
      class="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold {preview.isNoOp
        ? 'border-[#FACC15]/70 bg-[#FACC15]/10 text-[#FACC15]'
        : preview.ready
          ? 'border-[#A3E635]/70 bg-[#A3E635]/12 text-[#A3E635]'
          : 'border-[#22D3EE]/70 bg-[#22D3EE]/12 text-[#22D3EE]'}"
    >
      <div class="flex items-center gap-2 min-w-0">
        <span aria-hidden="true">⚡</span>
        <span class="truncate">{preview.text}</span>
      </div>
      <button
        type="button"
        onclick={() => gameStore.clearPowerUpArm()}
        class="shrink-0 rounded-md border border-current/40 px-2 py-0.5 text-[10px] font-bold uppercase hover:bg-white/10"
      >
        Disarm (Esc)
      </button>
    </div>
  {/if}

  <!-- Action Buttons Row -->
  <div class="flex flex-wrap items-center justify-center gap-2">
    <!-- Fold -->
    <button
      type="button"
      disabled={gameStore.busy}
      onclick={() => gameStore.submitAction('fold')}
      class="arcade-btn rounded-xl border border-[#EF4444]/60 bg-[#EF4444]/15 font-display font-bold tracking-wider text-[#EF4444] uppercase hover:bg-[#EF4444] hover:text-[#090C11] disabled:opacity-40 {compact
        ? 'px-3 py-2 text-xs'
        : 'px-4 py-2.5 text-sm'}"
    >
      Fold <span class="ml-1 opacity-70 text-[10px] font-mono-tabular">(F)</span>
    </button>

    <!-- Check / Call -->
    <button
      type="button"
      disabled={gameStore.busy || needsCardFirst}
      onclick={() => gameStore.submitAction('check_or_call')}
      class="arcade-btn rounded-xl font-display font-bold tracking-wider uppercase disabled:opacity-40 disabled:cursor-not-allowed {armed
        ? 'bg-[#A3E635] text-[#090C11] hover:bg-[#BEF264]'
        : 'bg-[#22D3EE] text-[#090C11] hover:bg-[#38E0F9]'} {compact
        ? 'px-3.5 py-2 text-xs'
        : 'px-5 py-2.5 text-sm'}"
    >
      {#if armed}⚡ {/if}{legal.checkOrCallLabel}{powerBadge}
      <span class="ml-1 opacity-70 text-[10px] font-mono-tabular">(C)</span>
    </button>

    <!-- Bet 1 -->
    <button
      type="button"
      disabled={gameStore.busy || !legal.canBet1 || needsCardFirst}
      title={legal.canBet1 ? undefined : legal.betDisabledReason ?? undefined}
      onclick={() => gameStore.submitAction('bet', 1)}
      class="arcade-btn rounded-xl border font-display font-bold tracking-wider uppercase disabled:opacity-35 disabled:cursor-not-allowed {armed && legal.canBet1
        ? 'border-[#A3E635] bg-[#A3E635]/20 text-[#A3E635] hover:bg-[#A3E635] hover:text-[#090C11]'
        : 'border-[#FACC15]/70 bg-[#FACC15]/15 text-[#FACC15] hover:bg-[#FACC15] hover:text-[#090C11]'} {compact
        ? 'px-3 py-2 text-xs'
        : 'px-4 py-2.5 text-sm'}"
    >
      {#if armed && legal.canBet1}⚡ {/if}{legal.bet1Label}{armed && legal.canBet1 ? powerBadge : ''}
      <span class="ml-1 opacity-70 text-[10px] font-mono-tabular">(1)</span>
    </button>

    <!-- Bet 2 -->
    <button
      type="button"
      disabled={gameStore.busy || !legal.canBet2 || needsCardFirst}
      title={legal.canBet2 ? undefined : legal.betDisabledReason ?? undefined}
      onclick={() => gameStore.submitAction('bet', 2)}
      class="arcade-btn rounded-xl border font-display font-bold tracking-wider uppercase disabled:opacity-35 disabled:cursor-not-allowed {armed && legal.canBet2
        ? 'border-[#A3E635] bg-[#A3E635]/20 text-[#A3E635] hover:bg-[#A3E635] hover:text-[#090C11]'
        : 'border-[#EF4444]/80 bg-[#EF4444]/20 text-[#F4F6FA] hover:bg-[#EF4444] hover:text-[#090C11]'} {compact
        ? 'px-3 py-2 text-xs'
        : 'px-4 py-2.5 text-sm'}"
    >
      {#if armed && legal.canBet2}⚡ {/if}{legal.bet2Label}{armed && legal.canBet2 ? powerBadge : ''}
      <span class="ml-1 opacity-70 text-[10px] font-mono-tabular">(2)</span>
    </button>
  </div>

  <!-- Contextual hint strip -->
  {#if needsCardFirst}
    <div class="text-center text-xs font-semibold text-[#22D3EE]">
      Select a hole card above (<kbd class="rounded bg-[#1C2333] px-1.5 py-0.5 font-mono-tabular text-[10px]">Q</kbd> or <kbd class="rounded bg-[#1C2333] px-1.5 py-0.5 font-mono-tabular text-[10px]">W</kbd>) to enable your Power-Up action.
    </div>
  {:else if legal.betDisabledReason}
    <div class="text-center text-[11px] text-[#94A3B8]">
      {legal.betDisabledReason}
    </div>
  {/if}
</div>
