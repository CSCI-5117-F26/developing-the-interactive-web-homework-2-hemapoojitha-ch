<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Page not found' : 'Error'}</title>
</svelte:head>

<main class="card error-page">
	{#if page.status === 404}
		<h1>404</h1>
		<p>Oops, that page doesn't exist.</p>
	{:else}
		<h1>{page.status}</h1>
		<p>{page.error?.message ?? 'Something went wrong.'}</p>
	{/if}

	<a href="/todos">Go to my todos</a>
</main>
