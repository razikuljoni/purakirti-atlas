import { describe, expect, it } from "vitest";
import { formatKm, haversineKm } from "./geo";

describe("haversineKm", () => {
  it("is zero for identical points", () => {
    expect(haversineKm({ lat: 23.81, lng: 90.41 }, { lat: 23.81, lng: 90.41 })).toBe(0);
  });
  it("Dhaka to Chattogram is roughly 215 km straight-line", () => {
    const km = haversineKm({ lat: 23.8103, lng: 90.4125 }, { lat: 22.3569, lng: 91.7832 });
    expect(km).toBeGreaterThan(205);
    expect(km).toBeLessThan(225);
  });
  it("Sixty Dome to Singar Mosque is a short walk-scale leg", () => {
    const km = haversineKm(
      { lat: 22.674472, lng: 89.741833 },
      { lat: 22.672806, lng: 89.7425 },
    );
    expect(km).toBeGreaterThan(0.1);
    expect(km).toBeLessThan(0.35);
  });
});

describe("formatKm", () => {
  it("uses metres under 1 km", () => {
    expect(formatKm(0.42)).toBe("420 m");
    expect(formatKm(4.37)).toBe("4.4 km");
    expect(formatKm(55.99)).toBe("56 km");
  });
});
