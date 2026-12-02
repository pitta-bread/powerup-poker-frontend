<script lang="ts">
  import type { PlayerViewResponse } from '../../api/types';
  import { formatWireAction, otherPlayer } from '../../rules/poker';
  import { gameStore } from '../../state/gameStore.svelte';
  import CardBack from '../cards/CardBack.svelte';
  import CommunityBoard from './CommunityBoard.svelte';
  import FoldSummary from './FoldSummary.svelte';
  import PlayerDock from './PlayerDock.svelte';
  import PotDisplay from './PotDisplay.svelte';
  import PowerUpGlimpse from './PowerUpGlimpse.svelte';
  import PrivacyCurtain from './PrivacyCurtain.svelte';
  import ShowdownBanner from './ShowdownBanner.svelte';

  interface Props {
    view0: PlayerViewResponse;
    view1: PlayerViewResponse;
  }

  let { view0, view1 }: Props = $props();

  const activeId = $derived(view0.active_player);
  const oppId = $derived(otherPlayer(activeId));
  const activeView = $derived(activeId === 0 ? view0 : view1);
  const activeInfo = $derived(view0.players[activeId]);
  const oppInfo = $derived(view0.players[oppId]);

  const boardCards = $derived.by(() => {
    if (gameStore.uiStage === 'showdown_summary' && view0.last_showdown) {
      return view0.last_showdown.community_cards;
    }
    return view0.community_cards;
  });

  const revealCount = $derived(
    gameStore.uiStage === 'showdown_reveal' ? gameStore.showdownRevealedCount : 5,
  );
</script>

<div class="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-4 px-4 py-4">
  <!-- Compact Opponent Bar (visible during active play / curtain / glimpse) -->
  {#if gameStore.uiStage !== 'showdown_reveal' && gameStore.uiStage !== 'showdown_summary'}
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#263042] bg-[#141923]/90 px-4 py-2.5">
      <div class="flex items-center gap-3 min-w-0">
        <span class="rounded-md bg-[#1C2333] px-2 py-0.5 font-display text-xs font-bold text-[#94A3B8] uppercase">
          Opponent
        </span>
        <span class="truncate font-display text-base font-bold text-[#F4F6FA] uppercase">
          {oppInfo.name}
        </span>
        <span class="font-mono-tabular text-xs font-bold text-[#FACC15]">
          ● {oppInfo.chips} chips
        </span>
        {#if oppInfo.current_bet > 0}
          <span class="rounded bg-[#22D3EE]/15 px-2 py-0.5 font-mono-tabular text-xs font-bold text-[#22D3EE]">
            Bet: {oppInfo.current_bet}
          </span>
        {/if}
        {#if oppInfo.last_action}
          <span class="hidden sm:inline text-xs text-[#94A3B8]">
            Last: <strong class="text-[#F4F6FA]">{formatWireAction(oppInfo.last_action)}</strong>
          </span>
        {/if}
      </div>

      <div class="flex items-center gap-1.5">
        <CardBack size="xs" label="{oppInfo.name} hidden card 1" subtle={true} />
        <CardBack size="xs" label="{oppInfo.name} hidden card 2" subtle={true} />
        <CardBack size="xs" powerUpStyle={true} label="{oppInfo.name} hidden power-up" subtle={true} />
      </div>
    </div>
  {/if}

  <!-- Center Tabletop: Pot + Community Board -->
  <div class="flex flex-col items-center justify-center gap-4 py-3">
    <PotDisplay
      pot={gameStore.uiStage === 'showdown_summary' && view0.last_showdown
        ? view0.last_showdown.pot
        : view0.pot}
      p0Bet={view0.players[0].current_bet}
      p1Bet={view0.players[1].current_bet}
      statusText={gameStore.uiStage === 'player_turn' || gameStore.uiStage === 'hotseat_curtain'
        ? `Turn: ${activeInfo.name}`
        : ''}
    />

    <CommunityBoard cards={boardCards} {revealCount} size="lg" />
  </div>

  <!-- Bottom Active Dock / Overlay Stage -->
  <div>
    {#if gameStore.uiStage === 'hotseat_curtain'}
      <PrivacyCurtain
        nextPlayerName={activeInfo.name}
        recap={gameStore.curtainRecap}
        onReveal={() => gameStore.revealHotseatCurtain()}
      />
    {:else if gameStore.uiStage === 'powerup_glimpse' && gameStore.powerUpGlimpse}
      <PowerUpGlimpse
        glimpse={gameStore.powerUpGlimpse}
        onContinue={() => gameStore.dismissPowerUpGlimpse()}
      />
    {:else if gameStore.uiStage === 'fold_summary' && gameStore.foldSummary}
      <FoldSummary
        summary={gameStore.foldSummary}
        gameWinner={view0.game_winner}
        busy={gameStore.busy}
        onDealNext={() => gameStore.dealNextHand()}
        onViewVictory={() => gameStore.openMatchVictory()}
      />
    {:else if gameStore.uiStage === 'showdown_reveal' || gameStore.uiStage === 'showdown_summary'}
      <ShowdownBanner {view0} {view1} />
    {:else}
      <PlayerDock
        playerId={activeId}
        info={activeInfo}
        opponentInfo={oppInfo}
        hand={activeView.your_hand}
        phase={activeView.phase}
        isActive={true}
        showControls={gameStore.uiStage === 'player_turn'}
        cardSize="lg"
      />
    {/if}
  </div>
</div>
