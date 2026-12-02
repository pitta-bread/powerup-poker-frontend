<script lang="ts">
  import { formatCardShort, POWERUP_NAMES } from '../../rules/poker';
  import type { PowerUpGlimpseData } from '../../state/gameStore.svelte';
  import PlayingCard from '../cards/PlayingCard.svelte';

  interface Props {
    glimpse: PowerUpGlimpseData;
    onContinue: () => void;
  }

  let { glimpse, onContinue }: Props = $props();

  const beforeStr = $derived(
    `${formatCardShort(glimpse.beforeCards[0])} ${formatCardShort(glimpse.beforeCards[1])}`,
  );
  const afterStr = $derived(
    `${formatCardShort(glimpse.afterCards[0])} ${formatCardShort(glimpse.afterCards[1])}`,
  );
</script>

<div class="animate-modal-pop rounded-2xl border-2 border-[#A3E635] bg-[#141923]/95 p-6 shadow-[0_0_34px_-8px_rgba(163,230,53,0.45)]">
  <div class="flex flex-col items-center gap-4 text-center">
    <span class="inline-flex items-center gap-1.5 rounded-full bg-[#A3E635]/15 border border-[#A3E635] px-3 py-1 text-xs font-bold tracking-wider text-[#A3E635] uppercase">
      ⚡ {POWERUP_NAMES[glimpse.powerUp]} Activated!
    </span>

    <h2 class="font-display text-xl sm:text-2xl font-bold text-[#F4F6FA] uppercase">
      {glimpse.actorName}'s Mutated Hand
    </h2>

    {#if glimpse.pocketPairNoMatch}
      <p class="max-w-md rounded-xl border border-[#FACC15]/50 bg-[#FACC15]/10 px-3.5 py-2 text-xs font-semibold text-[#FACC15]">
        No matching-rank card remained in the deck — your hole cards stayed unchanged ({afterStr}).
      </p>
    {:else}
      <p class="font-mono-tabular text-xs text-[#94A3B8]">
        {beforeStr} <span class="mx-2 text-[#A3E635]">→</span> <strong class="text-[#F4F6FA]">{afterStr}</strong>
      </p>
    {/if}

    <div class="flex items-center justify-center gap-4 py-1">
      {#each glimpse.afterCards as card, idx (idx)}
        <PlayingCard {card} size="lg" highlight="lime" flipIn={true} />
      {/each}
    </div>

    <button
      type="button"
      onclick={onContinue}
      class="arcade-btn mt-1 rounded-xl bg-[#A3E635] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#BEF264]"
    >
      Hide & Pass to {glimpse.nextPlayerName}
      <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
    </button>
  </div>
</div>
