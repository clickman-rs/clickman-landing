<script lang="ts">
  import { onDestroy } from 'svelte';
  import { ClickmanWorkspace, type ClickmanRoute } from '@clickman/dashboard';
  import '@clickman/dashboard/styles.css';
  import { createDemoClient, demoProjectId } from '../lib/demo';
  let route = $state<ClickmanRoute>({ projectId: demoProjectId, section: 'overview' });
  const client = createDemoClient();
  onDestroy(() => client.dispose());
</script>

<ClickmanWorkspace
  {client}
  {route}
  onnavigate={(next) => {
    route = next;
  }}
/>
