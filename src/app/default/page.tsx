import * as React from "react";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { searchParamsCache } from "./search-params";
import { tableDataQueryOptions } from "@/api/actions";
import { ClientPage } from "./client";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const search = searchParamsCache.parse(await searchParams);
  
  // Create a new QueryClient for this request
  const queryClient = new QueryClient();
  
  // Prefetch the table data on the server
  await queryClient.prefetchQuery(tableDataQueryOptions);
  
  // Prepare default column filters from search params
  const defaultColumnFilters = Object.entries(search)
    .map(([key, value]) => ({
      id: key,
      value,
    }))
    .filter(({ value }) => value ?? undefined);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ClientPage defaultColumnFilters={defaultColumnFilters} />
    </HydrationBoundary>
  );
}
