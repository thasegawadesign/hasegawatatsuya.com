let card: HTMLElement | null = null;

export function registerBlurredBackdrop(element: HTMLElement, backdropLayer: HTMLElement) {
  const style = getComputedStyle(backdropLayer);
  const filter = style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter");
  if (!filter.includes("blur")) return () => {};
  card = element;
  return () => {
    if (card === element) card = null;
  };
}

export function getBlurredBackdropRect() {
  return card?.isConnected ? card.getBoundingClientRect() : null;
}
