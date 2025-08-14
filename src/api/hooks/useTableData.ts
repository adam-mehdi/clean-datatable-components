'use client';
import { useQuery } from '@tanstack/react-query';
import { tableDataQueryOptions } from '../actions/tableDataActions';

export function useTableData() {
  return useQuery(tableDataQueryOptions);
} 