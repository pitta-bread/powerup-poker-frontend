<script lang="ts">
  import type { PlayerViewResponse } from '../../api/types';
  import { formatHandRank, POWERUP_NAMES } from '../../rules/poker';
  import { gameStore } from '../../state/gameStore.svelte';
  import PlayingCard from '../cards/PlayingCard.svelte';

  interface Props {
    view0: PlayerViewResponse;
    view1: PlayerViewResponse;
  }

  let { view0, view1 }: Props = $props();

  const isRevealing = $derived(gameStore.uiStage === 'showdown_reveal');
  const summary = $derived(view0.last_showdown);

  const p0Name = $derived(view0.players[0].name);
  const p1Name = $derived(view0.players[1].name);

  // During showdown_reveal, hands come from view0.your_hand / view1.your_hand;
  // after resolve-showdown, hands come from last_showdown.hands
  const p0Cards = $derived(
    summary ? summary.hands[0].playing_cards : view0.your_hand?.playing_cards ?? null,
  );
  const p1Cards = $derived(
    summary ? summary.hands[1].playing_cards : view1.your_hand?.playing_cards ?? null,
  );
  const playedPowerUps = $derived(
    summary ? summary.played_power_ups : view0.played_power_ups,
  );

  const hr0 = $derived(summary ? formatHandRank(summary.hand_ranks[0]) : null);
  const hr1 = $derived(summary ? formatHandRank(summary.hand_ranks[1]) : null);

  const winnerId = $derived(
    summary && summary.result !== 'SplitPot' ? summary.result.Winner : null,
  );
  const isSplit = $derived(summary?.result === 'SplitPot');
  const hasFiveOfAKind = $derived(
    hr0?.tier === 'five-of-a-kind' || hr1?.tier === 'five-of-a-kind',
  );
</script>

<div
  class="animate-modal-pop rounded-2xl border-2 bg-[#141923]/95 p-5 sm:p-6 shadow-2xl {hasFiveOfAKind
    ? 'border-[#A3E635] shadow-[0_0_40px_-8px_rgba(163,230,53,0.55)]'
    : 'border-[#FACC15]/80 shadow-[0_0_36px_-10px_rgba(250,204,21,0.4)]'}"
>
  <!-- Top Headline -->
  <div class="text-center">
    {#if isRevealing}
      <div class="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-3 py-1 text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
        ⚡ Showdown Reveal
      </div>
      <h2 class="mt-2 font-display text-2xl sm:text-3xl font-bold italic tracking-wider text-[#FACC15] uppercase">
        SHOWDOWN!
      </h2>
      <p class="mt-1 text-xs text-[#94A3B8]">
        Flipping Turn & River and evaluating hands...
        <button
          type="button"
          onclick={() => gameStore.skipShowdownBeat()}
          class="ml-1 underline text-[#22D3EE] hover:text-[#F4F6FA]"
        >
          Skip (Space)
        </button>
      </p>
    {:else if summary}
      {#if hasFiveOfAKind}
        <div class="inline-flex items-center gap-1.5 rounded-full bg-[#A3E635] px-3 py-0.5 text-xs font-black tracking-widest text-[#090C11] uppercase">
          ⚡ FIVE OF A KIND! ⚡
        </div>
      {/if}

      <h2 class="mt-1.5 font-display text-2xl sm:text-3xl font-bold italic tracking-wide uppercase">
        {#if isSplit}
          <span class="text-[#22D3EE]">Split Pot!</span>
          <span class="ml-2 text-lg not-italic font-mono-tabular text-[#FACC15]">
            ({summary.pot} chips split)
          </span>
        {:else if winnerId !== null}
          <span class="text-[#FACC15]">{view0.players[winnerId].name} Wins!</span>
          <span class="ml-2 text-lg not-italic font-mono-tabular text-[#A3E635]">
            +{summary.pot} chips
          </span>
        {/if}
      </h2>
    {/if}
  </div>

  <!-- Both Hands Side-by-Side Comparison -->
  <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
    <!-- Player 0 Card Box -->
    <div
      class="flex flex-col items-center gap-3 rounded-xl border p-4 transition-all {winnerId === 0
        ? 'border-[#FACC15] bg-[#FACC15]/8 shadow-[0_0_24px_-10px_rgba(250,204,21,0.45)]'
        : isSplit
          ? 'border-[#22D3EE]/60 bg-[#22D3EE]/5'
          : 'border-[#263042] bg-[#0E1117]/80'}"
    >
      <div class="flex items-center gap-2">
        <span class="font-display text-base font-bold text-[#F4F6FA] uppercase">{p0Name}</span>
        {#if winnerId === 0}
          <span class="rounded bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-black text-[#090C11] uppercase">
            WINNER
          </span>
        {/if}
        <span class="font-mono-tabular text-xs text-[#94A3B8]">
          ({view0.players[0].chips} chips)
        </span>
      </div>

      {#if (!isRevealing || gameStore.showdownPowerUpsRevealed) && playedPowerUps[0]}
        <span class="animate-modal-pop rounded-full border border-[#A3E635] bg-[#A3E635]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#A3E635]">
          ⚡ Used {POWERUP_NAMES[playedPowerUps[0]]}!
        </span>
      {/if}

      <div class="flex items-center gap-2.5">
        {#if p0Cards}
          {#each p0Cards as card, idx (idx)}
            <PlayingCard
              {card}
              size="md"
              flipIn={true}
              highlight={hr0?.tier === 'five-of-a-kind'
                ? 'lime'
                : winnerId === 0
                  ? 'gold'
                  : 'none'}
            />
          {/each}
        {/if}
      </div>

      {#if hr0}
        <div
          class="rounded-lg px-3 py-1 text-xs font-bold {hr0.tier === 'five-of-a-kind'
            ? 'bg-[#A3E635] text-[#090C11]'
            : hr0.tier === 'royal' || winnerId === 0
              ? 'bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/50'
              : 'bg-[#1C2333] text-[#F4F6FA]'}"
        >
          {hr0.fullLabel}
        </div>
      {/if}
    </div>

    <!-- Player 1 Card Box -->
    <div
      class="flex flex-col items-center gap-3 rounded-xl border p-4 transition-all {winnerId === 1
        ? 'border-[#FACC15] bg-[#FACC15]/8 shadow-[0_0_24px_-10px_rgba(250,204,21,0.45)]'
        : isSplit
          ? 'border-[#22D3EE]/60 bg-[#22D3EE]/5'
          : 'border-[#263042] bg-[#0E1117]/80'}"
    >
      <div class="flex items-center gap-2">
        <span class="font-display text-base font-bold text-[#F4F6FA] uppercase">{p1Name}</span>
        {#if winnerId === 1}
          <span class="rounded bg-[#FACC15] px-1.5 py-0.5 text-[10px] font-black text-[#090C11] uppercase">
            WINNER
          </span>
        {/if}
        <span class="font-mono-tabular text-xs text-[#94A3B8]">
          ({view0.players[1].chips} chips)
        </span>
      </div>

      {#if (!isRevealing || gameStore.showdownPowerUpsRevealed) && playedPowerUps[1]}
        <span class="animate-modal-pop rounded-full border border-[#A3E635] bg-[#A3E635]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#A3E635]">
          ⚡ Used {POWERUP_NAMES[playedPowerUps[1]]}!
        </span>
      {/if}

      <div class="flex items-center gap-2.5">
        {#if p1Cards}
          {#each p1Cards as card, idx (idx)}
            <PlayingCard
              {card}
              size="md"
              flipIn={true}
              highlight={hr1?.tier === 'five-of-a-kind'
                ? 'lime'
                : winnerId === 1
                  ? 'gold'
                  : 'none'}
            />
          {/each}
        {/if}
      </div>

      {#if hr1}
        <div
          class="rounded-lg px-3 py-1 text-xs font-bold {hr1.tier === 'five-of-a-kind'
            ? 'bg-[#A3E635] text-[#090C11]'
            : hr1.tier === 'royal' || winnerId === 1
              ? 'bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/50'
              : 'bg-[#1C2333] text-[#F4F6FA]'}"
        >
          {hr1.fullLabel}
        </div>
      {/if}
    </div>
  </div>

  <!-- Primary CTA once resolved -->
  {#if !isRevealing && summary}
    <div class="mt-5 flex justify-center">
      {#if view0.game_winner !== null}
        <button
          type="button"
          onclick={() => gameStore.openMatchVictory()}
          class="arcade-btn rounded-xl bg-[#FACC15] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#FDE047]"
        >
          🏆 View Match Results
          <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
        </button>
      {:else}
        <button
          type="button"
          disabled={gameStore.busy}
          onclick={() => gameStore.dealNextHand()}
          class="arcade-btn rounded-xl bg-[#22D3EE] px-7 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-[#090C11] uppercase hover:bg-[#38E0F9] disabled:opacity-50"
        >
          {gameStore.busy ? 'Dealing...' : 'Deal Next Hand'}
          <span class="ml-1.5 opacity-75 font-mono-tabular text-xs">(Space)</span>
        </button>
      {/if}
    </div>
  {/if}
</div>
