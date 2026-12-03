"use client";

import { useState } from "react";

/** One row (`name` set) or many selected rows (bulk). */
export interface DeleteTarget {
  ids: string[];
  name?: string;
}

/**
 * State for the shared delete flow: row action → askOne, bulk bar → askMany,
 * then render <DeleteConfirmDialog target={…} />. Same in every module.
 */
export function useDeleteConfirm() {
  const [target, setTarget] = useState<DeleteTarget | null>(null);
  return {
    target,
    askOne: (id: string, name: string) => setTarget({ ids: [id], name }),
    askMany: (ids: string[]) => setTarget({ ids }),
    close: () => setTarget(null),
    isBulk: target != null && target.name == null,
  };
}
