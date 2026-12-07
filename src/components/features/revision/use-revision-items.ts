"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listRevisionItems,
  subscribeRevision,
  type RevisionItem,
} from "@/lib/revision";

/**
 * Hook backing the revision sheet UI. Subscribes to the localStorage store
 * and re-reads on every change (including other tabs). Returns null on the
 * server and during hydration so SSR markup matches the (possibly non-empty)
 * client store — the page renders a loading placeholder first.
 */
export function useRevisionItems(): RevisionItem[] | null {
  const [items, setItems] = useState<RevisionItem[] | null>(null);

  const refresh = useCallback(() => {
    setItems(listRevisionItems());
  }, []);

  useEffect(() => {
    refresh();
    return subscribeRevision(refresh);
  }, [refresh]);

  return items;
}
