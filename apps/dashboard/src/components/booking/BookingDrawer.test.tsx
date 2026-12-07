import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { api } from "@/lib/api";
import { BookingDrawer } from "./BookingDrawer";

vi.mock("@/lib/api", () => ({
  api: {
    booking: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const booking = {
  id: "b1",
  reference: "STY-1234",
  status: "confirmed" as const,
  hotel: { id: "h1", slug: "olaya", name: "Olaya Suites", city: "Riyadh" },
  room: { id: "r1", slug: "deluxe", name: { ar: "ديلوكس", en: "Deluxe" } },
  ratePlan: { code: "flex", name: { ar: "مرن", en: "Flexible" } },
  stay: { checkIn: "2026-12-20", checkOut: "2026-12-22", nights: 2 },
  guests: 2,
  currency: "SAR",
  pricePerNightSar: 500,
  subtotalSar: 1000,
  vatSar: 150,
  totalSar: 1150,
  specialRequests: "Late check-in",
  createdAt: "2026-12-01T10:00:00.000Z",
  cancelledAt: null,
  guest: { id: "g1", email: "guest@example.com", fullName: "Nora Saleh", phone: null },
};

function renderDrawer() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <BookingDrawer reference="STY-1234" onOpenChange={() => {}} />
    </QueryClientProvider>,
  );
}

describe("BookingDrawer", () => {
  it("loads the booking and shows the money breakdown", async () => {
    vi.mocked(api.booking).mockResolvedValue({ data: booking });

    renderDrawer();

    expect(await screen.findByText("Nora Saleh")).toBeTruthy();
    expect(screen.getByText("guest@example.com")).toBeTruthy();
    expect(screen.getByText("Late check-in")).toBeTruthy();
    expect(vi.mocked(api.booking)).toHaveBeenCalledWith("STY-1234");
  });

  it("cancels from the drawer", async () => {
    vi.mocked(api.booking).mockResolvedValue({ data: booking });
    vi.mocked(api.cancelBooking).mockResolvedValue({ data: { ...booking, status: "cancelled" } });

    renderDrawer();

    fireEvent.click(await screen.findByRole("button", { name: "إلغاء الحجز" }));
    await waitFor(() => expect(vi.mocked(api.cancelBooking)).toHaveBeenCalledWith("STY-1234"));
  });
});
