import { queryOptions } from '@tanstack/react-query';
import type { ColumnSchema } from '@/app/default/types';
import { data as mockData } from '@/app/default/data';

// Simulate server-side data fetching
async function fetchTableData(): Promise<ColumnSchema[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // For now, return the mock data
  // In the future, this would be an actual API call
  return mockData;
}

export const tableDataQueryOptions = queryOptions({
  queryKey: ['tableData'],
  queryFn: fetchTableData,
  staleTime: 5 * 60 * 1000, // 5 minutes
});
