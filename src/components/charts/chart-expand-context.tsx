"use client";

import { createContext, useContext, type ReactNode } from "react";

const ChartExpandContext = createContext(false);

/** True when chart is mounted inside expand dialog - bump plot height. */
export function useChartExpanded(): boolean {
  return useContext(ChartExpandContext);
}

export function ChartExpandProvider({
  expanded = true,
  children,
}: {
  expanded?: boolean;
  children: ReactNode;
}) {
  return (
    <ChartExpandContext.Provider value={expanded}>
      {children}
    </ChartExpandContext.Provider>
  );
}
