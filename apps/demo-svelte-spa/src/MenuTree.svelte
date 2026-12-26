<script lang="ts">
  import type { MenuItem } from "drupal-js-sdk";
  import MenuTree from "./MenuTree.svelte";

  let { items }: { items: MenuItem[] } = $props();
</script>

{#if items.length > 0}
  <ul>
    {#each items as item (item.id)}
      <li><a href={item.href}>{item.name}</a><MenuTree items={item.items} /></li>
    {/each}
  </ul>
{/if}
