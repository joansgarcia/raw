<script lang="ts">
  interface Props {
    size?: 'bar' | 'hero'
    mark?: boolean
    class?: string
  }

  const { size = 'bar', mark = false, class: className }: Props = $props()
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox={mark ? '0 0 32 32' : '0 0 162 32'}
  fill="none"
  role="img"
  aria-label="raw"
  class={[
    'inline-block text-ink',
    mark ? 'aspect-square' : 'aspect-162/32',
    mark
      ? size === 'bar'
        ? 'h-10'
        : 'h-16'
      : size === 'bar'
        ? 'h-5.25'
        : 'h-10.5',
    className,
  ]}
>
  <g
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="square"
    stroke-linejoin="round"
  >
    <path d="M7 25V7h13v9H7M15 16l9 9M25 7v4" />
  </g>
  {#if !mark}
    <text
      x="42"
      y="24.5"
      fill="currentColor"
      font-family="'Helvetica Neue', 'Inter', Arial, sans-serif"
      font-size="23.5"
      font-weight="500"
      letter-spacing="0.02em"
    >
      raw
    </text>
  {/if}
</svg>
