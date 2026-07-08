export interface LicenseCreatedBy {
  id: string;
  name: string;
  email: string;
}

export interface License {
  id: string;
  licenseKey: string;
  userCount: number;
  branchCount: number;
  price: number;
  name: string;
  email: string;
  phoneNumber: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  isActivated: boolean;
  activatedAt?: string;
  isActive: boolean;
  createdAt: string;
  createdBy: LicenseCreatedBy;
  updatedAt?: string;
  updatedBy?: LicenseCreatedBy;
}

export interface LicensePagination {
  total: number;
  currentPage: number;
  limit: number;
  totalPages: number;
}

export interface LicensesListApiResponse {
  data: License[];
  meta: {
    pagination: LicensePagination;
  };
}

export interface LicensesQueryResult {
  results: License[];
  pagination: {
    count: number;
    current_page: number;
    page_size: number;
    total_pages: number;
  };
}

export interface RegisterLicensePayload {
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  userCount: number;
  branchCount: number;
  price: number;
}

export interface UpdateLicensePayload extends RegisterLicensePayload {
  isActive: boolean;
}

export type LicenceFormMode = "create" | "edit";

export interface LicenseListParams {
  page?: number;
  limit?: number;
  search?: string;
  isPaginated?: boolean;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  isActive?: boolean;
  isActivated?: boolean;
  startDate?: string;
  endDate?: string;
}
