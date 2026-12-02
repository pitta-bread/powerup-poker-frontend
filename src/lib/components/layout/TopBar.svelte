<script lang="ts">
  import { gameStore } from '../../state/gameStore.svelte';
  import { historyStore } from '../../state/historyStore.svelte';
  import { settingsStore } from '../../state/settingsStore.svelte';

  interface Props {
    onOpenHelp: () => void;
    onOpenSettings: () => void;
    onOpenFeed: () => void;
    onOpenDebug: () => void;
  }

  let { onOpenHelp, onOpenSettings, onOpenFeed, onOpenDebug }: Props = $props();

  let confirmLeave = $state(false);
  let logoImgFailed = $state(false);

  const view0 = $derived(gameStore.views?.[0] ?? null);

  const phaseLabel = $derived.by(() => {
    if (!view0) return '';
    if (gameStore.uiStage === 'showdown_reveal' || gameStore.uiStage === 'showdown_summary') {
      return 'SHOWDOWN';
    }
    if (gameStore.uiStage === 'fold_summary') return 'HAND OVER';
    if (gameStore.uiStage === 'match_over') return 'MATCH OVER';
    switch (view0.phase) {
      case 'PreFlop':
        return 'PRE-FLOP';
      case 'Flop':
        return 'FLOP ⚡';
      case 'Showdown':
        return 'SHOWDOWN';
      default:
        return 'READY';
    }
  });

  function handleLogoClick() {
    if (confirmLeave) {
      confirmLeave = false;
      gameStore.returnToLobby();
    } else {
      confirmLeave = true;
      window.setTimeout(() => {
        confirmLeave = false;
      }, 3000);
    }
  }
</script>

<header class="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#263042] bg-[#141923]/95 px-4 backdrop-blur">
  <!-- Left: Brand + Round/Phase badge -->
  <div class="flex items-center gap-3 min-w-0">
    <button
      type="button"
      onclick={handleLogoClick}
      title={confirmLeave ? 'Click again to return to Lobby' : 'Return to Lobby'}
      class="group flex items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[#1C2333] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
    >
      {#if !logoImgFailed}
        <img
          src="/assets/logo.png"
          alt="PowerUp Poker"
          class="h-7 w-auto rounded object-contain"
          onerror={() => (logoImgFailed = true)}
        />
      {:else}
        <span class="font-display text-base font-bold italic tracking-wider">
          <span class="text-[#F4F6FA]">POWER</span><span class="text-[#EF4444]">UP</span>
          <span class="text-[#22D3EE] ml-1">POKER</span>
        </span>
      {/if}
      {#if confirmLeave}
        <span class="rounded bg-[#EF4444]/20 border border-[#EF4444]/50 px-1.5 py-0.5 text-[10px] font-bold text-[#EF4444] uppercase">
          Leave?
        </span>
      {/if}
    </button>

    {#if view0}
      <div class="hidden sm:flex items-center gap-2 rounded-full border border-[#263042] bg-[#0E1117] px-3 py-1 text-xs font-semibold tracking-wider">
        <span class="font-mono-tabular text-[#94A3B8]">ROUND {view0.round}</span>
        <span class="text-[#263042]">•</span>
        <span
          class="font-display font-bold uppercase {view0.phase === 'Flop'
            ? 'text-[#A3E635]'
            : gameStore.uiStage === 'showdown_reveal' || gameStore.uiStage === 'showdown_summary'
              ? 'text-[#FACC15]'
              : 'text-[#22D3EE]'}"
        >
          {phaseLabel}
        </span>
      </div>
    {/if}
  </div>

  <!-- Center: Live Hotseat <-> Splitscreen Switcher -->
  <div
    class="flex items-center rounded-lg border border-[#263042] bg-[#090C11] p-0.5"
    role="group"
    aria-label="Play mode switcher"
  >
    <button
      type="button"
      onclick={() => gameStore.setPlayMode('hotseat')}
      class="rounded-md px-3 py-1 text-xs font-bold tracking-wide transition-all {settingsStore.playMode === 'hotseat'
        ? 'bg-[#22D3EE] text-[#090C11] shadow'
        : 'text-[#94A3B8] hover:text-[#F4F6FA]'}"
      title="Hotseat mode (M)"
    >
      Hotseat
    </button>
    <button
      type="button"
      onclick={() => gameStore.setPlayMode('splitscreen')}
      class="rounded-md px-3 py-1 text-xs font-bold tracking-wide transition-all {settingsStore.playMode === 'splitscreen'
        ? 'bg-[#22D3EE] text-[#090C11] shadow'
        : 'text-[#94A3B8] hover:text-[#F4F6FA]'}"
      title="Splitscreen mode (M)"
    >
      Splitscreen
    </button>
  </div>

  <!-- Right: Utility Icons -->
  <div class="flex items-center gap-1.5">
    <button
      type="button"
      onclick={onOpenFeed}
      title="Action Feed"
      aria-label="Open Action Feed"
      class="relative flex h-9 items-center gap-1.5 rounded-lg border border-[#263042] bg-[#1C2333] px-2.5 text-xs font-semibold text-[#F4F6FA] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h10" />
      </svg>
      <span class="hidden md:inline">Log</span>
      {#if historyStore.unreadCount > 0}
        <span class="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#22D3EE] px-1 text-[10px] font-bold text-[#090C11] font-mono-tabular">
          {historyStore.unreadCount > 99 ? '99+' : historyStore.unreadCount}
        </span>
      {/if}
    </button>

    <button
      type="button"
      onclick={onOpenHelp}
      title="Rules & Help (?)"
      aria-label="Open Help and Rules"
      class="flex h-9 w-9 items-center justify-center rounded-lg border border-[#263042] bg-[#1C2333] font-display text-sm font-bold text-[#F4F6FA] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
    >
      ?
    </button>

    <button
      type="button"
      onclick={onOpenSettings}
      title="Settings (,)"
      aria-label="Open Settings"
      class="flex h-9 w-9 items-center justify-center rounded-lg border border-[#263042] bg-[#1C2333] text-[#F4F6FA] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3" />
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        />
      </svg>
    </button>

    {#if settingsStore.debugInspectorEnabled}
      <button
        type="button"
        onclick={onOpenDebug}
        title="Debug State Inspector"
        aria-label="Open Debug State Inspector"
        class="flex h-9 items-center justify-center rounded-lg border border-[#A3E635]/50 bg-[#1C2333] px-2.5 font-mono-tabular text-xs font-bold text-[#A3E635] transition-colors hover:bg-[#A3E635]/15"
      >
        {'{}'}
      </button>
    {/if}
  </div>
</header>
