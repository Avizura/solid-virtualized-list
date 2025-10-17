import { splitProps, type JSX } from "solid-js";
import { cn } from "../../lib/utils";

export function Table(
  props: Omit<JSX.HTMLAttributes<HTMLTableElement>, "ref"> & {
    ref?: HTMLDivElement | ((el: HTMLDivElement) => void);
    onScroll?: (e: Event) => void;
    maxHeight?: string;
  }
) {
  const [local, others] = splitProps(props, [
    "ref",
    "class",
    "onScroll",
    "maxHeight",
  ]);
  return (
    <div
      ref={local.ref}
      class="relative w-full overflow-auto bg-white rounded-lg border border-gray-200"
      style={{ "max-height": local.maxHeight }}
      onScroll={local.onScroll}
    >
      <table
        class={cn("w-full caption-bottom text-sm table-fixed", local.class)}
        {...others}
      />
    </div>
  );
}

export function TableHeader(
  props: JSX.HTMLAttributes<HTMLTableSectionElement>
) {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <thead
      class={cn("[&_tr]:border-b sticky top-0 bg-white z-10", local.class)}
      {...others}
    />
  );
}

export function TableBody(props: JSX.HTMLAttributes<HTMLTableSectionElement>) {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <tbody class={cn("[&_tr:last-child]:border-0", local.class)} {...others} />
  );
}

export function TableRow(props: JSX.HTMLAttributes<HTMLTableRowElement>) {
  const [local, others] = splitProps(props, ["class", "style"]);
  return (
    <tr
      class={cn(
        "border-b border-gray-200 transition-colors hover:bg-gray-50 data-[state=selected]:bg-muted",
        local.class
      )}
      style={{
        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        ...local.style as any,
      }}
      {...others}
    />
  );
}

export function TableHead(props: JSX.ThHTMLAttributes<HTMLTableCellElement>) {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <th
      class={cn(
        "h-14 px-6 text-left align-middle font-medium text-gray-700 [&:has([role=checkbox])]:pr-0",
        local.class
      )}
      {...others}
    />
  );
}

export function TableCell(props: JSX.TdHTMLAttributes<HTMLTableCellElement>) {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <td
      class={cn(
        "px-6 py-4 align-middle text-gray-900 [&:has([role=checkbox])]:pr-0",
        local.class
      )}
      {...others}
    />
  );
}
