<script lang="ts">
  import ActionFeedDrawer from './lib/components/drawers/ActionFeedDrawer.svelte';
  import DebugInspectorDrawer from './lib/components/drawers/DebugInspectorDrawer.svelte';
  import HelpModal from './lib/components/drawers/HelpModal.svelte';
  import SettingsDrawer from './lib/components/drawers/SettingsDrawer.svelte';
  import LobbyScreen from './lib/components/layout/LobbyScreen.svelte';
  import TopBar from './lib/components/layout/TopBar.svelte';
  import VictoryModal from './lib/components/layout/VictoryModal.svelte';
  import HotseatTable from './lib/components/table/HotseatTable.svelte';
  import SplitscreenTable from './lib/components/table/SplitscreenTable.svelte';
  import { getLegalActions, otherPlayer } from './lib/rules/poker';
  import { gameStore } from './lib/state/gameStore.svelte';
  import { settingsStore } from './lib/state/settingsStore.svelte';

  let helpOpen = $state(false);
  let settingsOpen = $state(false);
  let feedOpen = $state(false);
  let debugOpen = $state(false);

  const anyOverlayOpen = $derived(helpOpen || settingsOpen || feedOpen || debugOpen);

  function closeAllOverlays() {
    helpOpen = false;
    settingsOpen = false;
    feedOpen = false;
    debugOpen = false;
  }

  function handleKeydown(e: KeyboardEvent) {
    const target = e.target as HTMLElement | null;
    const isTyping =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable);

    // Esc always works
    if (e.key === 'Escape') {
      if (anyOverlayOpen) {
        e.preventDefault();
        closeAllOverlays();
      } else if (gameStore.armedPowerUp) {
        e.preventDefault();
        gameStore.clearPowerUpArm();
      }
      return;
    }

    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    // Help (?) and Settings (,)
    if (e.key === '?') {
      e.preventDefault();
      helpOpen = !helpOpen;
      if (helpOpen) {
        settingsOpen = false;
        feedOpen = false;
        debugOpen = false;
      }
      return;
    }
    if (e.key === ',') {
      e.preventDefault();
      settingsOpen = !settingsOpen;
      if (settingsOpen) {
        helpOpen = false;
        feedOpen = false;
        debugOpen = false;
      }
      return;
    }

    // Remaining shortcuts only apply on the Table when no modal/drawer is open
    if (gameStore.screen !== 'table' || anyOverlayOpen || !gameStore.views) return;

    const key = e.key.toLowerCase();

    if (key === 'm') {
      e.preventDefault();
      gameStore.setPlayMode(settingsStore.playMode === 'hotseat' ? 'splitscreen' : 'hotseat');
      return;
    }

    // Space / Enter progression
    if (e.key === ' ' || e.key === 'Enter') {
      if (gameStore.uiStage === 'hotseat_curtain') {
        e.preventDefault();
        gameStore.revealHotseatCurtain();
        return;
      }
      if (gameStore.uiStage === 'powerup_glimpse') {
        e.preventDefault();
        gameStore.dismissPowerUpGlimpse();
        return;
      }
      if (gameStore.uiStage === 'showdown_reveal') {
        e.preventDefault();
        gameStore.skipShowdownBeat();
        return;
      }
      if (gameStore.uiStage === 'fold_summary' || gameStore.uiStage === 'showdown_summary') {
        e.preventDefault();
        if (gameStore.views[0].game_winner !== null) {
          gameStore.openMatchVictory();
        } else {
          void gameStore.dealNextHand();
        }
        return;
      }
      return;
    }

    // Active turn controls
    if (gameStore.uiStage !== 'player_turn' || gameStore.busy) return;

    const activeId = gameStore.views[0].active_player;
    const oppId = otherPlayer(activeId);
    const legal = getLegalActions(
      gameStore.views[0].players[activeId],
      gameStore.views[0].players[oppId],
    );

    if (key === 'f') {
      e.preventDefault();
      void gameStore.submitAction('fold');
    } else if (key === 'c') {
      e.preventDefault();
      void gameStore.submitAction('check_or_call');
    } else if (key === '1' && legal.canBet1) {
      e.preventDefault();
      void gameStore.submitAction('bet', 1);
    } else if (key === '2' && legal.canBet2) {
      e.preventDefault();
      void gameStore.submitAction('bet', 2);
    } else if (key === 'p') {
      e.preventDefault();
      gameStore.toggleArmPowerUp();
    } else if (key === 'q' && gameStore.armedPowerUp) {
      e.preventDefault();
      gameStore.selectPowerUpCard(0);
    } else if (key === 'w' && gameStore.armedPowerUp) {
      e.preventDefault();
      gameStore.selectPowerUpCard(1);
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if gameStore.screen === 'lobby' || !gameStore.views}
  <LobbyScreen
    onOpenHelp={() => (helpOpen = true)}
    onOpenSettings={() => (settingsOpen = true)}
  />
{:else}
  <div class="carbon-table-bg flex min-h-screen flex-col">
    <TopBar
      onOpenHelp={() => (helpOpen = true)}
      onOpenSettings={() => (settingsOpen = true)}
      onOpenFeed={() => (feedOpen = true)}
      onOpenDebug={() => (debugOpen = true)}
    />

    <main class="flex flex-1 flex-col">
      {#if settingsStore.playMode === 'hotseat'}
        <HotseatTable view0={gameStore.views[0]} view1={gameStore.views[1]} />
      {:else}
        <SplitscreenTable view0={gameStore.views[0]} view1={gameStore.views[1]} />
      {/if}
    </main>

    {#if gameStore.uiStage === 'match_over'}
      <VictoryModal />
    {/if}
  </div>
{/if}

<!-- Global Drawers & Modals -->
<SettingsDrawer open={settingsOpen} onClose={() => (settingsOpen = false)} />
<HelpModal open={helpOpen} onClose={() => (helpOpen = false)} />
<ActionFeedDrawer open={feedOpen} onClose={() => (feedOpen = false)} />
<DebugInspectorDrawer open={debugOpen} onClose={() => (debugOpen = false)} />

<!-- Non-blocking Toast Stack -->
{#if gameStore.toasts.length > 0}
  <div
    class="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2"
    aria-live="polite"
  >
    {#each gameStore.toasts as toast (toast.id)}
      <div
        class="animate-modal-pop flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-xl {toast.kind === 'error'
          ? 'border-[#EF4444] bg-[#1C1116] text-[#F4F6FA]'
          : toast.kind === 'success'
            ? 'border-[#A3E635] bg-[#121D14] text-[#A3E635]'
            : 'border-[#22D3EE] bg-[#141923] text-[#22D3EE]'}"
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onclick={() => gameStore.dismissToast(toast.id)}
          aria-label="Dismiss notification"
          class="text-[#94A3B8] hover:text-[#F4F6FA]"
        >
          ×
        </button>
      </div>
    {/each}
  </div>
{/if}
