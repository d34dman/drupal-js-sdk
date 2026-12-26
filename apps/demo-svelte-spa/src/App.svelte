<script lang="ts">
  import { DrupalError, DrupalSDK, type MenuItem } from "drupal-js-sdk";
  import MenuTree from "./MenuTree.svelte";

  const sdk = new DrupalSDK({ baseURL: import.meta.env.VITE_DRUPAL_BASE_URL });

  let isLoggedIn = $state<boolean>();
  let name = $state("");
  let pass = $state("");
  let menuName = $state("main");
  let menu = $state<MenuItem[]>([]);
  let path = $state("/jsonapi");
  let answer = $state("");
  let error = $state("");

  /** Runs an action and shows its error. */
  const run = async (action: () => Promise<void>) => {
    error = "";
    try {
      await action();
    } catch (reason) {
      error =
        reason instanceof DrupalError ? `${reason.message} (${reason.status})` : String(reason);
    }
  };

  const login = async () => {
    await sdk.auth.login(name, pass);
    isLoggedIn = true;
    pass = "";
  };
  const logout = async () => {
    await sdk.auth.logout();
    isLoggedIn = false;
  };
  const loadMenu = async () => {
    menu = await sdk.menu.getMenu(menuName);
  };
  const send = async () => {
    answer = JSON.stringify(await sdk.request(path), null, 2);
  };

  run(async () => {
    isLoggedIn = await sdk.auth.isLoggedIn();
  });
</script>

{#snippet form(action: () => Promise<void>, content: import("svelte").Snippet)}
  <form
    onsubmit={(event) => {
      event.preventDefault();
      run(action);
    }}
  >
    {@render content()}
  </form>
{/snippet}

<main>
  <h1>drupal-js-sdk</h1>
  {#if error}<p role="alert">{error}</p>{/if}

  <section>
    <h2>Session</h2>
    {#if isLoggedIn}
      <p>You are logged in. <button onclick={() => run(logout)}>Log out</button></p>
    {:else if isLoggedIn === false}
      {#snippet loginFields()}
        <label>Name <input bind:value={name} autocomplete="username" required /></label>
        <label>
          Password
          <input type="password" bind:value={pass} autocomplete="current-password" required />
        </label>
        <button>Log in</button>
      {/snippet}
      {@render form(login, loginFields)}
    {/if}
  </section>

  <section>
    <h2>Menu</h2>
    {#snippet menuFields()}
      <label>Menu <input bind:value={menuName} required /></label>
      <button>Load</button>
    {/snippet}
    {@render form(loadMenu, menuFields)}
    <MenuTree items={menu} />
  </section>

  <section>
    <h2>Request</h2>
    {#snippet requestFields()}
      <label>Path <input bind:value={path} required /></label>
      <button>Send</button>
    {/snippet}
    {@render form(send, requestFields)}
    {#if answer}<pre>{answer}</pre>{/if}
  </section>
</main>

<style>
  main {
    max-width: 45rem;
    margin: 2rem auto;
    padding: 0 1rem;
    font-family: system-ui, sans-serif;
    line-height: 1.5;
  }
  form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: end;
  }
  label {
    display: grid;
  }
  input,
  button {
    font: inherit;
    padding: 0.35rem 0.6rem;
  }
  [role="alert"] {
    padding: 0.5rem 0.75rem;
    border-left: 4px solid #c00;
    background: #fee;
    color: #600;
    white-space: pre-line;
  }
  pre {
    max-height: 25rem;
    overflow: auto;
    padding: 0.75rem;
    background: #f4f4f4;
    color: #222;
  }
</style>
