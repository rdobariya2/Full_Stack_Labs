// One page of a list, plus the numbers the front end
// needs to show page controls.
export interface PagedResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
