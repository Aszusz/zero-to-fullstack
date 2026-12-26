import { Component, createRef, type ReactNode } from "react";

type ListProps<T> = {
  className?: string;
  emptyState?: ReactNode;
  getKey: (item: T) => string;
  items: readonly T[];
  renderItem: (item: T) => ReactNode;
};

type ListSnapshot = {
  positions: Map<string, number>;
  previousKeys: Set<string>;
};

class List<T> extends Component<ListProps<T>, {}, ListSnapshot> {
  private listRef = createRef<HTMLUListElement>();

  getSnapshotBeforeUpdate(previousProps: ListProps<T>): ListSnapshot | null {
    const previousKeys = previousProps.items.map(previousProps.getKey);
    const nextKeys = this.props.items.map(this.props.getKey);
    if (
      previousKeys.length === nextKeys.length &&
      previousKeys.every((key, index) => key === nextKeys[index])
    ) {
      return null;
    }

    const positions = new Map<string, number>();
    for (const item of this.listRef.current?.querySelectorAll<HTMLElement>(
      "[data-list-item-key]",
    ) ?? []) {
      const key = item.dataset.listItemKey;
      if (key) positions.set(key, item.getBoundingClientRect().top);
    }

    return { positions, previousKeys: new Set(previousKeys) };
  }

  componentDidUpdate(
    _previousProps: ListProps<T>,
    _previousState: {},
    snapshot?: ListSnapshot | null,
  ) {
    if (!snapshot || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const list = this.listRef.current;
    if (!list) return;

    const movingItems: HTMLElement[] = [];
    const enteringItems: HTMLElement[] = [];
    for (const item of list.querySelectorAll<HTMLElement>("[data-list-item-key]")) {
      const key = item.dataset.listItemKey;
      if (!key) continue;

      if (!snapshot.previousKeys.has(key)) {
        item.style.transition = "none";
        item.style.opacity = "0";
        item.style.transform = "translateY(-0.75rem)";
        enteringItems.push(item);
        continue;
      }

      const previousTop = snapshot.positions.get(key);
      if (previousTop === undefined) continue;

      const offset = previousTop - item.getBoundingClientRect().top;
      if (Math.abs(offset) < 1) continue;

      item.style.transition = "none";
      item.style.transform = `translateY(${offset}px)`;
      movingItems.push(item);
    }

    if (movingItems.length === 0 && enteringItems.length === 0) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        for (const item of [...movingItems, ...enteringItems]) {
          item.style.removeProperty("transition");
          item.style.removeProperty("transform");
          item.style.removeProperty("opacity");
        }
      });
    });
  }

  render() {
    const { className, emptyState, getKey, items, renderItem } = this.props;

    return (
      <ul className={className} ref={this.listRef}>
        {items.length > 0
          ? items.map((item) => {
              const key = getKey(item);
              return (
                <li
                  className="transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
                  data-list-item-key={key}
                  key={key}
                >
                  {renderItem(item)}
                </li>
              );
            })
          : emptyState}
      </ul>
    );
  }
}

export { List };
export type { ListProps };
