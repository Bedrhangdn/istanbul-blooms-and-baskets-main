import { describe, expect, it } from "vitest";
import {
  DELIVERY_CITY,
  EMPTY_ADDRESS,
  ISTANBUL_DISTRICTS,
  validateAddress,
} from "@/lib/delivery-address";

describe("Istanbul delivery addresses", () => {
  it("only accepts Istanbul and a known district", () => {
    const valid = validateAddress({
      ...EMPTY_ADDRESS,
      title: "Ev",
      full_name: "Ay\u015fe Y\u0131lmaz",
      phone: "05321234567",
      district: "Kad\u0131k\u00f6y",
      address_line: "Cafera\u011fa Mahallesi, \u0130stanbul",
    });
    expect(valid.data?.city).toBe(DELIVERY_CITY);
    expect(ISTANBUL_DISTRICTS).toContain("Kad\u0131k\u00f6y");
    expect(
      validateAddress({
        ...EMPTY_ADDRESS,
        title: "Ev",
        full_name: "Ay\u015fe Y\u0131lmaz",
        phone: "05321234567",
        city: "Ankara",
        district: "\u00c7ankaya",
        address_line: "Uzun bir a\u00e7\u0131k adres",
      }).errors.city,
    ).toContain("\u0130stanbul");
  });
});
