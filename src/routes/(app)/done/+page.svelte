<script>
	let { data } = $props();
</script>

<svelte:head>
	<title>Done Todos</title>
</svelte:head>

<h2>Done Todos</h2>

{#if data.todos.length === 0}
	<p class="empty">You haven't finished anything yet.</p>
{:else}
	<ul class="list done">
		{#each data.todos as todo (todo.id)}
			<li>
				<span class="check">✔</span>
				<a href="/todo/{todo.id}" class="preview">{todo.text}</a>
			</li>
		{/each}
	</ul>
{/if}

<p><a href="/todos">← Back to my todos</a></p>
