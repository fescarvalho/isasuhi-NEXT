import { describe, it, expect } from "vitest";
import { normalizePhone, formatPhone, isValidPhone } from "../phone";

describe("utils/phone", () => {
  describe("normalizePhone", () => {
    it("remove máscara e mantém apenas dígitos", () => {
      expect(normalizePhone("(22) 99999-8888")).toBe("22999998888");
      expect(normalizePhone("22 3841-1234")).toBe("2238411234");
    });

    it("remove o DDI 55 quando colado com código do Brasil", () => {
      expect(normalizePhone("+55 (22) 99999-8888")).toBe("22999998888");
      expect(normalizePhone("552238411234")).toBe("2238411234");
    });

    it("limita a 11 dígitos", () => {
      expect(normalizePhone("229999988881234")).toBe("22999998888");
    });
  });

  describe("formatPhone", () => {
    it("formata progressivamente celular e fixo", () => {
      expect(formatPhone("")).toBe("");
      expect(formatPhone("22")).toBe("(22");
      expect(formatPhone("229999")).toBe("(22) 9999");
      expect(formatPhone("2238411234")).toBe("(22) 3841-1234");
      expect(formatPhone("22999998888")).toBe("(22) 99999-8888");
      expect(formatPhone("+55 (22) 99999-8888")).toBe("(22) 99999-8888");
    });
  });

  describe("isValidPhone", () => {
    it("valida celulares e fixos brasileiros", () => {
      expect(isValidPhone("(22) 99999-8888")).toBe(true);
      expect(isValidPhone("2238411234")).toBe(true);
      expect(isValidPhone("+55 22 98157-3795")).toBe(true);
    });

    it("rejeita números inválidos ou incompletos", () => {
      expect(isValidPhone("")).toBe(false);
      expect(isValidPhone("999998888")).toBe(false); // sem DDD
      expect(isValidPhone("00999998888")).toBe(false); // DDD inválido
      expect(isValidPhone("22899998888")).toBe(false); // 11 dígitos sem 9 na frente
    });
  });
});
