<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();

	let catNames = $derived(Object.fromEntries(data.categories.map((c) => [c.id, c.name])));

	// deleting a category
	/** @param {{ cancel: () => void }} opts */
	function confirmDeleteCategory({ cancel }) {
		if (!confirm('Delete this category? Its todos will stay.')) cancel();
	}
</script>

<svelte:head>
	<title>My Todos{data.category ? ` - ${data.category.name}` : ''}</title>
</svelte:head>

<!-- cat name in the heading -->
{#if data.category}
	<p class="sub-title">My Todos</p>
	<h2 class="cat-title">{data.category.name} <span class="count">{data.todos.length}</span></h2>
{:else}
	<h2>My Todos <span class="count">{data.todos.length}</span></h2>
{/if}

<!-- categories as pills -->
<div class="categories">
	<a href="/todos" class="pill" class:active={!data.category}>All</a>
	{#each data.categories as cat (cat.id)}
		<span class="pill" class:active={data.category?.id === cat.id}>
			<a href="/todos/{cat.id}" title={cat.name}>{cat.name}</a>
			<form method="POST" action="?/deleteCategory" use:enhance={confirmDeleteCategory}>
				<input type="hidden" name="id" value={cat.id} />
				<button type="submit" class="x" title="Delete category">×</button>
			</form>
		</span>
	{/each}

	<!-- add a category -->
	<!-- redirect -->
	<form
		method="POST"
		action="?/createCategory"
		class="new-cat"
		use:enhance={({ formElement }) => async ({ result, update }) => {
			if (result.type === 'redirect') formElement.reset();
			await update();
		}}
	>
		<input type="text" name="name" placeholder="New category" maxlength="50" required />
		<button type="submit" title="Add category">+</button>
	</form>
</div>
{#if form?.categoryError}
	<p class="error">{form.categoryError}</p>
{/if}

<form method="POST" action="?/create" use:enhance class="add">
	<!-- autofocus -->
	<!-- svelte-ignore a11y_autofocus -->
	<input autofocus type="text" name="text" placeholder="What do you need to do?" maxlength="5000" required />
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
				<!-- category tag -->
				{#if !data.category && todo.categoryId && catNames[todo.categoryId]}
					<span class="tag" title={catNames[todo.categoryId]}>{catNames[todo.categoryId]}</span>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<!-- completed tasks -->
<p class="page-link">
	<a href={data.category ? `/done/${data.category.id}` : '/done'}>See completed tasks</a>
</p>
