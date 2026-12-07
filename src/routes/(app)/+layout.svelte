<script>
	import { authClient } from '#lib/auth-client.js';
	import { goto, invalidateAll } from '$app/navigation';

	let { data, children } = $props();

	async function logout() {
		await authClient.signOut();
		await invalidateAll();
		goto('/');
	}
</script>

<nav>
	<strong>#To-Do App</strong>
	<a href="/todos">Todos</a>
	<a href="/done">Done</a>
	<span>{data.user.name ?? data.user.email}</span>
	<button onclick={logout}>Log out</button>
</nav>

{@render children()}
