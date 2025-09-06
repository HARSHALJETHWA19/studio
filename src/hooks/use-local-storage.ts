"use client";

import { useState, useEffect } from "react";

/**
 * React hook for persisting state to localStorage.
 * Works safely in Next.js (SSR) by checking for `window`.
 */
export default function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    // Avoid SSR issues
    if (typeof window === "undefined") return initialValue;
    try {
      const jsonValue = localStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : initialValue;
    } catch (err) {
      console.warn(`useLocalStorage: error reading key "${key}"`, err);
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`useLocalStorage: error writing key "${key}"`, err);
    }
  }, [key, value]); // ✅ only re-run when key or value changes

  return [value, setValue] as const;
}
