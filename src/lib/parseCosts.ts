export interface ModelCost {
  name: string;
  cost: number;
}

export interface ParseResult {
  models: ModelCost[];
  cheapestIndex: number;
}

/**
 * Parses a cost-per-1k-token list and returns the models sorted
 * along with the index of the cheapest model.
 *
 * Accepted formats (case-insensitive):
 *   "GPT-4o=15, Claude=12, Gemini=12"
 *   "GPT-4o: 15, Claude: 12"
 *   "GPT-4o 15\nClaude 12"
 *
 * Returns an empty models array if no valid entries are found.
 */
export function parseCosts(input: string): ParseResult {
  const models: ModelCost[] = [];

  if (!input.trim()) {
    return { models, cheapestIndex: -1 };
  }

  // Split on commas, newlines, or semicolons
  const entries = input
    .split(/[,;\n]/)
    .map((e) => e.trim())
    .filter((e) => e.length > 0);

  for (const entry of entries) {
    // Match: name followed by separator (= or :) then number, or name + space + number
    const match = entry.match(/^(.+?)[\s=:]+(-?\d+(?:\.\d+)?)\s*$/);
    if (match) {
      const name = match[1].trim();
      const cost = parseFloat(match[2]);
      if (name.length > 0 && !isNaN(cost) && cost >= 0) {
        models.push({ name, cost });
      }
    }
  }

  if (models.length === 0) {
    return { models, cheapestIndex: -1 };
  }

  // Find cheapest (lowest cost). First occurrence wins on ties.
  let cheapestIndex = 0;
  for (let i = 1; i < models.length; i++) {
    if (models[i].cost < models[cheapestIndex].cost) {
      cheapestIndex = i;
    }
  }

  return { models, cheapestIndex };
}
