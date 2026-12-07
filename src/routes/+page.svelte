<script>
	import { authClient } from '#lib/auth-client.js';

	let loading = $state(false);

	async function login() {
		loading = true;
		await authClient.signIn.social({ provider: 'github', callbackURL: '/todos' });
	}
</script>

<svelte:head>
	<title>#To-Do App</title>
</svelte:head>

<main>
	<h1>#To-Do App</h1>
	<p>Keeps track of everything you need to get done!!</p>
	<button onclick={login} disabled={loading}>
		{loading ? 'Redirecting…' : 'Sign in with GitHub'}
	</button>
</main>
