<script lang="ts">
  interface Props {
    size?: 'xs' | 'sm' | 'md' | 'lg';
    label?: string;
    subtle?: boolean;
    powerUpStyle?: boolean;
  }

  let {
    size = 'md',
    label = 'Hidden card',
    subtle = false,
    powerUpStyle = false,
  }: Props = $props();

  let imgFailed = $state(false);

  const sizeClass: Record<NonNullable<Props['size']>, string> = {
    xs: 'w-10 rounded-md',
    sm: 'w-14 rounded-lg',
    md: 'w-[86px] sm:w-[96px] rounded-xl',
    lg: 'w-[100px] sm:w-[116px] rounded-xl',
  };
</script>

<div
  class="relative aspect-[5/7] overflow-hidden select-none border-2 shadow-lg transition-transform duration-150 {sizeClass[size]} {powerUpStyle
    ? 'border-[#A3E635]/60 bg-[#0E1117]'
    : 'border-[#263042] bg-[#0E1117]'} {subtle ? 'opacity-70' : ''}"
  aria-label={label}
  role="img"
>
  {#if !imgFailed && !powerUpStyle}
    <img
      src="/assets/card-back.png"
      alt={label}
      class="h-full w-full object-cover"
      onerror={() => (imgFailed = true)}
    />
  {:else}
    <!-- Carbon Voltage Circuit-Etched SVG Card Back Fallback -->
    <svg viewBox="0 0 100 140" class="h-full w-full" aria-hidden="true">
      <rect width="100" height="140" fill="#0E1117" />
      <rect
        x="5"
        y="5"
        width="90"
        height="130"
        rx="6"
        fill="none"
        stroke={powerUpStyle ? '#A3E635' : '#22D3EE'}
        stroke-width="2"
        stroke-opacity="0.7"
      />
      <rect
        x="10"
        y="10"
        width="80"
        height="120"
        rx="4"
        fill="none"
        stroke="#A3E635"
        stroke-width="1"
        stroke-opacity="0.45"
        stroke-dasharray="4 3"
      />
      <!-- Circuit traces -->
      <path
        d="M15 24 H32 L40 34 M85 24 H68 L60 34 M15 116 H32 L40 106 M85 116 H68 L60 106 M20 70 H34 M80 70 H66"
        fill="none"
        stroke={powerUpStyle ? '#A3E635' : '#22D3EE'}
        stroke-width="1.5"
        stroke-opacity="0.55"
        stroke-linecap="round"
      />
      <circle cx="15" cy="24" r="2" fill="#A3E635" />
      <circle cx="85" cy="24" r="2" fill="#A3E635" />
      <circle cx="15" cy="116" r="2" fill="#22D3EE" />
      <circle cx="85" cy="116" r="2" fill="#22D3EE" />
      <!-- Central Emblem -->
      {#if powerUpStyle}
        <polygon
          points="54,44 36,74 49,74 44,96 66,64 52,64"
          fill="#A3E635"
          stroke="#090C11"
          stroke-width="2"
        />
      {:else}
        <path
          d="M50 42 C50 42 30 60 30 74 C30 83 37 88 44 85 C46 84 48 82 49 80 L46 95 H54 L51 80 C52 82 54 84 56 85 C63 88 70 83 70 74 C70 60 50 42 50 42 Z"
          fill="#19202E"
          stroke="#22D3EE"
          stroke-width="2.2"
        />
        <polygon
          points="53,54 43,71 50,71 47,83 58,66 51,66"
          fill="#A3E635"
        />
      {/if}
    </svg>
  {/if}
</div>
