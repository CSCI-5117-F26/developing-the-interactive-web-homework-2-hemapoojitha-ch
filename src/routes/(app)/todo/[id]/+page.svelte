<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Edit Todo</title>
</svelte:head>

<h2>{data.todo.done ? 'Done Todo' : 'Todo'}</h2>

<form method="POST" action="?/save" use:enhance>
	<textarea name="text" rows="8" required value={data.todo.text}></textarea>

	<div class="buttons">
		<button type="submit">Save</button>
		{#if !data.todo.done}
			<button type="submit" formaction="?/done">Mark as done</button>
		{/if}
	</div>
</form>

{#if form?.saved}
	<p class="saved">Saved!</p>
{/if}
{#if form?.error}
	<p class="error">{form.error}</p>
{/if}

<p><a href="/todos">← Back to my todos</a></p>
