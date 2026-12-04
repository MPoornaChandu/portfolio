export const AI_TWIN_OPEN_EVENT = "portfolio:open-ai-twin";
export const AI_TWIN_DIALOG_ID = "ai-twin-chat";

export function openTwin() {
  window.dispatchEvent(new Event(AI_TWIN_OPEN_EVENT));
}
