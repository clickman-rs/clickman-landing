<script lang="ts">
  import { onMount } from 'svelte';
  import { onboarding } from '../content/onboarding';

  type Profile = 'exploring' | 'activated' | 'unsubscribed';
  const profiles: { value: Profile; label: string }[] = [
    { value: 'exploring', label: 'No project yet' },
    { value: 'activated', label: 'Created a project on day 2' },
    { value: 'unsubscribed', label: 'Unsubscribed on day 2' },
  ];
  type Step = (typeof onboarding)[number];
  let selected = $state<Step>(onboarding[1]);
  let profile = $state<Profile>('exploring');
  let ready = $state(false);

  function skipReason(step: Step, recipient: Profile) {
    if (step.channel === 'Email' && recipient === 'unsubscribed')
      return 'This person has unsubscribed from the onboarding email stream.';
    if (step.onlyBeforeFirstProject && recipient === 'activated')
      return 'This person already created a project on day 2.';
    return '';
  }
  let skipped = $derived(skipReason(selected, profile));

  onMount(() => {
    const query = new URLSearchParams(location.search);
    selected = onboarding.find((step) => step.key === query.get('step')) ?? selected;
    profile = profiles.find((item) => item.value === query.get('profile'))?.value ?? profile;
    ready = true;
  });

  function show(step: Step, recipient: Profile) {
    selected = step;
    profile = recipient;
    const url = new URL(location.href);
    url.searchParams.set('step', step.key);
    url.searchParams.set('profile', recipient);
    url.hash = 'campaign';
    history.replaceState(history.state, '', url);
  }
</script>

<section class="tour" id="campaign" aria-labelledby="tour-heading">
  <div class="tour-bar">
    <h2 id="tour-heading">New user onboarding</h2>
    <label
      >Example recipient
      <select
        disabled={!ready}
        value={profile}
        onchange={(event) => show(selected, event.currentTarget.value as Profile)}
      >
        {#each profiles as item}<option value={item.value}>{item.label}</option>{/each}
      </select>
    </label>
  </div>
  <div class="tour-grid">
    <div class="steps" role="group" aria-label="Campaign steps">
      {#each onboarding as step}
        <button
          type="button"
          disabled={!ready}
          aria-pressed={selected.key === step.key}
          onclick={() => show(step, profile)}
        >
          <span class="when">{step.day}</span>
          <span class="step-copy">
            <strong>{step.title}</strong>
            <small
              >{#if skipReason(step, profile)}<span class="skipped-channel"
                  >{step.channel} ·
                </span>Skipped{:else}{step.channel}{/if}</small
            >
          </span>
          <span class="arrow" aria-hidden="true">→</span>
        </button>
      {/each}
    </div>
    <div
      class="inspect"
      role="region"
      aria-label="Selected step"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="inspect-head">
        <span>{selected.day} · {selected.channel}</span>
        <span class:skipped={Boolean(skipped)} class="outcome"
          >{skipped ? 'Skipped' : 'Would send'}</span
        >
      </div>
      {#if skipped}
        <div class="skip-note">
          <h3>Skip this email</h3>
          <p>{skipped}</p>
        </div>
      {:else}
        <div class:app={selected.channel === 'In-app'} class="message">
          <div class="message-type">
            {selected.channel === 'In-app' ? 'In-app message' : 'Email preview'}
          </div>
          <h3>{selected.subject}</h3>
          <p>{selected.message}</p>
        </div>
      {/if}
    </div>
  </div>
</section>

<style>
  .tour {
    overflow: hidden;
    border: 1px solid #d9d4eb;
    border-radius: 14px;
    background: #fff;
  }
  .tour-bar {
    padding: 21px 25px;
    background: #efedf9;
    border-bottom: 1px solid #d9d4eb;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  h2 {
    margin: 0;
    font-size: clamp(22px, 2.8vw, 31px);
  }
  label {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 7px 12px;
    font-size: 13px;
    color: #48445a;
  }
  select {
    padding: 8px 10px;
    border: 1px solid #bdb6d3;
    border-radius: 5px;
    background: white;
    color: var(--color-ink);
    font-size: 14px;
  }
  .tour-grid {
    display: grid;
    grid-template-columns: minmax(235px, 0.85fr) minmax(0, 1.15fr);
  }
  .steps {
    padding: 14px;
    border-right: 1px solid #dfdbea;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  button {
    display: grid;
    grid-template-columns: 62px minmax(0, 1fr) 15px;
    gap: 12px;
    align-items: center;
    text-align: left;
    padding: 12px;
    min-height: 60px;
    color: var(--color-ink);
    background: transparent;
    border-radius: 6px;
    cursor: pointer;
  }
  button:hover {
    background: #f4f2fb;
  }
  button[aria-pressed='true'] {
    box-shadow: inset 3px 0 var(--color-brand);
    background: #eae6ff;
    color: #302578;
  }
  .when,
  .inspect-head,
  .message-type {
    font:
      12px/1.35 ui-monospace,
      'SFMono-Regular',
      Consolas,
      monospace;
  }
  .step-copy {
    display: grid;
    gap: 3px;
  }
  .step-copy strong {
    font-size: 15px;
    line-height: 1.35;
  }
  .step-copy small {
    color: #615d70;
    font-size: 12px;
  }
  .arrow {
    opacity: 0;
  }
  button[aria-pressed='true'] .arrow {
    opacity: 1;
  }
  .inspect {
    padding: clamp(18px, 3vw, 39px);
    background: #f8f7fb;
  }
  .inspect-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
    color: #534c65;
  }
  .outcome {
    display: inline-flex;
    padding: 4px 9px;
    border-radius: 4px;
    font: 600 12px/1.4 var(--font-sans);
    color: #365239;
    background: #dfeed8;
  }
  .outcome.skipped {
    color: #715222;
    background: #f9ebcf;
  }
  .message,
  .skip-note {
    padding: clamp(18px, 2.4vw, 28px);
    border-radius: 8px;
    border: 1px solid #dfdbe9;
    background: white;
  }
  .message.app {
    border-top: 3px solid var(--color-brand);
  }
  .message-type {
    margin-bottom: 12px;
    color: var(--color-brand);
  }
  h3 {
    margin: 0 0 9px;
    font-size: clamp(20px, 2.2vw, 26px);
    line-height: 1.22;
    letter-spacing: -0.035em;
  }
  p {
    margin: 0;
    color: #565266;
    font-size: 15px;
  }
  .skip-note {
    border-style: dashed;
  }
  @media (max-width: 720px) {
    .tour-bar {
      align-items: flex-start;
      flex-direction: column;
      padding: 18px;
    }
    .tour-grid {
      grid-template-columns: 1fr;
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 3px;
      border-right: 0;
      border-bottom: 1px solid #dfdbea;
      padding: 8px;
    }
    button {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      gap: 3px;
      padding: 8px 2px;
      min-height: 48px;
    }
    .step-copy strong {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    button[aria-pressed='true'] {
      box-shadow: inset 0 -2px var(--color-brand);
    }
    .skipped-channel {
      display: none;
    }
    .step-copy small {
      font-size: 11px;
    }
    .arrow {
      display: none;
    }
    .inspect {
      min-height: 208px;
    }
  }
</style>
