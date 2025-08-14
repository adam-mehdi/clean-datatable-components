# Multi-Table Zustand DataTable Implementation

## Overview

This implementation provides a flexible, scalable solution for managing multiple DataTable instances with global state control via Zustand. Each table can be independently controlled from external components while maintaining isolation between different tables.

## Key Questions Answered

### 1. **getFacetedUniqueValues** - Array Value Handling

```typescript
// The custom implementation in data-table.tsx handles array values
getFacetedUniqueValues: (table: TTable<TData>, columnId: string) => () => {
  const facets = getFacetedUniqueValues<TData>()(table, columnId)();
  const customFacets = new Map();
  for (const [key, value] of facets as any) {
    if (Array.isArray(key)) {
      // Flatten arrays: ['frontend', 'backend'] becomes separate counts
      for (const k of key) {
        const prevValue = customFacets.get(k) || 0;
        customFacets.set(k, prevValue + value);
      }
    } else {
      const prevValue = customFacets.get(key) || 0;
      customFacets.set(key, prevValue + value);
    }
  }
  return customFacets;
}
```

**What it does:**
- **Problem**: Default TanStack Table treats `['frontend', 'backend']` as one filter option
- **Solution**: Flattens arrays so each element becomes a separate filter option
- **Result**: You can filter by 'frontend' OR 'backend' individually
- **Use case**: Tags, categories, multi-select fields

### 2. **Manual vs Automatic Sorting**

**Current (Automatic - Correct for your use case):**
```typescript
// Client-side sorting - table handles sorting automatically
getSortedRowModel: getSortedRowModel(),
```

**Manual sorting (for server-side data):**
```typescript
// You would handle sorting server-side
manualSorting: true,
getSortedRowModel: getSortedRowModel(), // Still needed for display
```

Since you're using static local data, automatic sorting is optimal.

### 3. **DataTableProvider Context Bridge**

The provider serves as a bridge between Zustand store and React context:

```typescript
// WHY: Some components are deeply nested and would need to pass tableId down many levels
// INSTEAD: Provider injects store state into context for easy access

const { grouping, savedViews, saveView, loadView } = useDataTableStore(tableId);

// Context provides both store state + table instance + other props
const contextValue = {
  table,           // TanStack table instance
  columns,         // Column definitions  
  filterFields,    // Filter configuration
  grouping,        // From store
  savedViews,      // From store
  saveView,        // From store
  // ... etc
};
```

**Benefits:**
- Child components use `useDataTable()` instead of `useDataTableStore(tableId)`
- Backwards compatibility with existing components
- Cleaner component APIs

## Architecture

### Store Factory Pattern

```typescript
// createDataTableStore.ts
export function createDataTableStore(tableId: string) {
  return create(/* Zustand store definition */);
}

// Registry manages multiple stores
const storeRegistry = new Map();

export function useDataTableStore(tableId: string = 'default') {
  if (!storeRegistry.has(tableId)) {
    storeRegistry.set(tableId, createDataTableStore(tableId));
  }
  return storeRegistry.get(tableId)();
}
```

### Multiple Table Usage

```typescript
// Different tables with isolated state
function App() {
  return (
    <div>
      {/* Users table */}
      <DataTable 
        tableId="users"
        columns={userColumns} 
        data={users} 
      />
      
      {/* Orders table */}
      <DataTable 
        tableId="orders"
        columns={orderColumns} 
        data={orders} 
      />
      
      {/* External control for users table */}
      <ExternalTableControls tableId="users" />
      
      {/* External control for orders table */}
      <ExternalTableControls tableId="orders" />
    </div>
  );
}
```

### External Control Examples

```typescript
// Control users table from a map
function UserMap() {
  const { setColumnFilters } = useDataTableStore('users');
  
  const handleRegionClick = (region: string) => {
    setColumnFilters([{ id: 'region', value: [region] }]);
  };
  
  return <Map onRegionClick={handleRegionClick} />;
}

// Control orders table from dashboard
function OrdersDashboard() {
  const { setSorting, setGrouping } = useDataTableStore('orders');
  
  const showRecentOrders = () => {
    setSorting([{ id: 'date', desc: true }]);
    setGrouping(['status']);
  };
  
  return <button onClick={showRecentOrders}>Recent Orders</button>;
}
```

## Persistence Strategy

Each table store persists independently:

```typescript
{
  name: `data-table-store-${tableId}`, // Unique storage key
  partialize: (state) => ({
    columnVisibility: state.columnVisibility, // User preferences
    savedViews: state.savedViews,            // Named configurations
  }),
}
```

**Storage keys:**
- `data-table-store-default` 
- `data-table-store-users`
- `data-table-store-orders`

## Component Updates

### DataTable Component
```typescript
interface DataTableProps<TData, TValue> {
  // ... existing props
  tableId?: string; // NEW: Identifies which store to use
}

export function DataTable({ tableId = 'default', ...props }) {
  const store = useDataTableStore(tableId);
  // ... rest of component
}
```

### Provider Bridge
```typescript
export function DataTableProvider({ 
  tableId = 'default', 
  children, 
  ...props 
}) {
  const storeState = useDataTableStore(tableId);
  // Provides both store state and props via context
}
```

### Child Components
```typescript
// Option 1: Use context (backwards compatible)
function MyComponent() {
  const { savedViews, saveView } = useDataTable();
}

// Option 2: Direct store access (requires tableId)
function MyComponent({ tableId }) {
  const { savedViews, saveView } = useDataTableStore(tableId);
}
```

## Benefits

1. **Multiple Tables**: Each table has isolated state
2. **External Control**: Any component can control any table
3. **Persistence**: User preferences saved per table
4. **Type Safety**: Full TypeScript support
5. **Backwards Compatibility**: Existing components work unchanged
6. **Performance**: Only relevant components re-render
7. **Scalability**: Easy to add new tables

## Usage Patterns

### Basic Multiple Tables
```typescript
<DataTable tableId="table1" columns={cols1} data={data1} />
<DataTable tableId="table2" columns={cols2} data={data2} />
```

### Cross-Table Coordination
```typescript
function CoordinatedDashboard() {
  const table1 = useDataTableStore('table1');
  const table2 = useDataTableStore('table2');
  
  const syncFilters = () => {
    const filters = table1.columnFilters;
    table2.setColumnFilters(filters); // Apply same filters to both
  };
}
```

### Advanced External Control
```typescript
function GeoMap() {
  const usersTable = useDataTableStore('users');
  const ordersTable = useDataTableStore('orders');
  
  const handleMapClick = (region: string) => {
    // Filter users by region
    usersTable.setColumnFilters([{ id: 'region', value: [region] }]);
    
    // Show orders for that region, grouped by status
    ordersTable.setColumnFilters([{ id: 'region', value: [region] }]);
    ordersTable.setGrouping(['status']);
  };
}
```

This implementation successfully addresses all your requirements while providing a clean, scalable architecture for managing multiple data tables with global state control. 