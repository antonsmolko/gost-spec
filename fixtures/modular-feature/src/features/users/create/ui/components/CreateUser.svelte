<script lang="ts">
  import { useStore } from '../../../../../store/index.ts';
  import { createPresenter } from './create.presenter.ts';

  const store = useStore();
  const view = $derived(createPresenter({ input: store.state['users-create'] }));
  const submit = (event: SubmitEvent) => {
    event.preventDefault();

    void store.dispatch('registration/SubmitAction');
  };
</script>

<form onsubmit={submit}>
  <label
    >Name <input
      value={view.name}
      disabled={view.disabled}
      oninput={(event) =>
        void store.dispatch('registration/NameChangedAction', {
          name: event.currentTarget.value,
        })}
    /></label
  >
  <button type="submit" disabled={view.disabled}>{view.button}</button>
</form>
<p data-testid="name-error">{view.nameError}</p>
<p data-testid="form-error">{view.formError}</p>
{#if view.failed}<p role="alert">{view.error}</p>{/if}
