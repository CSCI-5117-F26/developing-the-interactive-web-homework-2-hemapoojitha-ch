<script>
	import { enhance } from '$app/forms';

	let { data } = $props();
</script>

<svelte:head>
	<title>Completed Tasks</title>
</svelte:head>

<h2>Completed Tasks <span class="count">{data.todos.length}</span></h2>

{#if data.todos.length === 0}
	<div class="empty">
	<!-- ☑ from namecheap.com -->
		<div class="empty-icon">☑</div>
		<p class="empty-title">No completed tasks yet</p>
	</div>
{:else}
	<ul class="list done">
		{#each data.todos as todo (todo.id)}
			<li>
				<span class="check">✔</span>
				<a href="/todo/{todo.id}" class="preview">{todo.text}</a>
				<!-- undo button -> mark as not done --> 
				<form method="POST" action="?/undo" use:enhance>
					<input type="hidden" name="id" value={todo.id} />
					<button type="submit" class="undo" title="Mark as not done">Undo</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}

<p class="page-link"><a href="/todos">Back to my todos</a></p>
