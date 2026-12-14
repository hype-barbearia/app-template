import { describe, expect, it } from "vitest"

import { safeNextPath } from "./redirect"

describe("safeNextPath", () => {
  it("aceita caminhos internos", () => {
    expect(safeNextPath("/app")).toBe("/app")
    expect(safeNextPath("/app/configuracoes?aba=1")).toBe("/app/configuracoes?aba=1")
  })

  it.each([
    ["URL absoluta", "https://evil.example"],
    ["protocolo relativo", "//evil.example"],
    ["barra invertida", "/\\evil.example"],
    ["sem barra inicial", "app"],
    ["caractere de controle", "/\tapp"],
    ["vazio", ""],
    ["não string", 42],
  ])("rejeita %s", (_caso, valor) => {
    expect(safeNextPath(valor)).toBe("/app")
  })
})
