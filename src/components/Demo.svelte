<script lang="ts">
  import { onDestroy } from 'svelte';
  import { ClickmanWorkspace, clickmanSections, type ClickmanRoute } from '@clickman/dashboard';
  import '@clickman/dashboard/styles.css';
  import { createDemoClient, demoProjectId } from '../lib/demo';
  function currentRoute(): ClickmanRoute {
    const report = new URL(location.href).searchParams.get('report');
    const section = clickmanSections.find((key) => key === report && key !== 'settings');
    return { projectId: demoProjectId, section: section ?? 'overview' };
  }
  let route = $state<ClickmanRoute>(currentRoute());
  const client = createDemoClient();
  onDestroy(() => client.dispose());

  function navigate(next: ClickmanRoute) {
    if (next.section === route.section) return;
    const url = new URL(location.href);
    url.searchParams.set('report', next.section);
    url.hash = 'analytics';
    history.pushState(null, '', url);
    route = next;
  }
</script>

<svelte:window onpopstate={() => (route = currentRoute())} />
<ClickmanWorkspace {client} {route} onnavigate={navigate} />
