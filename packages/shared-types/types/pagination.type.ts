export type PaginatedResponseType<T> = {
  data: T;
  totalCount: number;
  page: number;
  limit: number;
};

export type PaginationParamsInput = {
  page?: number;
  limit?: number;
};
