"use client";

import * as React from "react";
import { columns } from "./columns";
import { filterFields } from "./constants";
import { DataTable } from "./data-table";
import { Skeleton } from "./skeleton";
import { ExternalTableControls } from "@/components/external-table-controls";
import { useTableData } from "@/api/hooks";

interface ClientPageProps {
  defaultColumnFilters?: any[];
}

export function ClientPage({ defaultColumnFilters = [] }: ClientPageProps) {
  const { data, isLoading, error } = useTableData();

  if (isLoading) {
    return <Skeleton />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-destructive">Error loading data: {error.message}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-muted-foreground">No data available</p>
      </div>
    );
  }

  return (
    <>
      <ExternalTableControls />
      <DataTable
        columns={columns}
        data={data}
        filterFields={filterFields}
        defaultColumnFilters={defaultColumnFilters}
      />
    </>
  );
} 