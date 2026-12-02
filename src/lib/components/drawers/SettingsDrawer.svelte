<script lang="ts">
  import { gameStore } from '../../state/gameStore.svelte';
  import { settingsStore } from '../../state/settingsStore.svelte';

  interface Props {
    open: boolean;
    onClose: () => void;
  }

  let { open, onClose }: Props = $props();

  let apiInput = $state(settingsStore.apiBaseUrl);
  let testingConn = $state(false);
  let connMsg = $state<string | null>(null);
  let connOk = $state<boolean | null>(null);

  $effect(() => {
    if (open) {
      apiInput = settingsStore.apiBaseUrl;
    }
  });

  async function handleTestConnection() {
    settingsStore.update({ apiBaseUrl: apiInput.trim() || '/api' });
    testingConn = true;
    connMsg = null;
    const ok = await gameStore.checkBackendHealth();
    testingConn = false;
    connOk = ok;
    connMsg = ok
      ? `Connected (${gameStore.backendLatencyMs ?? 0}ms)`
      : 'Unreachable — check FastAPI server';
  }

  function handleResetApi() {
    settingsStore.resetApiBaseUrl();
    apiInput = settingsStore.apiBaseUrl;
    connMsg = null;
    connOk = null;
  }
</script>

{#if open}
  <div class="fixed inset-0 z-40 flex justify-end bg-[#090C11]/70 backdrop-blur-[2px]">
    <!-- Backdrop -->
    <button
      type="button"
      aria-label="Close Settings"
      onclick={onClose}
      class="flex-1 cursor-default"
    ></button>

    <!-- Slide-over Drawer -->
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-heading"
      class="animate-drawer-in flex h-full w-full max-w-sm flex-col border-l border-[#263042] bg-[#141923] shadow-2xl"
    >
      <div class="flex items-center justify-between border-b border-[#263042] px-5 py-4">
        <h2 id="settings-heading" class="font-display text-lg font-bold tracking-wider text-[#F4F6FA] uppercase">
          ⚙ Settings
        </h2>
        <button
          type="button"
          onclick={onClose}
          aria-label="Close Settings"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-[#263042] text-[#94A3B8] hover:border-[#22D3EE] hover:text-[#F4F6FA]"
        >
          ×
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
        <!-- Section 1: Play Mode & Privacy -->
        <section class="flex flex-col gap-3">
          <h3 class="text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
            Play Mode & Privacy
          </h3>

          <div class="flex items-center justify-between gap-2 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
            <div>
              <div class="text-sm font-semibold text-[#F4F6FA]">View Mode</div>
              <div class="text-xs text-[#94A3B8]">Switch live mid-match</div>
            </div>
            <div class="flex rounded-lg border border-[#263042] bg-[#090C11] p-0.5">
              <button
                type="button"
                onclick={() => gameStore.setPlayMode('hotseat')}
                class="rounded-md px-2.5 py-1 text-xs font-bold {settingsStore.playMode === 'hotseat'
                  ? 'bg-[#22D3EE] text-[#090C11]'
                  : 'text-[#94A3B8] hover:text-[#F4F6FA]'}"
              >
                Hotseat
              </button>
              <button
                type="button"
                onclick={() => gameStore.setPlayMode('splitscreen')}
                class="rounded-md px-2.5 py-1 text-xs font-bold {settingsStore.playMode === 'splitscreen'
                  ? 'bg-[#22D3EE] text-[#090C11]'
                  : 'text-[#94A3B8] hover:text-[#F4F6FA]'}"
              >
                Split
              </button>
            </div>
          </div>

          <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
            <div>
              <div class="text-sm font-semibold text-[#F4F6FA]">Mask Inactive Hand</div>
              <div class="text-xs text-[#94A3B8]">Hide waiting player's cards in Splitscreen</div>
            </div>
            <input
              type="checkbox"
              checked={settingsStore.maskInactiveInSplitscreen}
              onchange={(e) =>
                settingsStore.update({ maskInactiveInSplitscreen: e.currentTarget.checked })}
              class="h-4 w-4 accent-[#22D3EE]"
            />
          </label>

          <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
            <div>
              <div class="text-sm font-semibold text-[#F4F6FA]">Post-Power-Up Glimpse</div>
              <div class="text-xs text-[#94A3B8]">Show mutated cards before passing in Hotseat</div>
            </div>
            <input
              type="checkbox"
              checked={settingsStore.postPowerUpGlimpse}
              onchange={(e) =>
                settingsStore.update({ postPowerUpGlimpse: e.currentTarget.checked })}
              class="h-4 w-4 accent-[#A3E635]"
            />
          </label>
        </section>

        <!-- Section 2: Audio Controls -->
        <section class="flex flex-col gap-3">
          <h3 class="text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
            Web Audio SFX
          </h3>

          <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
            <div>
              <div class="text-sm font-semibold text-[#F4F6FA]">Sound Effects</div>
              <div class="text-xs text-[#94A3B8]">4 lightweight synthesized tabletop cues</div>
            </div>
            <input
              type="checkbox"
              checked={!settingsStore.sfxMuted}
              onchange={(e) => settingsStore.update({ sfxMuted: !e.currentTarget.checked })}
              class="h-4 w-4 accent-[#22D3EE]"
            />
          </label>

          <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3 flex flex-col gap-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-[#F4F6FA]">Master Volume</span>
              <span class="font-mono-tabular text-[#22D3EE]">
                {Math.round(settingsStore.sfxVolume * 100)}%
              </span>
            </div>
            <div class="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(settingsStore.sfxVolume * 100)}
                oninput={(e) =>
                  settingsStore.update({ sfxVolume: Number(e.currentTarget.value) / 100 })}
                class="flex-1 accent-[#22D3EE]"
              />
              <button
                type="button"
                onclick={() => gameStore.sfx('powerUpChime')}
                class="rounded-lg border border-[#A3E635]/60 bg-[#A3E635]/15 px-2.5 py-1 text-xs font-bold text-[#A3E635] hover:bg-[#A3E635] hover:text-[#090C11]"
              >
                Test
              </button>
            </div>
          </div>
        </section>

        <!-- Section 3: Developer & Connection -->
        <section class="flex flex-col gap-3">
          <h3 class="text-xs font-bold tracking-widest text-[#22D3EE] uppercase">
            Developer & Connection
          </h3>

          <div class="rounded-xl border border-[#263042] bg-[#0E1117] p-3 flex flex-col gap-2">
            <label for="api-url-input" class="text-xs font-semibold text-[#F4F6FA]">
              API Base URL
            </label>
            <input
              id="api-url-input"
              type="text"
              bind:value={apiInput}
              onblur={() => settingsStore.update({ apiBaseUrl: apiInput.trim() || '/api' })}
              class="rounded-lg border border-[#263042] bg-[#090C11] px-2.5 py-1.5 font-mono-tabular text-xs text-[#F4F6FA] focus:border-[#22D3EE] focus:outline-none"
            />
            <div class="flex items-center gap-2">
              <button
                type="button"
                disabled={testingConn}
                onclick={handleTestConnection}
                class="rounded-lg border border-[#22D3EE]/60 bg-[#22D3EE]/15 px-2.5 py-1 text-xs font-bold text-[#22D3EE] hover:bg-[#22D3EE] hover:text-[#090C11]"
              >
                {testingConn ? 'Testing...' : 'Test Connection'}
              </button>
              <button
                type="button"
                onclick={handleResetApi}
                class="rounded-lg border border-[#263042] px-2.5 py-1 text-xs font-semibold text-[#94A3B8] hover:text-[#F4F6FA]"
              >
                Reset
              </button>
            </div>
            {#if connMsg}
              <div class="text-xs font-semibold {connOk ? 'text-[#A3E635]' : 'text-[#EF4444]'}">
                {connMsg}
              </div>
            {/if}
          </div>

          <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#263042] bg-[#0E1117] p-3">
            <div>
              <div class="text-sm font-semibold text-[#F4F6FA]">Debug State Inspector</div>
              <div class="text-xs text-[#94A3B8]">Shows {'{}'} raw Rust state drawer in Top Bar</div>
            </div>
            <input
              type="checkbox"
              checked={settingsStore.debugInspectorEnabled}
              onchange={(e) =>
                settingsStore.update({ debugInspectorEnabled: e.currentTarget.checked })}
              class="h-4 w-4 accent-[#A3E635]"
            />
          </label>
        </section>
      </div>
    </div>
  </div>
{/if}
