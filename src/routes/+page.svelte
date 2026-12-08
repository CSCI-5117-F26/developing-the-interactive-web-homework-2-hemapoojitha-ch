<script>
	import { authClient } from '#lib/auth-client.js';

	let loading = $state(false);

	async function login() {
		loading = true;
		await authClient.signIn.social({ provider: 'github', callbackURL: '/todos' });
	}
</script>

<svelte:head>
	<title>CheckIt</title>
</svelte:head>

<main class="card splash">
	<h1>CheckIt</h1>
	<p>Keeps track of everything you need to get done!!</p>
	<button onclick={login} disabled={loading}>
		{loading ? 'Redirecting…' : 'Sign in with GitHub'}
	</button>
</main>
