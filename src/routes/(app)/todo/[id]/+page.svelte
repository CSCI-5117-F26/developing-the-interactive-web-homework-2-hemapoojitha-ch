<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();

	let cat = $derived(data.todo.categoryId);
	let todosLink = $derived(cat ? `/todos/${cat}` : '/todos');
</script>

<svelte:head>
	<title>Edit Todo</title>
</svelte:head>

<h2>
	Todo
	{#if data.todo.done}<span class="badge">✔ Done</span>{/if}
</h2>

<form
	method="POST"
	action="?/save"
	use:enhance={() => {
		return ({ update }) => update({ reset: false });
	}}
>
	<textarea name="text" rows="8" maxlength="5000" required value={data.todo.text}></textarea>

	<!-- category dropdown -->
	<label class="cat-select">
		Category
		<select name="category" value={data.todo.categoryId ?? ''}>
			<option value="">No category</option>
			{#each data.categories as cat (cat.id)}
				<option value={cat.id}>{cat.name}</option>
			{/each}
		</select>
	</label>

	<div class="buttons">
		<button type="submit">Save</button>
		{#if data.todo.done}
			<button type="submit" formaction="?/notDone" class="secondary">Mark as not done</button>
		{:else}
			<button type="submit" formaction="?/done" class="secondary">Mark as done</button>
		{/if}

		{#if form?.saved}
			<span class="saved">✓ Saved</span>
		{/if}
	</div>
</form>

{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<p class="page-link"><a href={todosLink}>Back to my todos</a></p>
