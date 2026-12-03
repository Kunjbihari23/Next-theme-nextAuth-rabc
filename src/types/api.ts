export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type SortDirection = "asc" | "desc";

/** Server-side list request shared by every list endpoint. */
export type ListParams = {
  page: number;
  pageSize: number;
  /** `field.asc` | `field.desc` */
  sort?: string;
  q?: string;
};
