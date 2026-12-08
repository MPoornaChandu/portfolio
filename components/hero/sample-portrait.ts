const luminance = (red: number, green: number, blue: number) => Math.round(0.2126 * red + 0.7152 * green + 0.0722 * blue);

export function samplePortrait(image: HTMLImageElement, count: number, colorImage?: HTMLImageElement) {
  const height = count > 8_000 ? 400 : 160;
  const aspect = 1192 / 1449;
  const width = Math.round(height * aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  let colorData: Uint8ClampedArray | undefined;
  if (colorImage) {
    context.clearRect(0, 0, width, height);
    context.drawImage(colorImage, 0, 0, width, height);
    colorData = context.getImageData(0, 0, width, height).data;
  }
  const cumulative = new Float32Array(width * height);
  let total = 0;

  for (let pixel = 0; pixel < cumulative.length; pixel++) {
    const offset = pixel * 4;
    const alpha = data[offset + 3] / 255;
    if (alpha >= 0.15) {
      const value = luminance(data[offset], data[offset + 1], data[offset + 2]) / 255;
      total += alpha * (0.42 + 0.58 * value);
    }
    cumulative[pixel] = total;
  }
  if (!total) return null;

  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const signals = new Float32Array(count * 2);
  const colors = new Uint8Array(count * 4);
  let pixel = 0;

  for (let index = 0; index < count; index++) {
    // One draw from each interval keeps the portrait evenly sampled without a pixel sort.
    const sample = (index + Math.random()) * total / count;
    while (pixel < cumulative.length - 1 && cumulative[pixel] <= sample) pixel++;

    const offset = pixel * 4;
    const value = luminance(data[offset], data[offset + 1], data[offset + 2]);
    const at = index * 3;
    positions[at] = (pixel % width + Math.random() - width / 2) / height;
    positions[at + 1] = 0.5 - (Math.floor(pixel / width) + Math.random()) / height;
    scatter[at] = Math.random() * 2 - 1;
    scatter[at + 1] = Math.random() * 2 - 1;
    scatter[at + 2] = Math.random();
    signals[index * 2] = value / 255;
    signals[index * 2 + 1] = data[offset + 3] / 255;
    if (colorData) {
      const colorAt = index * 4;
      colors[colorAt] = colorData[offset];
      colors[colorAt + 1] = colorData[offset + 1];
      colors[colorAt + 2] = colorData[offset + 2];
      colors[colorAt + 3] = colorData[offset + 3];
    }
  }

  return { positions, scatter, signals, colors, aspect };
}
