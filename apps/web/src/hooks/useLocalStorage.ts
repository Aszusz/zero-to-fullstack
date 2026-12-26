import { useCallback, useEffect, useState } from "react";

type LocalStorageOptions<TValue> = {
  deserialize?: (storedValue: string) => TValue;
  serialize?: (value: TValue) => string;
};

function parseJson<TValue>(value: string): TValue {
  return JSON.parse(value) as TValue;
}

function stringifyJson<TValue>(value: TValue): string {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) throw new Error("Value cannot be serialized to JSON.");
  return serialized;
}

function readStoredValue<TValue>(
  key: string,
  initialValue: TValue,
  deserialize: (storedValue: string) => TValue,
): TValue {
  if (typeof window === "undefined") return initialValue;

  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue === null ? initialValue : deserialize(storedValue);
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<TValue>(
  key: string,
  initialValue: TValue,
  options: LocalStorageOptions<TValue> = {},
) {
  const deserialize = options.deserialize ?? parseJson<TValue>;
  const serialize = options.serialize ?? stringifyJson<TValue>;
  const [value, setValue] = useState(() => readStoredValue(key, initialValue, deserialize));

  const setStoredValue = useCallback(
    (nextValue: TValue) => {
      setValue(nextValue);
      try {
        window.localStorage.setItem(key, serialize(nextValue));
      } catch {
        // Keep the in-memory value even when storage is unavailable or serialization fails.
      }
    },
    [key, serialize],
  );

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      let localStorage: Storage;
      try {
        localStorage = window.localStorage;
      } catch {
        return;
      }

      if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) {
        return;
      }

      if (event.newValue === null) {
        setValue(initialValue);
        return;
      }

      try {
        setValue(deserialize(event.newValue));
      } catch {
        setValue(initialValue);
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [deserialize, initialValue, key]);

  return [value, setStoredValue] as const;
}

export type { LocalStorageOptions };
