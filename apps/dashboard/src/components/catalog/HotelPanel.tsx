import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BedDouble, Plus, Star, Trash2 } from "lucide-react";
import { Sheet } from "@/components/common/Sheet";
import { Skeleton } from "@/components/common/Skeleton";
import { api, type HotelInput, type RatePlanInput, type RoomInput } from "@/lib/api";
import type { RatePlan, Room } from "@/lib/types";
import { HotelForm } from "./HotelForm";
import { RatePlanForm } from "./RatePlanForm";
import { RoomForm } from "./RoomForm";

type Mode =
  | { kind: "list" }
  | { kind: "hotel" }
  | { kind: "room"; room?: Room }
  | { kind: "plan"; roomId: string; plan?: RatePlan };

interface HotelPanelProps {
  slug: string | null;
  onOpenChange: (open: boolean) => void;
}

/**
 * One hotel's rooms and rate plans, with the forms that change them. Editing
 * happens in place: the panel swaps to the form and comes back to the list, so
 * there is never a second window on top of this one.
 */
export function HotelPanel({ slug, onOpenChange }: HotelPanelProps) {
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "hotel", slug],
    queryFn: () => api.hotel(slug ?? ""),
    enabled: Boolean(slug),
  });

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["admin", "hotel", slug] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "hotels"] });
    setMode({ kind: "list" });
  }

  const saveHotel = useMutation({
    mutationFn: (input: HotelInput) => api.updateHotel(slug ?? "", input),
    onSuccess: refresh,
  });
  const saveRoom = useMutation({
    mutationFn: (input: RoomInput) =>
      mode.kind === "room" && mode.room
        ? api.updateRoom(mode.room.id, input)
        : api.createRoom(slug ?? "", input),
    onSuccess: refresh,
  });
  const removeRoom = useMutation({
    mutationFn: (id: string) => api.deleteRoom(id),
    onSuccess: refresh,
  });
  const savePlan = useMutation({
    mutationFn: (input: RatePlanInput) =>
      mode.kind === "plan" && mode.plan
        ? api.updateRatePlan(mode.plan.id, input)
        : api.createRatePlan(mode.kind === "plan" ? mode.roomId : "", input),
    onSuccess: refresh,
  });
  const removePlan = useMutation({
    mutationFn: (id: string) => api.deleteRatePlan(id),
    onSuccess: refresh,
  });

  const hotel = data?.data;
  const close = () => {
    setMode({ kind: "list" });
    onOpenChange(false);
  };

  const title =
    mode.kind === "hotel"
      ? "تعديل الفندق"
      : mode.kind === "room"
        ? mode.room
          ? "تعديل الغرفة"
          : "غرفة جديدة"
        : mode.kind === "plan"
          ? mode.plan
            ? "تعديل خطة السعر"
            : "خطة سعر جديدة"
          : (hotel?.name ?? "الفندق");

  return (
    <Sheet
      open={Boolean(slug)}
      onOpenChange={(open) => (open ? undefined : close())}
      title={title}
      description={mode.kind === "list" && hotel ? `${hotel.city} · ${hotel.rooms.length} غرفة` : undefined}
    >
      {isPending ? <Skeleton className="h-40" /> : null}
      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}

      {mode.kind === "hotel" && hotel ? (
        <HotelForm
          initial={hotel}
          pending={saveHotel.isPending}
          error={saveHotel.error?.message}
          onSubmit={(input) => saveHotel.mutate(input)}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : null}

      {mode.kind === "room" ? (
        <RoomForm
          initial={mode.room}
          pending={saveRoom.isPending}
          error={saveRoom.error?.message}
          onSubmit={(input) => saveRoom.mutate(input)}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : null}

      {mode.kind === "plan" ? (
        <RatePlanForm
          initial={mode.plan}
          pending={savePlan.isPending}
          error={savePlan.error?.message}
          onSubmit={(input) => savePlan.mutate(input)}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : null}

      {mode.kind === "list" && hotel ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {Array.from({ length: hotel.stars }).map((_, index) => (
                <Star key={index} className="size-3 fill-primary text-primary" />
              ))}
              <span className="ms-1 font-mono">{hotel.slug}</span>
              <span className="ms-2">{hotel.priceFromSar.toLocaleString("ar-SA")} ريال من</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode({ kind: "hotel" })}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary"
              >
                تعديل الفندق
              </button>
              <button
                type="button"
                onClick={() => setMode({ kind: "room" })}
                className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
              >
                <Plus className="size-3.5" /> غرفة
              </button>
            </div>
          </div>

          {hotel.rooms.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
              لا توجد غرف بعد. أضف غرفة ثم خطة سعر لها.
            </p>
          ) : null}

          <ul className="space-y-3">
            {hotel.rooms.map((room) => (
              <li key={room.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-medium">
                      <BedDouble className="size-4 text-muted-foreground" />
                      {room.name.ar}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {room.capacity} أشخاص · {room.bedType}
                      {room.sizeSqm ? ` · ${room.sizeSqm} م²` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setMode({ kind: "room", room })}
                      className="rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-secondary"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      aria-label={`حذف ${room.name.ar}`}
                      onClick={() => removeRoom.mutate(room.id)}
                      disabled={removeRoom.isPending}
                      className="rounded-lg border border-border p-1 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  {room.ratePlans.map((plan) => (
                    <div key={plan.id} className="flex items-center justify-between gap-2 rounded-lg bg-secondary px-2.5 py-1.5 text-xs">
                      <span className="min-w-0 truncate">
                        {plan.name.ar} · <span className="font-mono">{plan.code}</span>
                      </span>
                      <span className="shrink-0 font-bold">{plan.pricePerNightSar.toLocaleString("ar-SA")} ريال</span>
                      <span className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => setMode({ kind: "plan", roomId: room.id, plan })}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          aria-label={`حذف ${plan.code}`}
                          onClick={() => removePlan.mutate(plan.id)}
                          disabled={removePlan.isPending}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </span>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setMode({ kind: "plan", roomId: room.id })}
                    className="flex items-center gap-1 text-xs text-primary"
                  >
                    <Plus className="size-3" /> خطة سعر
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {removeRoom.error ? <p className="text-xs text-destructive">{removeRoom.error.message}</p> : null}
          {removePlan.error ? <p className="text-xs text-destructive">{removePlan.error.message}</p> : null}
        </div>
      ) : null}
    </Sheet>
  );
}
