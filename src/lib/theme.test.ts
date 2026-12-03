import { describe, it, expect } from "vitest"
import { resolveTheme, readOverride, themeInitScript } from "./theme"

describe("resolveTheme", () => {
  it("uses local hour when no override", () => {
    expect(resolveTheme(6, null)).toBe("day")
    expect(resolveTheme(18, null)).toBe("day")
    expect(resolveTheme(19, null)).toBe("night")
    expect(resolveTheme(5, null)).toBe("night")
    expect(resolveTheme(0, undefined)).toBe("night")
  })
  it("valid override wins, invalid ignored", () => {
    expect(resolveTheme(23, "day")).toBe("day")
    expect(resolveTheme(12, "night")).toBe("night")
    expect(resolveTheme(12, "bogus")).toBe("day")
  })
})

describe("readOverride", () => {
  it("reads valid values", () => {
    expect(readOverride({ getItem: () => "night" })).toBe("night")
    expect(readOverride({ getItem: () => "day" })).toBe("day")
  })
  it("returns null for invalid, throwing or missing storage", () => {
    expect(readOverride({ getItem: () => "purple" })).toBeNull()
    expect(
      readOverride({
        getItem: () => {
          throw new Error("SecurityError")
        },
      }),
    ).toBeNull()
    expect(readOverride(undefined)).toBeNull()
  })
})

describe("themeInitScript", () => {
  const run = (storage: unknown, hour: number) => {
    const document = { documentElement: { dataset: {} as Record<string, string> } }
    const DateStub = function () {
      return { getHours: () => hour }
    }
    new Function("document", "localStorage", "Date", themeInitScript)(document, storage, DateStub)
    return document.documentElement.dataset.theme
  }
  it("falls back to hour when localStorage throws", () => {
    const ls = { getItem: () => { throw new Error("x") } }
    expect(run(ls, 21)).toBe("night")
    expect(run(ls, 12)).toBe("day")
  })
  it("honors override", () => {
    expect(run({ getItem: () => "day" }, 21)).toBe("day")
  })
})
