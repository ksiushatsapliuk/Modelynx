export function keyboardMove(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return null;
  const directions = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const direction = directions[event.key];
  if (!direction) return null;
  const distance = event.shiftKey ? 10 : 1;
  return { dx: direction[0] * distance, dy: direction[1] * distance };
}
