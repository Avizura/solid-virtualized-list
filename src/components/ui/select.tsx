import { Select as KobalteSelect } from "@kobalte/core/select";
import { cn } from "../../lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  placeholder?: string;
  value?: SelectOption;
  onChange?: (value: SelectOption | null) => void;
  class?: string;
}

export function Select(props: SelectProps) {
  return (
    <KobalteSelect
      value={props.value}
      onChange={props.onChange}
      options={props.options}
      optionValue="value"
      optionTextValue="label"
      placeholder={props.placeholder || "Select an option"}
      itemComponent={(props) => (
        <KobalteSelect.Item
          item={props.item}
          class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
        >
          <KobalteSelect.ItemLabel>
            {props.item.rawValue.label}
          </KobalteSelect.ItemLabel>
          <KobalteSelect.ItemIndicator class="ml-auto">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-4 w-4"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </KobalteSelect.ItemIndicator>
        </KobalteSelect.Item>
      )}
    >
      <KobalteSelect.Trigger
        class={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          props.class
        )}
      >
        <KobalteSelect.Value<SelectOption> class="flex-1 text-left">
          {(state) => state.selectedOption()?.label || props.placeholder}
        </KobalteSelect.Value>
        <KobalteSelect.Icon class="ml-2 h-4 w-4 opacity-50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </KobalteSelect.Icon>
      </KobalteSelect.Trigger>
      <KobalteSelect.Portal>
        <KobalteSelect.Content class="relative z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white text-gray-950 shadow-md animate-in fade-in-80">
          <KobalteSelect.Listbox class="p-1 max-h-60 overflow-auto" />
        </KobalteSelect.Content>
      </KobalteSelect.Portal>
    </KobalteSelect>
  );
}
