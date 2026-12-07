import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HotelForm } from "./HotelForm";

describe("HotelForm", () => {
  it("builds the API payload from what staff typed", () => {
    const onSubmit = vi.fn();
    render(<HotelForm pending={false} onSubmit={onSubmit} onCancel={() => {}} />);

    fireEvent.change(screen.getByLabelText("المعرّف (slug)"), { target: { value: "jeddah-corniche" } });
    fireEvent.change(screen.getByLabelText("الاسم"), { target: { value: "Corniche Hotel" } });
    fireEvent.change(screen.getByLabelText("المدينة"), { target: { value: "Jeddah" } });
    fireEvent.change(screen.getByLabelText("السعر من (ريال)"), { target: { value: "620" } });
    fireEvent.change(screen.getByLabelText("الحي (عربي)"), { target: { value: "الشاطئ" } });
    fireEvent.change(screen.getByLabelText("الحي (إنجليزي)"), { target: { value: "Corniche" } });
    fireEvent.change(screen.getByLabelText("الوصف (عربي)"), { target: { value: "فندق على الكورنيش" } });
    fireEvent.change(screen.getByLabelText("الوصف (إنجليزي)"), { target: { value: "A hotel on the corniche." } });
    fireEvent.change(screen.getByLabelText("المرافق"), { target: { value: "wifi, parking ," } });
    fireEvent.click(screen.getByLabelText("فندق مميز"));

    fireEvent.click(screen.getByRole("button", { name: "إنشاء الفندق" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]![0]).toMatchObject({
      slug: "jeddah-corniche",
      name: "Corniche Hotel",
      city: "Jeddah",
      stars: 3,
      priceFromSar: 620,
      district: { ar: "الشاطئ", en: "Corniche" },
      description: { ar: "فندق على الكورنيش", en: "A hotel on the corniche." },
      amenities: ["wifi", "parking"],
      featured: true,
    });
  });

  it("refuses to submit while a required field is empty", () => {
    const onSubmit = vi.fn();
    render(<HotelForm pending={false} onSubmit={onSubmit} onCancel={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "إنشاء الفندق" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText("مطلوب").length).toBeGreaterThan(0);
  });

  it("shows the server error and disables the button while saving", () => {
    render(<HotelForm pending error="That slug is already used here." onSubmit={() => {}} onCancel={() => {}} />);

    expect(screen.getByText("That slug is already used here.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "جارٍ الحفظ..." }).hasAttribute("disabled")).toBe(true);
  });
});
