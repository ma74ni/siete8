import { describe, expect, it } from "vitest";

import {
  generalMessage,
  serviceMessage,
  signaturePlanMessage,
  whatsappChatUrl,
  whatsappUrl,
} from "./whatsapp";

describe("whatsappChatUrl", () => {
  it("adds Ecuador's code to local numbers and keeps international ones", () => {
    expect(whatsappChatUrl("099 123 4567")).toBe("https://wa.me/593991234567");
    expect(whatsappChatUrl("+593 99 123 4567")).toBe(
      "https://wa.me/593991234567",
    );
  });
});

describe("prefilled messages (COPY §2)", () => {
  it("general button", () => {
    expect(generalMessage()).toBe(
      "Hola, vengo del sitio de Siete8. Quiero información sobre:",
    );
  });

  it("service page", () => {
    expect(serviceMessage("Hosting")).toBe(
      "Hola, vengo del sitio de Siete8. Quiero información sobre Hosting.",
    );
  });

  it("signature plan row, with the final price while VAT is not charged", () => {
    expect(
      signaturePlanMessage({
        holder: "natural",
        validity: "1 año",
        priceWithoutVat: 20.69,
        vatRate: 0,
        chargesVat: false,
      }),
    ).toBe(
      "Hola, vengo del sitio de Siete8. Quiero una firma electrónica de persona natural con vigencia de 1 año ($20,69).",
    );
  });

  it("never says VAT while the switch is off, whatever the plan's rate", () => {
    expect(
      signaturePlanMessage({
        holder: "natural",
        validity: "1 año",
        priceWithoutVat: 17.99,
        vatRate: 0.15,
        chargesVat: false,
      }),
    ).not.toContain("IVA");
  });

  it("signature plan row, saying the price includes VAT when it is charged", () => {
    expect(
      signaturePlanMessage({
        holder: "legal_entity",
        validity: "2 años",
        priceWithoutVat: 29.99,
        vatRate: 0.15,
        chargesVat: true,
      }),
    ).toBe(
      "Hola, vengo del sitio de Siete8. Quiero una firma electrónica de representante legal con vigencia de 2 años ($34,49 con IVA).",
    );
  });
});

describe("whatsappUrl", () => {
  it("links to the given number with the encoded message", () => {
    const url = new URL(whatsappUrl(generalMessage(), "593967155626"));
    expect(url.origin + url.pathname).toBe("https://wa.me/593967155626");
    expect(url.searchParams.get("text")).toBe(generalMessage());
  });

  it("encodes accents, $ and parentheses", () => {
    const url = whatsappUrl("Firma electrónica ($8,04)", "593967155626");
    expect(url).toBe(
      "https://wa.me/593967155626?text=Firma%20electr%C3%B3nica%20(%248%2C04)",
    );
  });
});
