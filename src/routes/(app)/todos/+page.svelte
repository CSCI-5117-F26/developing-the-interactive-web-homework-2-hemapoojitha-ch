<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>My Todos</title>
</svelte:head>

<h2>My Todos <span class="count">{data.todos.length}</span></h2>

<form method="POST" action="?/create" use:enhance class="add">
	<input type="text" name="text" placeholder="What do you need to do?" required />
	<button type="submit">Add</button>
</form>
{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

{#if data.todos.length === 0}
	<div class="empty">
	<!-- ☑ from namecheap.com -->
		<div class="empty-icon">☑</div>
		<p class="empty-title">All caught up!</p>
	</div>
{:else}
	<ul class="list">
		{#each data.todos as todo (todo.id)}
			<li>
				<form method="POST" action="?/done" use:enhance>
					<input type="hidden" name="id" value={todo.id} />
					<input
						type="checkbox"
						title="Mark as done"
						onchange={(e) => e.currentTarget.form?.requestSubmit()}
					/>
				</form>
				<a href="/todo/{todo.id}" class="preview">{todo.text}</a>
			</li>
		{/each}
	</ul>
{/if}

<p class="page-link"><a href="/done">See completed tasks</a></p>
