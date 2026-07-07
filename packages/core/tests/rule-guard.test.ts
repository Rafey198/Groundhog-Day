import { describe, expect, it } from "vitest";
import { activateRuleAfterReplay, findDuplicateRule, guardRulePatch, seededReplayOutcomes, seededRules } from "../src";

describe("rule guard", () => {
  it("rejects invalid rule patches", () => {
    const result = guardRulePatch({ id: "x" });
    expect(result.accepted).toBe(false);
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("detects duplicate active rules", () => {
    const duplicate = findDuplicateRule(seededRules[0]!, [seededRules[0]!, seededRules[1]!]);
    expect(duplicate).toBeUndefined();

    const copy = {
      ...seededRules[0]!,
      id: "copy-rule"
    };
    expect(findDuplicateRule(copy, seededRules)?.id).toBe("rule-price-current-price-alias");
  });

  it("activates replay-passed candidates and promotes after repeated success", () => {
    const rule = {
      ...seededRules[0]!,
      id: "candidate-rule",
      status: "candidate" as const,
      promotionCandidate: false
    };
    const replay = {
      ...seededReplayOutcomes[0]!,
      ruleId: "candidate-rule",
      passed: true
    };
    const promoted = activateRuleAfterReplay(rule, replay, [replay, replay]);
    expect(promoted.status).toBe("promoted");
    expect(promoted.metaToolId).toBe("meta-candidate-rule");
  });
});
