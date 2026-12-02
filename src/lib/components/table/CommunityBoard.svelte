<script lang="ts">
  import type { PlayingCard as PlayingCardType } from '../../api/types';
  import PlayingCard from '../cards/PlayingCard.svelte';

  interface Props {
    cards: PlayingCardType[] | null;
    revealCount?: number; // controls staggered Turn/River reveal during showdown_reveal
    size?: 'sm' | 'md' | 'lg';
  }

  let { cards, revealCount = 5, size = 'md' }: Props = $props();

  const slots = [0, 1, 2, 3, 4] as const;

  const slotLabel = (idx: number) => {
    if (idx < 3) return 'FLOP';
    if (idx === 3) return 'TURN';
    return 'RIVER';
  };

  const placeholderSize: Record<NonNullable<Props['size']>, string> = {
    sm: 'w-14 rounded-lg',
    md: 'w-[86px] sm:w-[96px] rounded-xl',
    lg: 'w-[100px] sm:w-[116px] rounded-xl',
  };
</script>

<div class="flex items-center justify-center gap-2 sm:gap-3" aria-label="Community board cards">
  {#each slots as idx (idx)}
    {@const card = cards && idx < cards.length && idx < revealCount ? cards[idx] : null}
    <div class="flex flex-col items-center gap-1">
      {#if card}
        <PlayingCard {card} {size} flipIn={true} />
      {:else}
        <div
          class="aspect-[5/7] border-2 border-dashed border-[#263042] bg-[#0E1117]/60 flex items-center justify-center select-none {placeholderSize[size]}"
          aria-label="Undealt {slotLabel(idx)} slot"
        >
          <span class="font-display text-[10px] font-bold tracking-widest text-[#263042] uppercase">
            {slotLabel(idx)}
          </span>
        </div>
      {/if}
    </div>
  {/each}
</div>
