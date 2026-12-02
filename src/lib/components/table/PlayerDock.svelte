<script lang="ts">
  import type { Hand, Phase, PlayerId, PlayerPublicInfo, PowerUp } from '../../api/types';
  import { formatWireAction, POWERUP_NAMES, powerUpNeedsTarget } from '../../rules/poker';
  import { gameStore } from '../../state/gameStore.svelte';
  import CardBack from '../cards/CardBack.svelte';
  import PlayingCard from '../cards/PlayingCard.svelte';
  import PowerUpCard from '../cards/PowerUpCard.svelte';
  import ActionBar from './ActionBar.svelte';

  interface Props {
    playerId: PlayerId;
    info: PlayerPublicInfo;
    opponentInfo: PlayerPublicInfo;
    hand: Hand | null;
    phase: Phase;
    isActive: boolean;
    masked?: boolean;
    showControls?: boolean;
    playedPowerUp?: PowerUp | null;
    compact?: boolean;
    cardSize?: 'sm' | 'md' | 'lg';
  }

  let {
    playerId,
    info,
    opponentInfo,
    hand,
    phase,
    isActive,
    masked = false,
    showControls = false,
    playedPowerUp = null,
    compact = false,
    cardSize = 'md',
  }: Props = $props();

  const isFlop = $derived(phase === 'Flop');
  const powerUp = $derived(hand?.power_up ?? null);
  const canArmPowerUp = $derived(
    isActive && showControls && isFlop && powerUp !== null && !masked,
  );
  const isPowerUpArmed = $derived(canArmPowerUp && gameStore.armedPowerUp);
  const cardsSelectable = $derived(
    isPowerUpArmed && powerUp !== null && powerUpNeedsTarget(powerUp),
  );
</script>

<section
  aria-label="{info.name} player panel"
  class="relative flex flex-col gap-4 rounded-2xl border bg-[#141923]/95 transition-all duration-150 {compact
    ? 'p-4'
    : 'p-5'} {isActive
    ? 'border-[#22D3EE] active-dock-glow'
    : 'border-[#263042] opacity-80'}"
>
  <!-- Player Header Row -->
  <div class="flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2.5 min-w-0">
      <span
        class="inline-flex h-6 w-6 items-center justify-center rounded-md font-display text-xs font-bold {isActive
          ? 'bg-[#22D3EE] text-[#090C11]'
          : 'bg-[#1C2333] text-[#94A3B8]'}"
      >
        P{playerId + 1}
      </span>
      <h2 class="truncate font-display text-lg font-bold tracking-wide text-[#F4F6FA] uppercase">
        {info.name}
      </h2>
      {#if isActive}
        <span class="rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/60 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#22D3EE] uppercase">
          Active Turn
        </span>
      {:else}
        <span class="rounded-full bg-[#1C2333] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
          Waiting
        </span>
      {/if}
    </div>

    <!-- Chips + Current Bet + Last Action -->
    <div class="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
      <span class="inline-flex items-center gap-1.5 rounded-lg border border-[#FACC15]/40 bg-[#0E1117] px-2.5 py-1 font-bold text-[#FACC15]">
        <span class="h-2 w-2 rounded-full bg-[#FACC15]"></span>
        {info.chips} chips
      </span>

      {#if info.current_bet > 0}
        <span class="rounded-lg border border-[#22D3EE]/50 bg-[#22D3EE]/15 px-2.5 py-1 font-bold text-[#22D3EE]">
          Bet: {info.current_bet}
        </span>
      {/if}

      {#if info.last_action}
        <span class="rounded-lg border border-[#263042] bg-[#0E1117] px-2.5 py-1 text-[#94A3B8]">
          Last: <strong class="text-[#F4F6FA]">{formatWireAction(info.last_action)}</strong>
        </span>
      {/if}
    </div>
  </div>

  <!-- Played Power-Up Reveal Pill (Showdown) -->
  {#if playedPowerUp}
    <div class="animate-modal-pop inline-flex self-center items-center gap-1.5 rounded-full border border-[#A3E635] bg-[#A3E635]/15 px-3 py-1 text-xs font-bold text-[#A3E635] shadow-[0_0_16px_rgba(163,230,53,0.35)]">
      <span>⚡</span>
      <span>Used {POWERUP_NAMES[playedPowerUp]}!</span>
    </div>
  {/if}

  <!-- Cards Row: 2 Hole Cards + Divider + Power-Up Card -->
  <div class="flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-1">
    <!-- Hole Cards -->
    <div class="flex flex-col items-center gap-1.5">
      <div class="flex items-center gap-2.5 sm:gap-3">
        {#if hand && !masked}
          {#each hand.playing_cards as card, idx (idx)}
            <PlayingCard
              {card}
              size={cardSize}
              selectable={cardsSelectable}
              selected={cardsSelectable && gameStore.cardChosenIdx === idx}
              targetBadge={cardsSelectable ? (idx === 0 ? '1 (Q)' : '2 (W)') : ''}
              onclick={() => gameStore.selectPowerUpCard(idx as 0 | 1)}
            />
          {/each}
        {:else}
          <CardBack size={cardSize} label="{info.name} hidden hole card 1" />
          <CardBack size={cardSize} label="{info.name} hidden hole card 2" />
        {/if}
      </div>
      <span class="text-[10px] font-semibold tracking-widest text-[#94A3B8] uppercase">
        {cardsSelectable ? 'Click a card to target' : 'Hole Cards'}
      </span>
    </div>

    <!-- Vertical Divider -->
    <div class="hidden sm:block h-24 w-px bg-[#263042]"></div>

    <!-- Power-Up Slot -->
    <div class="flex flex-col items-center gap-1.5">
      {#if masked}
        <CardBack size={cardSize} powerUpStyle={true} label="{info.name} hidden power-up" />
      {:else if powerUp}
        <PowerUpCard
          {powerUp}
          size={cardSize}
          state={isPowerUpArmed
            ? 'armed'
            : canArmPowerUp
              ? 'ready'
              : phase === 'PreFlop'
                ? 'locked'
                : 'display'}
          onclick={() => gameStore.toggleArmPowerUp()}
        />
      {:else}
        <div
          class="aspect-[5/7] flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#263042] bg-[#0E1117]/60 text-center px-2 {cardSize === 'sm'
            ? 'w-[74px]'
            : cardSize === 'lg'
              ? 'w-[108px] sm:w-[122px]'
              : 'w-[94px] sm:w-[106px]'}"
        >
          <span class="text-xs font-display font-bold text-[#94A3B8]/60 uppercase">
            {playedPowerUp ? 'Used' : 'No Power-Up'}
          </span>
        </div>
      {/if}
      <span class="text-[10px] font-semibold tracking-widest text-[#94A3B8] uppercase">
        Power-Up
      </span>
    </div>
  </div>

  <!-- Action Bar or Waiting Message -->
  {#if showControls && isActive && !masked}
    <ActionBar me={info} opponent={opponentInfo} {hand} {isFlop} {compact} />
  {:else if !isActive}
    <div class="rounded-xl border border-[#263042]/70 bg-[#0E1117]/70 py-2.5 text-center text-xs font-medium text-[#94A3B8]">
      Waiting for <span class="font-bold text-[#22D3EE]">{opponentInfo.name}</span> to act...
    </div>
  {/if}
</section>
