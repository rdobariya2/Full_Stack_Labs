import { z } from "zod";

// Query params arrive as strings, so coerce them to numbers.
// Page numbers start at 1. Limit is capped so one request
// cannot ask for the whole table at once.
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(8),
});

export type Pagination = z.infer<typeof paginationSchema>;
