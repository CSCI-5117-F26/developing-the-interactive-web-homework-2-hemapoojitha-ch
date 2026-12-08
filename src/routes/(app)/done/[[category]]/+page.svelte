<script>
	import { enhance } from '$app/forms';

	let { data } = $props();

	// cat id -> name for each row
	let catNames = $derived(Object.fromEntries(data.categories.map((c) => [c.id, c.name])));

	// delete and cancel
	/** @param {{ cancel: () => void }} opts */
	function confirmDelete({ cancel }) {
		if (!confirm('Delete this task?')) cancel();
	}
</script>

<svelte:head>
	<title>Completed Tasks{data.category ? ` - ${data.category.name}` : ''}</title>
</svelte:head>

<!-- cat name in the heading -->
{#if data.category}
	<p class="sub-title">Completed Tasks</p>
	<h2 class="cat-title">{data.category.name} <span class="count">{data.todos.length}</span></h2>
{:else}
	<h2>Completed Tasks <span class="count">{data.todos.length}</span></h2>
{/if}

<!-- categories as pills -->
<div class="categories">
	<a href="/done" class="pill" class:active={!data.category}>All</a>
	{#each data.categories as cat (cat.id)}
		<a href="/done/{cat.id}" class="pill" class:active={data.category?.id === cat.id} title={cat.name}>{cat.name}</a>
	{/each}
</div>

{#if data.todos.length === 0}
	<div class="empty">
		<div class="empty-icon">☑</div>
		<p class="empty-title">No completed tasks yet</p>
	</div>
{:else}
	<ul class="list done">
		{#each data.todos as todo (todo.id)}
			<li>
				<span class="check">✔</span>
				<a href="/todo/{todo.id}" class="preview">{todo.text}</a>
				<!-- category tag -->
				{#if !data.category && todo.categoryId && catNames[todo.categoryId]}
					<span class="tag" title={catNames[todo.categoryId]}>{catNames[todo.categoryId]}</span>
				{/if}
				<!-- undo button --> 
				<form method="POST" action="?/undo" use:enhance>
					<input type="hidden" name="id" value={todo.id} />
					<button type="submit" class="undo" title="Mark as not done">Undo</button>
				</form>
				<!-- delete button -->
				<form method="POST" action="?/delete" use:enhance={confirmDelete}>
					<input type="hidden" name="id" value={todo.id} />
					<button type="submit" class="undo delete" title="Delete task">Delete</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}

<!-- back to the same category -->
<p class="page-link">
	<a href={data.category ? `/todos/${data.category.id}` : '/todos'}>Back to my todos</a>
</p>
