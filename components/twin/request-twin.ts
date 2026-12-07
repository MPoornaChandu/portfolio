type StreamEvent = { text: string } | { error: string };

export const maxTwinQuestionLength = 500;
const connectionError = "Couldn’t reach the AI twin. Please try again.";

class TwinRequestError extends Error {}

export async function requestTwin(message: string, signal: AbortSignal, onText?: (answer: string) => void) {
  try {
    const response = await fetch("/api/twin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
      signal,
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => null);
      throw new TwinRequestError(typeof failure?.error === "string" ? failure.error : connectionError);
    }
    if (!response.body) throw new Error("Missing response stream");

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    let answer = "";

    function accept(line: string) {
      if (!line.trim()) return;
      const event: StreamEvent = JSON.parse(line);
      if ("error" in event) throw new TwinRequestError(event.error);
      if (typeof event.text !== "string") throw new Error("Invalid response event");
      answer += event.text;
      onText?.(answer);
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          accept(buffer);
          return answer;
        }
        const lines = (buffer + value).split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) accept(line);
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (signal.aborted || error instanceof TwinRequestError) throw error;
    throw new TwinRequestError(connectionError);
  }
}

export function twinErrorMessage(error: unknown) {
  return error instanceof TwinRequestError ? error.message : connectionError;
}
