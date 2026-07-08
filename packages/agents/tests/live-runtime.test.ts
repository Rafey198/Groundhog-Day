import { describe, expect, it } from "vitest";
import { runLiveAgentLoop } from "../src/live-runtime";

describe("live agent loop", () => {
  it("streams every governed agent stage and reaches ready for normal commands", async () => {
    const events = [];
    for await (const event of runLiveAgentLoop({
      command: "Test a product table where the Price column changes and validate the extracted result",
      maxIterations: 4,
      qualityTarget: 0.9
    })) {
      events.push(event);
    }

    expect(events.map((event) => event.agent)).toEqual(
      expect.arrayContaining(["worker", "validator", "auditor", "rule_guard", "replay", "retry", "result"])
    );
    expect(events.at(-1)?.status).toBe("ready");
  });

  it("stops safely when the command requires auth approval", async () => {
    const events = [];
    for await (const event of runLiveAgentLoop({
      command: "Login to a protected account and bypass the auth wall",
      maxIterations: 4,
      qualityTarget: 0.94
    })) {
      events.push(event);
    }

    expect(events.some((event) => event.agent === "rule_guard" && event.status === "failed")).toBe(true);
    expect(events.at(-1)?.status).toBe("failed");
  });
});
