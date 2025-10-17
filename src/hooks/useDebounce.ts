import { onCleanup } from "solid-js";

export function useDebounce(
  signalSetter: (...args: any[]) => void,
  delay: number
) {
  let timerHandle: number;
  function debouncedSignalSetter(value: any) {
    clearTimeout(timerHandle);
    timerHandle = setTimeout(() => signalSetter(value), delay);
  }
  onCleanup(() => clearInterval(timerHandle));
  return debouncedSignalSetter;
}
