import { describe, expect, it, vi } from "vitest";

import {
  chargeLine,
  missingPeriods,
  pausedServices,
  upcomingCharges,
} from "./auto-billing";
import { createMissingPeriods } from "./create-periods";
import { type ClientServiceRow, dueReport } from "./renewals";

const PAID = [{ amount: 13.8 }];

function period(
  starts_on: string,
  ends_on: string | null,
  overrides: Partial<ClientServiceRow["client_service_period"][number]> = {},
) {
  return {
    id: starts_on,
    sold_on: starts_on,
    starts_on,
    ends_on,
    price_without_vat: 13.8,
    vat_rate: 0,
    cost_without_vat: 2,
    written_off_on: null,
    created_at: `${starts_on}T10:00:00Z`,
    client_payment: PAID,
    ...overrides,
  };
}

function service(overrides: Partial<ClientServiceRow> = {}): ClientServiceRow {
  return {
    id: "cs1",
    detail: null,
    status: "active",
    auto_bill: true,
    cancelled_at: null,
    renews_every_value: 1,
    renews_every_unit: "month",
    service: { name: "Facturación electrónica" },
    client: { id: "c1", name: "Ana" },
    client_service_period: [period("2026-10-12", "2026-11-12")],
    ...overrides,
  };
}

const starts = (row: ClientServiceRow, today: string) =>
  missingPeriods([row], today).map((created) => created.starts_on);

describe("missingPeriods", () => {
  it("creates the missed month with the price of the previous one", () => {
    expect(missingPeriods([service()], "2026-12-02")).toEqual([
      {
        client_service_id: "cs1",
        sold_on: "2026-11-12",
        starts_on: "2026-11-12",
        ends_on: "2026-12-12",
        price_without_vat: 13.8,
        vat_rate: 0,
        cost_without_vat: 2,
      },
    ]);
  });

  it("creates it the day it starts, not before", () => {
    expect(starts(service(), "2026-11-11")).toEqual([]);
    expect(starts(service(), "2026-11-12")).toEqual(["2026-11-12"]);
  });

  it("stops at two unpaid periods", () => {
    expect(starts(service(), "2027-06-01")).toEqual([
      "2026-11-12",
      "2026-12-12",
    ]);
    const owing = service({
      client_service_period: [
        period("2026-10-12", "2026-11-12", { client_payment: [] }),
      ],
    });
    expect(starts(owing, "2027-06-01")).toEqual(["2026-11-12"]);
  });

  it("stops after a period marked as no pagará", () => {
    const lost = service({
      client_service_period: [
        period("2026-10-12", "2026-11-12", {
          client_payment: [],
          written_off_on: "2026-11-20",
        }),
      ],
    });
    expect(starts(lost, "2026-12-02")).toEqual([]);
  });

  it("leaves out services that do not charge on their own", () => {
    for (const row of [
      service({ auto_bill: false }),
      service({ status: "cancelled" }),
      service({ renews_every_value: null, renews_every_unit: null }),
      service({ client_service_period: [period("2026-10-12", null)] }),
      service({ client_service_period: [] }),
    ]) {
      expect(starts(row, "2026-12-02")).toEqual([]);
    }
  });
});

describe("upcomingCharges", () => {
  it("lists the next 30 days without counting them as debt", () => {
    const row = service({
      client_service_period: [period("2026-11-12", "2026-12-12")],
    });
    const charges = upcomingCharges([row], "2026-12-02");
    expect(charges).toMatchObject([{ day: "2026-12-12", totalCents: 1380 }]);
    expect(chargeLine(charges[0]!)).toBe(
      "Ana: Facturación electrónica. 12 de diciembre de 2026. $13,80.",
    );
    expect(upcomingCharges([row], "2026-11-11")).toEqual([]);
  });
});

describe("pausedServices and Por vencer", () => {
  const owing = service({
    client_service_period: [
      period("2026-10-12", "2026-11-12", { client_payment: [] }),
      period("2026-11-12", "2026-12-12", { client_payment: [] }),
    ],
  });

  it("says why a service stopped charging", () => {
    expect(pausedServices([service(), owing])).toMatchObject([
      { client: "Ana", reason: "Debe 2 períodos o más" },
    ]);
    expect(pausedServices([{ ...owing, auto_bill: false }])).toEqual([]);
  });

  it("keeps a paused service in Por vencer, not one that charges itself", () => {
    expect(dueReport([service()], [], "2026-12-02").clients).toEqual([]);
    expect(dueReport([owing], [], "2026-12-02").clients).toHaveLength(1);
  });
});

describe("createMissingPeriods", () => {
  const env = { supabaseUrl: "https://db.test", secretKey: "secret" };
  const now = new Date("2026-12-02T05:10:00Z");

  it("inserts what is missing, ignoring periods that already exist", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([service()]))
      .mockResolvedValueOnce(Response.json([{ id: "new" }]));
    expect(await createMissingPeriods(env, fetchImpl, now)).toBe(1);
    const [url, init] = fetchImpl.mock.calls[1]!;
    expect(String(url)).toContain("on_conflict=client_service_id%2Cstarts_on");
    expect(new Headers(init?.headers).get("Prefer")).toContain(
      "resolution=ignore-duplicates",
    );
    expect(JSON.parse(String(init?.body))).toHaveLength(1);
  });

  it("writes nothing when nothing is missing", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([]));
    expect(await createMissingPeriods(env, fetchImpl, now)).toBe(0);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("fails when the database does, so Netlify logs it", async () => {
    const failing = vi.fn<typeof fetch>(
      async () => new Response(null, { status: 500 }),
    );
    await expect(createMissingPeriods(env, failing, now)).rejects.toThrow(
      "HTTP 500",
    );
    const insertFails = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json([service()]))
      .mockResolvedValueOnce(new Response(null, { status: 409 }));
    await expect(createMissingPeriods(env, insertFails, now)).rejects.toThrow(
      "HTTP 409",
    );
  });
});
