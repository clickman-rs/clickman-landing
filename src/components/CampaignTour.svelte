<script lang="ts">
  import { onMount } from 'svelte';
  import { examples, type CampaignExample, type ExampleStep } from '../content/demo-campaigns';

  type Profile = 'exploring' | 'activated' | 'unsubscribed';
  const profiles: { value: Profile; label: string }[] = [
    { value: 'exploring', label: 'No project yet' },
    { value: 'activated', label: 'Created a project on day 2' },
    { value: 'unsubscribed', label: 'Unsubscribed on day 2' },
  ];
  let example = $state<CampaignExample>(examples[0]);
  let selected = $state<ExampleStep>(examples[0].steps[0]);
  let profile = $state<Profile>('exploring');
  let recorded = $state<string[]>([]);
  let ready = $state(false);

  function skipReason(step: ExampleStep) {
    if (example.key !== 'onboarding') return '';
    if (step.channel === 'Email' && profile === 'unsubscribed')
      return 'This person has unsubscribed from the Product updates email stream.';
    if (step.onlyBeforeFirstProject && profile === 'activated')
      return 'This person already created a project on day 2.';
    return '';
  }
  let skipped = $derived(skipReason(selected));
  let waiting = $derived(selected.trigger !== 'entry' && !recorded.includes(selected.trigger));

  function readLocation() {
    const query = new URLSearchParams(location.search);
    example =
      examples.find((item) => item.steps.some((step) => step.key === query.get('step'))) ??
      examples[0];
    selected = example.steps.find((step) => step.key === query.get('step')) ?? example.steps[0];
    profile = profiles.find((item) => item.value === query.get('profile'))?.value ?? 'exploring';
    recorded = (query.get('events') ?? '')
      .split(',')
      .filter((name) =>
        examples.some((item) =>
          item.steps.some((step) => step.trigger !== 'entry' && step.trigger === name),
        ),
      );
  }
  onMount(() => {
    readLocation();
    ready = true;
  });

  function updateLocation() {
    const url = new URL(location.href);
    url.searchParams.set('step', selected.key);
    if (example.key === 'onboarding') url.searchParams.set('profile', profile);
    else url.searchParams.delete('profile');
    if (recorded.length) url.searchParams.set('events', recorded.join(','));
    else url.searchParams.delete('events');
    url.hash = 'campaign';
    history.replaceState(history.state, '', url);
  }

  function chooseCampaign(key: string) {
    example = examples.find((item) => item.key === key) ?? examples[0];
    selected = example.steps[0];
    updateLocation();
  }
  function showStep(step: ExampleStep) {
    selected = step;
    updateLocation();
  }
  function recordEvent() {
    if (!waiting) return;
    recorded = [...recorded, selected.trigger];
    updateLocation();
  }
</script>

<svelte:window onpopstate={readLocation} />
<section class="tour" id="campaign" aria-labelledby="tour-heading">
  <div class="tour-bar">
    <div>
      <h2 id="tour-heading">{example.name}</h2>
      <p class="entry">Example account enrolled on <code>{example.entryEvent}</code>.</p>
    </div>
    <div class="controls">
      <label
        >Example campaign
        <select
          disabled={!ready}
          value={example.key}
          onchange={(event) => chooseCampaign(event.currentTarget.value)}
        >
          {#each examples as item}<option value={item.key}>{item.timing} · {item.name}</option
            >{/each}
        </select>
      </label>
      {#if example.key === 'onboarding'}
        <label
          >Example recipient
          <select
            disabled={!ready}
            value={profile}
            onchange={(event) => {
              profile = event.currentTarget.value as Profile;
              updateLocation();
            }}
          >
            {#each profiles as item}<option value={item.value}>{item.label}</option>{/each}
          </select>
        </label>
      {/if}
    </div>
  </div>
  <div class="tour-grid">
    <div
      class="steps"
      role="group"
      aria-label="Campaign steps"
      style={`--steps: ${example.steps.length}`}
    >
      {#each example.steps as step}
        <button
          type="button"
          disabled={!ready}
          aria-pressed={selected.key === step.key}
          onclick={() => showStep(step)}
        >
          <span class="when">{step.moment}</span>
          <span class="step-copy"
            ><strong>{step.title}</strong><small>
              {#if skipReason(step)}<span class="skipped-channel"
                  >{step.channel} ·
                </span>Skipped{:else}{step.channel}{/if}
            </small></span
          >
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
        <span
          >{selected.trigger === 'entry' ? selected.moment : selected.trigger} · {selected.channel}</span
        >
        <span class:skipped={Boolean(skipped) || waiting} class="outcome"
          >{waiting ? 'Waiting for event' : skipped ? 'Skipped' : 'Would send'}</span
        >
      </div>
      {#if waiting}
        <div class="skip-note">
          <h3>Waiting for {selected.trigger}</h3>
          <p>This step runs when the app records that event for the enrolled account.</p>
          <button class="record" type="button" onclick={recordEvent}
            >Record {selected.trigger}</button
          >
        </div>
      {:else if skipped}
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
        {#if selected.trigger !== 'entry'}
          <button
            class="reset"
            type="button"
            onclick={() => {
              recorded = recorded.filter((name) => name !== selected.trigger);
              updateLocation();
            }}>Reset event</button
          >
        {/if}
      {/if}
    </div>
  </div>
</section>

<style>
  .controls {
    display: grid;
    gap: 9px;
  }
  .controls select {
    max-width: 100%;
    min-width: 0;
  }
  .entry {
    margin: 8px 0 0;
    font-size: 13px;
  }
  .record,
  .reset {
    margin-top: 15px;
    font-size: 14px;
    cursor: pointer;
  }
  .record {
    padding: 8px 12px;
    background: var(--color-brand);
    color: white;
    border-radius: 5px;
    overflow-wrap: anywhere;
  }
  .reset {
    color: var(--color-brand);
    text-decoration: underline;
  }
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
  .steps button {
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
  .steps button:hover {
    background: #f4f2fb;
  }
  .steps button[aria-pressed='true'] {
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
  .steps button[aria-pressed='true'] .arrow {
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
      grid-template-columns: repeat(var(--steps), minmax(0, 1fr));
      gap: 3px;
      border-right: 0;
      border-bottom: 1px solid #dfdbea;
      padding: 8px;
    }
    .steps button {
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
    .steps button[aria-pressed='true'] {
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
