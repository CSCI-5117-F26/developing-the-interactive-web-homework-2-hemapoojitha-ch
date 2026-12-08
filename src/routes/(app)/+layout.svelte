<script>
	import { authClient } from '#lib/auth-client.js';
	import { goto, invalidateAll } from '$app/navigation';
	import { page } from '$app/state';

	let { data, children } = $props();

	async function logout() {
		await authClient.signOut();
		await invalidateAll();
		goto('/');
	}
</script>

<header class="topbar">
	<nav>
		<span class="logo">CheckIt</span>
		<a href="/todos" class:active={page.url.pathname.startsWith('/todos')}>Todos</a>
		<a href="/done" class:active={page.url.pathname.startsWith('/done')}>Done</a>
		<span class="user">{data.user.name ?? data.user.email}</span>
		<button class="logout" onclick={logout}>Log out</button>
	</nav>
</header>

<main class="card">
	{@render children()}
</main>
