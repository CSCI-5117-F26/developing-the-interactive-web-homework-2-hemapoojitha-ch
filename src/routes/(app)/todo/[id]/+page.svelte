<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Edit Todo</title>
</svelte:head>

<h2>
	Todo
	{#if data.todo.done}<span class="badge">✔ Done</span>{/if}
</h2>

<form method="POST" action="?/save" use:enhance>
	<textarea name="text" rows="8" required value={data.todo.text}></textarea>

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

<p class="page-link"><a href="/todos">Back to my todos</a></p>
