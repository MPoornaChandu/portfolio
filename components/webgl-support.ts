let supported: boolean | undefined;

export function supportsWebGL() {
  if (supported !== undefined) return supported;
  const context = document.createElement("canvas").getContext("webgl2");
  supported = context !== null;
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return supported;
}
