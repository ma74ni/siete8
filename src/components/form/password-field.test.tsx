import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PasswordField } from "@/components/form/password-field";

describe("PasswordField", () => {
  it("starts hidden, with an eye button that toggles it", () => {
    const markup = renderToStaticMarkup(
      <PasswordField label="Contraseña" name="password" required />,
    );
    expect(markup).toContain('<label for="field-password"');
    expect(markup).toContain('type="password"');
    expect(markup).toContain('name="password"');
    expect(markup).toMatch(
      /<button type="button"[^>]*aria-label="Mostrar contraseña"/,
    );
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).toContain('aria-controls="field-password"');
    // The button sits inside the box: the text never runs under it.
    expect(markup).toMatch(/<input[^>]*class="[^"]*\bpr-12\b/);
  });

  it("links the hint and the error to the box", () => {
    const markup = renderToStaticMarkup(
      <PasswordField
        label="Contraseña nueva"
        name="password"
        hint="Al menos 8 caracteres."
        error="Las contraseñas no coinciden."
      />,
    );
    expect(markup).toContain(
      'aria-describedby="field-password-hint field-password-error"',
    );
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain("Al menos 8 caracteres.");
  });
});
