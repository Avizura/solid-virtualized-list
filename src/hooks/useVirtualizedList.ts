import { createMemo, createSignal, type Accessor } from "solid-js";

interface UseVirtualizedListProps {
  itemCount: Accessor<number>;
  itemHeight: number;
  containerHeight: number;
  scrollTop: Accessor<number>;
  overscan?: number;
}

interface VirtualItem {
  index: Accessor<number>;
  start: Accessor<number>;
}

interface VirtualItemInternal extends VirtualItem {
  setIndex: (value: number) => void;
  setStart: (value: number) => void;
}

interface VirtualizedListResult {
  virtualItems: Accessor<VirtualItem[]>;
  totalHeight: Accessor<number>;
}

function createVirtualItemsPool(size: number): VirtualItemInternal[] {
  const pool: VirtualItemInternal[] = [];
  for (let i = 0; i < size; i++) {
    const [index, setIndex] = createSignal(-1);
    const [start, setStart] = createSignal(0);
    pool.push({
      index,
      start,
      setIndex,
      setStart,
    });
  }
  return pool;
}

function getItemsForRange(
  virtualItemsPool: VirtualItemInternal[],
  startIndex: number,
  endIndex: number,
  itemHeight: number
): VirtualItemInternal[] {
  const reusedDataIndexesToPoolItem = new Map<number, VirtualItemInternal>();

  const availablePoolItems: VirtualItemInternal[] = [];

  virtualItemsPool.forEach((poolItem) => {
    const itemIndex = poolItem.index();
    if (itemIndex >= startIndex && itemIndex <= endIndex) {
      reusedDataIndexesToPoolItem.set(itemIndex, poolItem);
    } else {
      availablePoolItems.push(poolItem);
    }
  });

  const newItems: VirtualItemInternal[] = [];

  for (let dataIndex = startIndex; dataIndex <= endIndex; dataIndex++) {
    let poolItem: VirtualItemInternal;

    if (reusedDataIndexesToPoolItem.has(dataIndex)) {
      poolItem = reusedDataIndexesToPoolItem.get(dataIndex)!;
    } else {
      poolItem = availablePoolItems.shift() as VirtualItemInternal;
      poolItem.setIndex(dataIndex);
      poolItem.setStart(dataIndex * itemHeight);
    }

    newItems.push(poolItem);
  }

  return newItems;
}

export function useVirtualizedList({
  itemCount,
  itemHeight,
  containerHeight,
  scrollTop,
  overscan = 10,
}: UseVirtualizedListProps): VirtualizedListResult {
  const totalHeight = () => itemCount() * itemHeight;
  const visibleRows = Math.ceil(containerHeight / itemHeight);
  const maxRows = visibleRows + overscan * 2 + 1;
  const virtualItemsPool = createVirtualItemsPool(maxRows);

  const virtualItems = createMemo(() => {
    const scroll = scrollTop();

    const startIndex = Math.max(0, Math.floor(scroll / itemHeight) - overscan);
    const endIndex = Math.min(
      itemCount() - 1,
      Math.ceil((scroll + containerHeight) / itemHeight) + overscan - 1
    );

    const items = getItemsForRange(
      virtualItemsPool,
      startIndex,
      endIndex,
      itemHeight
    );

    return items;
  });

  return {
    virtualItems,
    totalHeight,
  };
}
