import { describe, expect, it } from "vitest"

import {
  createOrganizationInput,
  keepsAtLeastOneOwner,
  slugWithSuffix,
  toSlug,
} from "./organization"

describe("toSlug", () => {
  it("remove acentos, pontuação e espaços", () => {
    expect(toSlug("Barbearia São João!")).toBe("barbearia-sao-joao")
  })

  it("não deixa hífens nas pontas", () => {
    expect(toSlug("  --Loja  ")).toBe("loja")
  })

  it("usa um padrão quando não sobra nenhum caractere válido", () => {
    expect(toSlug("!!!")).toBe("organizacao")
  })

  it("respeita o limite de 48 caracteres", () => {
    expect(toSlug("a".repeat(100))).toHaveLength(48)
  })
})

describe("slugWithSuffix", () => {
  it("mantém o slug na primeira tentativa", () => {
    expect(slugWithSuffix("loja", 1)).toBe("loja")
  })

  it("adiciona sufixo nas tentativas seguintes sem passar do limite", () => {
    expect(slugWithSuffix("loja", 3)).toBe("loja-3")
    expect(slugWithSuffix("a".repeat(48), 2)).toHaveLength(48)
  })
})

describe("keepsAtLeastOneOwner", () => {
  it("bloqueia remover o único owner", () => {
    expect(keepsAtLeastOneOwner(1, "owner")).toBe(false)
  })

  it("permite remover um owner quando há outro", () => {
    expect(keepsAtLeastOneOwner(2, "owner")).toBe(true)
  })

  it("permite remover membros comuns", () => {
    expect(keepsAtLeastOneOwner(1, "member")).toBe(true)
  })
})

describe("createOrganizationInput", () => {
  it("rejeita nomes curtos demais", () => {
    expect(createOrganizationInput.safeParse({ name: " a " }).success).toBe(false)
  })

  it("aceita e apara nomes válidos", () => {
    expect(createOrganizationInput.parse({ name: "  Hype  " })).toEqual({ name: "Hype" })
  })
})
