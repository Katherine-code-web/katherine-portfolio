/**
 * Other parts of the page can open a Get to Know Me topic directly. They live in different components,
 * so the hero sends the question id through a tiny event and the chat answers it.
 */
const EVENT = "intro:ask";

export function askInChat(id: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: id }));
}

export function onAskInChat(handler: (id: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
