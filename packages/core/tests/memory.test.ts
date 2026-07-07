import { describe, expect, it } from "vitest";
import { retrieveScopedRules, retrieveSimilarFailures, seededFailurePatterns, seededRules } from "../src";

describe("memory retrieval", () => {
  it("retrieves only scoped active rules", () => {
    const rules = retrieveScopedRules(
      {
        domain: "demo.groundhog.local",
        path: "/catalog",
        taskType: "extract_product_prices"
      },
      seededRules
    );

    expect(rules.map((rule) => rule.id)).toContain("rule-price-current-price-alias");
    expect(rules.map((rule) => rule.status)).not.toContain("quarantined");
  });

  it("ranks similar failures by normalized task context", () => {
    const matches = retrieveSimilarFailures(
      {
        domain: "demo.groundhog.local",
        path: "/catalog",
        taskType: "extract_product_prices",
        query: "missing price header current price"
      },
      seededFailurePatterns
    );

    expect(matches[0]?.failure.id).toBe("fail-table-alias");
  });
});
