export interface Ingredient {
  name: string;
  amount: string;
}

/** 拆出用量开头的数字，例如「1.5斤」→ 1.5 + 斤；「适量」没有数字，返回 null */
function parseAmount(amount: string): { value: number; unit: string } | null {
  const match = /^(\d+(?:\.\d+)?)\s*([^\d\s/.~-][^\d]*)?$/.exec(amount.trim());
  return match ? { value: Number(match[1]), unit: (match[2] ?? '').trim() } : null;
}

/**
 * 把多道菜的食材合并成购物清单。
 * 同名食材合并为一项：单位相同的用量按份数相加，无法相加的（单位不同、「适量」等）并列列出。
 */
export function buildShoppingNames(dishes: { ingredients: Ingredient[]; quantity: number }[]): string[] {
  const merged = new Map<string, { sums: Map<string, number>; ranges: string[]; vague: Set<string> }>();

  for (const { ingredients, quantity } of dishes) {
    for (const { name, amount } of ingredients) {
      let entry = merged.get(name);
      if (!entry) {
        entry = { sums: new Map(), ranges: [], vague: new Set() };
        merged.set(name, entry);
      }
      const parsed = parseAmount(amount);
      if (parsed) {
        entry.sums.set(parsed.unit, (entry.sums.get(parsed.unit) ?? 0) + parsed.value * quantity);
      } else if (/\d/.test(amount)) {
        // 「1-2个」这类写法无法相乘，保留原文并标出份数
        entry.ranges.push(quantity > 1 ? `${amount}×${quantity}` : amount);
      } else if (amount) {
        entry.vague.add(amount);
      }
    }
  }

  return [...merged].map(([name, { sums, ranges, vague }]) => {
    // 去掉浮点误差，例如 0.1 + 0.2
    const exact = [...sums].map(([unit, value]) => `${Number(value.toFixed(2))}${unit}`).concat(ranges);
    // 已有具体用量时，不再附带「适量」
    const amounts = exact.length > 0 ? exact : [...vague];
    return amounts.length > 0 ? `${name} ${amounts.join(' + ')}` : name;
  });
}
