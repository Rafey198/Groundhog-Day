import { describe, expect, it } from "vitest";
import { runSelfCorrectionDemo } from "@groundhog/agents";

describe("self-correction demo runtime", () => {
  it("repairs the price header alias failure through replay validation", async () => {
    const result = await runSelfCorrectionDemo("price-header-alias");

    expect(result.failedRun.status).toBe("failed");
    expect(result.guard.accepted).toBe(true);
    expect(result.repairedRun.replayOutcome?.passed).toBe(true);
    expect(result.repairedRun.status).toBe("repaired");
    expect(result.repairedRun.recoveredByRuleId).toContain("candidate-price-header-alias");
  });

  it("quarantines a modal loop rule when replay fails", async () => {
    const result = await runSelfCorrectionDemo("modal-loop-guard");

    expect(result.repairedRun.replayOutcome?.passed).toBe(false);
    expect(result.repairedRun.status).toBe("failed");
    expect(result.repairedRun.activeRuleIds).toHaveLength(0);
  });
});
