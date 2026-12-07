const ACTIVATION_WIDTH = 14;
export const MAX_ACTIVATIONS = 100;

export function activationError(node, diagramType) {
  if (node.activations === undefined) return '';
  if (diagramType !== 'SEQUENCE' || !['actor', 'lifeline'].includes(node.type))
    return 'Смуги активації доступні лише для учасника діаграми послідовності.';
  if (!Array.isArray(node.activations) || node.activations.length > MAX_ACTIVATIONS)
    return 'Активації мають бути списком не більш ніж зі 100 інтервалів.';
  for (const interval of node.activations) {
    if (
      !interval ||
      typeof interval !== 'object' ||
      Array.isArray(interval) ||
      ![interval.startStep, interval.endStep].every(
        (value) => Number.isInteger(value) && value >= 1 && value <= 999,
      ) ||
      interval.startStep > interval.endStep
    )
      return 'Початок і завершення активації – цілі кроки 1–999; завершення не може передувати початку.';
  }
  const ordered = activationIntervals(node);
  const stack = [];
  for (const interval of ordered) {
    while (stack.length && interval.startStep > stack.at(-1).endStep) stack.pop();
    const parent = stack.at(-1);
    if (parent && (interval.startStep <= parent.startStep || interval.endStep >= parent.endStep))
      return 'Активації можуть бути окремими або строго вкладеними: вкладена починається пізніше й завершується раніше. Часткові перетини не дозволені.';
    stack.push(interval);
  }
  return '';
}

const ACTIVATION_OFFSET = ACTIVATION_WIDTH / 2;

const activationIntervals = (node) =>
  [...(node.activations || [])].sort((a, b) => a.startStep - b.startStep || b.endStep - a.endStep);
function activationDepthAt(node, step) {
  return (
    (node.activations || []).filter(
      (interval) => step >= interval.startStep && step <= interval.endStep,
    ).length - 1
  );
}
export function activationEdge(node, step, side) {
  const depth = activationDepthAt(node, step);
  return depth < 0 ? 0 : depth * ACTIVATION_OFFSET + (side * ACTIVATION_WIDTH) / 2;
}

export function activationRects(node, sequenceBase) {
  return activationIntervals(node).map((interval) => ({
    x:
      Math.max(80, node.width) / 2 -
      ACTIVATION_WIDTH / 2 +
      (node.activations || []).filter(
        (parent) => parent.startStep < interval.startStep && parent.endStep > interval.endStep,
      ).length *
        ACTIVATION_OFFSET,
    y: sequenceBase + interval.startStep * 40 - node.y - 10,
    width: ACTIVATION_WIDTH,
    height: (interval.endStep - interval.startStep) * 40 + 20,
  }));
}

export const activationBottom = (node, sequenceBase) =>
  Math.max(0, ...activationRects(node, sequenceBase).map((rect) => rect.y + rect.height + 20));
