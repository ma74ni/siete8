"use client";

import { useState } from "react";

import { Input, Label } from "@/components/form/controls";
import { money } from "@/lib/admin-forms";
import { formatPercent, formatPriceWithVat } from "@/lib/price";

/**
 * The price of a plan, a sale or a proforma. While Siete8 does not charge
 * VAT (the VAT switch is off) it is just "Precio", the final price, with a
 * hidden 0 % rate. With the switch on, or on a record that was made with
 * VAT, it is the price without VAT, its rate and the total (E4-03: "se
 * muestra la vista previa con IVA"). The total comes from the shared price
 * function, never computed here.
 */
export function PriceField({
  idPrefix,
  price,
  vatRate,
  chargesVat,
  fixedVat = false,
  previewLabel = "En el sitio",
}: {
  idPrefix: string;
  price: number;
  vatRate: number;
  /** The VAT switch of Configuración. */
  chargesVat: boolean;
  /** Plans: the rate comes from the switch and is not typed. */
  fixedVat?: boolean;
  /** "Con IVA" where the total is not what the site shows (clients). */
  previewLabel?: string;
}) {
  const [priceText, setPriceText] = useState(
    price.toFixed(2).replace(".", ","),
  );
  const [vatText, setVatText] = useState(formatPercent(vatRate));
  const showVat = chargesVat || vatRate > 0;

  const parsedPrice = money.safeParse(priceText);
  const vat = Number(vatText.replace(",", "."));
  const preview =
    parsedPrice.success && Number.isFinite(vat) && vat >= 0 && vat < 100
      ? formatPriceWithVat(parsedPrice.data, vat / 100)
      : "—";

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="flex w-32 flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-price`}>
          {showVat ? "Precio sin IVA" : "Precio"}
        </Label>
        <Input
          id={`${idPrefix}-price`}
          name="price_without_vat"
          inputMode="decimal"
          required
          numeric
          value={priceText}
          onChange={(event) => setPriceText(event.target.value)}
        />
      </div>
      {!fixedVat &&
        (showVat ? (
          <div className="flex w-20 flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-vat`}>IVA %</Label>
            <Input
              id={`${idPrefix}-vat`}
              name="vat_rate"
              inputMode="decimal"
              required
              numeric
              value={vatText}
              onChange={(event) => setVatText(event.target.value)}
            />
          </div>
        ) : (
          <input type="hidden" name="vat_rate" value="0" />
        ))}
      {showVat && (
        <p className="flex min-h-12 flex-col justify-center" aria-live="polite">
          <span className="text-small">{previewLabel}</span>
          <span className="font-medium tabular-nums">{preview}</span>
        </p>
      )}
    </div>
  );
}
