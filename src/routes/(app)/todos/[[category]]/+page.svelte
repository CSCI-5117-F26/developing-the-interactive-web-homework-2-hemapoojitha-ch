<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>My Todos</title>
</svelte:head>

<!-- shows category name -->
<h2>
	My Todos{#if data.category} / {data.category.name}{/if}
	<span class="count">{data.todos.length}</span>
</h2>

<!-- categories as pills -->
<div class="categories">
	<a href="/todos" class="pill" class:active={!data.category}>All</a>
	{#each data.categories as cat (cat.id)}
		<span class="pill" class:active={data.category?.id === cat.id}>
			<a href="/todos/{cat.id}">{cat.name}</a>
			<form method="POST" action="?/deleteCategory" use:enhance>
				<input type="hidden" name="id" value={cat.id} />
				<button type="submit" class="x" title="Delete category">×</button>
			</form>
		</span>
	{/each}

	<!-- add a category -->
	<form method="POST" action="?/createCategory" use:enhance class="new-cat">
		<input type="text" name="name" placeholder="New category" maxlength="50" required />
		<button type="submit" title="Add category">+</button>
	</form>
</div>
{#if form?.categoryError}
	<p class="error">{form.categoryError}</p>
{/if}

<form method="POST" action="?/create" use:enhance class="add">
	<input type="text" name="text" placeholder="What do you need to do?" required />
	<button type="submit">Add</button>
</form>
{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

{#if data.todos.length === 0}
	<div class="empty">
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
