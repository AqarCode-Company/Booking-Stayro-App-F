import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DataTable, type Column } from "./DataTable";

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [
  { id: "a", name: "First" },
  { id: "b", name: "Second" },
];

const columns: Column<Row>[] = [{ key: "name", header: "Name", cell: (row) => row.name }];

describe("DataTable", () => {
  it("renders the table and the card shape from the same rows", () => {
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        card={(row) => <p>card {row.name}</p>}
      />,
    );

    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.getAllByText("First").length).toBe(1);
    expect(screen.getByText("card First")).toBeTruthy();
    expect(screen.getByText("card Second")).toBeTruthy();
  });

  it("calls onRowClick from the card and from the row", () => {
    const onRowClick = vi.fn();
    render(
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        card={(row) => <p>card {row.name}</p>}
        onRowClick={onRowClick}
      />,
    );

    fireEvent.click(screen.getByText("card Second"));
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);

    fireEvent.click(screen.getAllByText("First")[0]!);
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it("shows the empty message instead of a table", () => {
    render(<DataTable columns={columns} rows={[]} rowKey={(row) => row.id} card={() => null} emptyMessage="Nothing here." />);

    expect(screen.getByText("Nothing here.")).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });
});
