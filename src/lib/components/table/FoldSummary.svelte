<script lang="ts">
  import type { PlayerId } from '../../api/types';
  import type { FoldSummaryData } from '../../state/gameStore.svelte';

  interface Props {
    summary: FoldSummaryData;
    gameWinner: PlayerId | null;
    busy: boolean;
    onDealNext: () => void;
    onViewVictory: () => void;
  }

  let { summary, gameWinner, busy, onDealNext, onViewVictory }: Props = $props();
</script>

<div class="animate-modal-pop rounded-2xl border-2 border-[#FACC15]/80 bg-[#141923]/95 p-6 text-center shadow-[0_0_32px_-10px_rgba(250,204,21,0.4)]">
  <div class="inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/60 bg-[#EF4444]/15 px-3 py-1 text-xs font-bold tracking-wider text-[#EF4444] uppercase">
    Hand Ended by Fold
  </div>

  <h2 class="mt-2 font-display text-2xl sm:text-3xl font-bold italic tracking-wide text-[#F4F6FA] uppercase">
    {summary.folderName} Folded — <span class="text-[#FACC15]">{summary.winnerName} Wins!</span>
  </h2>

  <p class="mt-1 font-mono-tabular text-sm text-[#A3E635]">
    +{summary.potWon} chip{summary.potWon === 1 ? '' : 's'} awarded to {summary.winnerName}
  </p>

  <div class="mt-5 flex justify-center">
    {#if gameWinner !== null}
      <button
        type="button"
        onclick={onViewVictory}
        class="arcade-btn rounded-xl bg-[#FACC15] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#FDE047]"
      >
        🏆 View Match Results <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
      </button>
    {:else}
      <button
        type="button"
        disabled={busy}
        onclick={onDealNext}
        class="arcade-btn rounded-xl bg-[#22D3EE] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#38E0F9] disabled:opacity-50"
      >
        {busy ? 'Dealing...' : 'Deal Next Hand'}
        <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
      </button>
    {/if}
  </div>
</div>
