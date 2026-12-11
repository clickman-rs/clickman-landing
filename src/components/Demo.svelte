<script lang="ts">
  import { onDestroy } from 'svelte';
  import { ClickmanWorkspace, parseClickmanRoute, type ClickmanRoute } from '@clickman/dashboard';
  import '@clickman/dashboard/styles.css';
  import { createDemoClient, demoProjectId } from '../lib/demo';
  function currentRoute(): ClickmanRoute {
    const query = new URL(location.href).searchParams;
    const parts = [demoProjectId, query.get('report') || 'overview'];
    if (query.has('edit')) parts.push('edit', query.get('edit')!);
    else if (query.has('new')) parts.push('new');
    return parseClickmanRoute(parts) ?? { projectId: demoProjectId, section: 'overview' };
  }
  let route = $state<ClickmanRoute>(currentRoute());
  const client = createDemoClient();
  onDestroy(() => client.dispose());

  function navigate(next: ClickmanRoute) {
    const url = new URL(location.href);
    url.searchParams.set('report', next.section);
    url.searchParams.delete('edit');
    url.searchParams.delete('new');
    if (next.editor === 'new') url.searchParams.set('new', '1');
    else if (next.editor) url.searchParams.set('edit', next.editor.id);
    url.hash = 'analytics';
    if (url.href !== location.href) history.pushState(null, '', url);
    route = next;
  }
</script>

<svelte:window onpopstate={() => (route = currentRoute())} />
<ClickmanWorkspace {client} {route} onnavigate={navigate} />
