<script lang="ts">
  import type { PlayerViewResponse } from '../../api/types';
  import { gameStore } from '../../state/gameStore.svelte';
  import { settingsStore } from '../../state/settingsStore.svelte';
  import CommunityBoard from './CommunityBoard.svelte';
  import FoldSummary from './FoldSummary.svelte';
  import PlayerDock from './PlayerDock.svelte';
  import PotDisplay from './PotDisplay.svelte';
  import ShowdownBanner from './ShowdownBanner.svelte';

  interface Props {
    view0: PlayerViewResponse;
    view1: PlayerViewResponse;
  }

  let { view0, view1 }: Props = $props();

  const activeId = $derived(view0.active_player);
  const activeName = $derived(view0.players[activeId].name);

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

<div class="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-4 px-4 py-4">
  <!-- Shared Center Board Header -->
  <div class="flex flex-col items-center gap-3 rounded-2xl border border-[#263042]/80 bg-[#141923]/60 px-4 py-4">
    <PotDisplay
      pot={gameStore.uiStage === 'showdown_summary' && view0.last_showdown
        ? view0.last_showdown.pot
        : view0.pot}
      p0Bet={view0.players[0].current_bet}
      p1Bet={view0.players[1].current_bet}
      statusText={gameStore.uiStage === 'player_turn' ? `${activeName}'s Turn` : ''}
      compact={true}
    />
    <CommunityBoard cards={boardCards} {revealCount} size="md" />
  </div>

  <!-- Lower Stage: Showdown / Fold Summary OR Side-by-Side P1 | P2 Docks -->
  {#if gameStore.uiStage === 'fold_summary' && gameStore.foldSummary}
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
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
      <PlayerDock
        playerId={0}
        info={view0.players[0]}
        opponentInfo={view0.players[1]}
        hand={view0.your_hand}
        phase={view0.phase}
        isActive={activeId === 0}
        masked={activeId !== 0 && settingsStore.maskInactiveInSplitscreen}
        showControls={gameStore.uiStage === 'player_turn' && activeId === 0}
        compact={true}
        cardSize="md"
      />

      <PlayerDock
        playerId={1}
        info={view1.players[1]}
        opponentInfo={view1.players[0]}
        hand={view1.your_hand}
        phase={view1.phase}
        isActive={activeId === 1}
        masked={activeId !== 1 && settingsStore.maskInactiveInSplitscreen}
        showControls={gameStore.uiStage === 'player_turn' && activeId === 1}
        compact={true}
        cardSize="md"
      />
    </div>
  {/if}
</div>
