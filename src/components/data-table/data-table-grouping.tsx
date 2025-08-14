"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDataTable } from "@/components/data-table/data-table-provider";
import { useDataTableStore } from "@/stores/createDataTableStore";
import { Group } from "lucide-react";

export function DataTableGrouping({ tableId = 'default' }: { tableId?: string }) {
  const { columns } = useDataTable();
  const { grouping, setGrouping } = useDataTableStore(tableId);
  
  // Temporarily disable groupable columns to test basic functionality
  const groupableColumns: any[] = [];

  const currentGrouping = grouping.length > 0 ? grouping[0] : "";

  const handleGroupingChange = (columnId: string) => {
    if (columnId === "none") {
      setGrouping([]);
    } else {
      setGrouping([columnId]);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Group className="h-4 w-4 text-muted-foreground" />
      <Select value={currentGrouping} onValueChange={handleGroupingChange}>
        <SelectTrigger className="h-8 w-[140px]">
          <SelectValue placeholder="Group by..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No grouping</SelectItem>
          {groupableColumns.map((column: any) => (
            <SelectItem key={column.accessorKey} value={column.accessorKey}>
              {column.header || column.accessorKey}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {grouping.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setGrouping([])}
          className="h-8 px-2 lg:px-3"
        >
          Clear
        </Button>
      )}
    </div>
  );
} 