import ptBR from "../../../locales/pt-BR.json";
import en from "../../../locales/en.json";
import es from "../../../locales/es.json";

type Node = string | string[] | { [k: string]: Node };

function flatten(node: Node, prefix = ""): Record<string, string | string[]> {
  if (typeof node === "string" || Array.isArray(node)) return { [prefix]: node };
  return Object.entries(node).reduce((acc, [k, v]) => ({ ...acc, ...flatten(v, prefix ? `${prefix}.${k}` : k) }), {});
}

const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(",");
const base = flatten(ptBR as Node);

describe.each([
  ["en", en],
  ["es", es],
])("locale %s", (_name, dict) => {
  const other = flatten(dict as Node);

  it("has exactly the same keys as pt-BR", () => {
    expect(Object.keys(other).sort()).toEqual(Object.keys(base).sort());
  });

  it("keeps the same {{placeholders}} and list sizes", () => {
    for (const [key, value] of Object.entries(base)) {
      const v = other[key];
      if (Array.isArray(value)) expect([key, (v as string[]).length]).toEqual([key, value.length]);
      else expect([key, placeholders(v as string)]).toEqual([key, placeholders(value)]);
    }
  });
});
