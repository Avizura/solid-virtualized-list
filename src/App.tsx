import "./App.css";
import { For, createSignal, createMemo, createEffect, on } from "solid-js";
import { useSearchParams } from "@solidjs/router";
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
  TableBody,
  TableCell,
} from "./components/ui/table";
import { Input } from "./components/ui/input";
import { Select } from "./components/ui/select";
import { useVirtualizedList } from "./hooks/useVirtualizedList";
import { useDebounce } from "./hooks/useDebounce";
import data from "../data.json";

interface Item {
  id: number;
  name: string;
  price: number;
  updatedAt: string;
}

interface SelectOption {
  value: string;
  label: string;
}

const CONTAINER_HEIGHT = 600;
const ROW_HEIGHT = 53;

const sortFunctions = {
  name: (a: Item, b: Item, order: string) =>
    order === "asc"
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name),

  price: (a: Item, b: Item, order: string) =>
    order === "asc" ? a.price - b.price : b.price - a.price,

  updatedAt: (a: Item, b: Item, order: string) => {
    const timeA = new Date(a.updatedAt).getTime();
    const timeB = new Date(b.updatedAt).getTime();
    return order === "asc" ? timeA - timeB : timeB - timeA;
  },
};

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [scrollTop, setScrollTop] = createSignal(0);

  const searchQuery = () => (searchParams.search as string) || "";
  const setSearchQuery = useDebounce((value: string) => {
    if ("startViewTransition" in document) {
      (document as any).startViewTransition(() => {
        setSearchParams({ search: value });
      });
    } else {
      setSearchParams({ search: value });
    }
  }, 250);

  const priceFilter = () => {
    const value = searchParams.price;
    if (!value) return undefined;
    return priceOptions.find((opt) => opt.value === value);
  };

  const setPriceFilter = (option: SelectOption | null) => {
    setSearchParams({ price: option?.value || undefined });
  };

  const sortBy = () => {
    const value = searchParams.sort;
    if (!value) return undefined;
    return sortOptions.find((opt) => opt.value === value);
  };

  const setSortBy = (option: SelectOption | null) => {
    setSearchParams({
      sort: option?.value || undefined,
      sortOrder: searchParams.sortOrder,
    });
  };

  const sortOrder = () => {
    const value = searchParams.sortOrder;
    if (!value) return undefined;
    return sortOrderOptions.find((opt) => opt.value === value);
  };

  const setSortOrder = (option: SelectOption | null) => {
    setSearchParams({
      sort: searchParams.sort,
      sortOrder: option?.value || undefined,
    });
  };

  let scrollContainerRef: HTMLDivElement | undefined;

  const priceOptions: SelectOption[] = [
    { value: "all", label: "All Prices" },
    { value: "0-50", label: "$0 - $50" },
    { value: "51-100", label: "$51 - $100" },
    { value: "101-200", label: "$101 - $200" },
    { value: "201-400", label: "$201 - $400" },
    { value: "401+", label: "$401+" },
  ];

  const sortOptions: SelectOption[] = [
    { value: "none", label: "No sorting" },
    { value: "name", label: "Name" },
    { value: "price", label: "Price" },
    { value: "updatedAt", label: "Updated At" },
  ];

  const sortOrderOptions: SelectOption[] = [
    { value: "asc", label: "Ascending" },
    { value: "desc", label: "Descending" },
  ];

  const filteredAndSortedItems = createMemo(() => {
    let filtered = data as Item[];

    // Filter by search query
    const query = searchQuery().toLowerCase().trim();
    if (query) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(query)
      );
    }

    // Filter by price range
    const priceRange = priceFilter()?.value;
    if (priceRange && priceRange !== "all") {
      if (priceRange === "0-50") {
        filtered = filtered.filter((item) => item.price <= 50);
      } else if (priceRange === "51-100") {
        filtered = filtered.filter(
          (item) => item.price >= 51 && item.price <= 100
        );
      } else if (priceRange === "101-200") {
        filtered = filtered.filter(
          (item) => item.price >= 101 && item.price <= 200
        );
      } else if (priceRange === "201-400") {
        filtered = filtered.filter(
          (item) => item.price >= 201 && item.price <= 400
        );
      } else if (priceRange === "401+") {
        filtered = filtered.filter((item) => item.price > 400);
      }
    }

    // Sorting
    const sortByFieldName = sortBy()?.value;
    const order = sortOrder()?.value || "asc";

    if (sortByFieldName && sortByFieldName !== "none") {
      const sorted = [...filtered].sort((a, b) =>
        sortFunctions[sortByFieldName as keyof typeof sortFunctions](
          a,
          b,
          order
        )
      );
      return sorted;
    }

    return filtered;
  });

  const { virtualItems, totalHeight } = useVirtualizedList({
    itemCount: () => filteredAndSortedItems().length,
    itemHeight: ROW_HEIGHT,
    containerHeight: CONTAINER_HEIGHT,
    scrollTop,
  });

  createEffect(
    on(
      () => [filteredAndSortedItems()],
      function resetScrollPosition() {
        setScrollTop(0);
        if (scrollContainerRef) {
          scrollContainerRef.scrollTop = 0;
        }
      },
      { defer: true }
    )
  );

  const handleScroll = (e: Event) => {
    const target = e.currentTarget as HTMLDivElement;
    setScrollTop(target.scrollTop);
  };

  return (
    <div class="container mx-auto py-10">
      <h1 class="text-3xl font-bold mb-6">Virtualized catalog</h1>
      <div class="mb-4 flex gap-4">
        <Input
          type="text"
          placeholder="Search by name..."
          value={searchQuery()}
          onInput={(e) => setSearchQuery(e.currentTarget.value)}
          class="max-w-sm"
        />
        <Select
          options={priceOptions}
          placeholder="Filter by price"
          value={priceFilter()}
          onChange={setPriceFilter}
          class="w-[200px]"
        />
        <Select
          options={sortOptions}
          placeholder="Sort by"
          value={sortBy()}
          onChange={setSortBy}
          class="w-[200px]"
        />
        <Select
          options={sortOrderOptions}
          placeholder="Order"
          value={sortOrder()}
          onChange={setSortOrder}
          class="w-[150px]"
        />
      </div>
      <Table
        ref={scrollContainerRef}
        onScroll={handleScroll}
        maxHeight={`${CONTAINER_HEIGHT}px`}
      >
        <TableHeader style={{ position: "sticky", top: 0, "z-index": 10 }}>
          <TableRow>
            <TableHead style={{ width: "10%" }}>ID</TableHead>
            <TableHead style={{ width: "40%" }}>Name</TableHead>
            <TableHead style={{ width: "15%" }}>Price</TableHead>
            <TableHead style={{ width: "35%" }}>Updated At</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody
          style={{ position: "relative", height: `${totalHeight()}px` }}
        >
          <For each={virtualItems()}>
            {(virtualRow) => {
              const item = () => filteredAndSortedItems()[virtualRow.index()];

              return (
                <TableRow
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${ROW_HEIGHT}px`,
                    transform: `translateY(${virtualRow.start()}px)`,
                    display: "flex",
                    "view-transition-name": `row-${item().id}`,
                  }}
                >
                  <TableCell
                    style={{
                      width: "10%",
                      display: "flex",
                      "align-items": "center",
                    }}
                  >
                    {item().id}
                  </TableCell>
                  <TableCell
                    style={{
                      width: "40%",
                      display: "flex",
                      "align-items": "center",
                    }}
                  >
                    {item().name}
                  </TableCell>
                  <TableCell
                    style={{
                      width: "15%",
                      display: "flex",
                      "align-items": "center",
                    }}
                  >
                    ${item().price.toFixed(2)}
                  </TableCell>
                  <TableCell
                    style={{
                      width: "35%",
                      display: "flex",
                      "align-items": "center",
                    }}
                  >
                    {new Date(item().updatedAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              );
            }}
          </For>
        </TableBody>
      </Table>
    </div>
  );
}

export default App;
