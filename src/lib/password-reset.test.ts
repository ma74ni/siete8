import { describe, expect, it } from "vitest";

import {
  messageFor,
  NEW_PASSWORD_ERRORS,
  newPasswordError,
  newPasswordForm,
  RECOVER_MESSAGES,
  recoverForm,
} from "./password-reset";

describe("recoverForm", () => {
  it("asks for a valid email", () => {
    expect(recoverForm.safeParse({ email: "hola@siete8.com" }).success).toBe(
      true,
    );
    expect(recoverForm.safeParse({ email: "hola" }).success).toBe(false);
    expect(recoverForm.safeParse({}).success).toBe(false);
  });
});

describe("newPasswordForm", () => {
  const check = (password: string, confirmation = password) =>
    newPasswordError(newPasswordForm.safeParse({ password, confirmation }));

  it("accepts 8 to 72 characters typed twice", () => {
    expect(check("12345678")).toBeNull();
    expect(check("a".repeat(72))).toBeNull();
  });

  it("rejects a password that is too short or too long", () => {
    expect(check("1234567")).toBe("corta");
    expect(check("")).toBe("corta");
    expect(check("a".repeat(73))).toBe("corta");
  });

  it("rejects two different passwords", () => {
    expect(check("12345678", "12345679")).toBe("distintas");
  });
});

describe("messageFor", () => {
  it("shows only the known messages", () => {
    expect(messageFor(RECOVER_MESSAGES, "enlace")).toBe(
      RECOVER_MESSAGES.enlace,
    );
    expect(messageFor(NEW_PASSWORD_ERRORS, ["distintas", "x"])).toBe(
      NEW_PASSWORD_ERRORS.distintas,
    );
    expect(messageFor(RECOVER_MESSAGES, "<script>")).toBeNull();
    expect(messageFor(RECOVER_MESSAGES, "toString")).toBeNull();
    expect(messageFor(RECOVER_MESSAGES, undefined)).toBeNull();
  });
});
