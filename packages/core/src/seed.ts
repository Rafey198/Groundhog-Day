import type {
  AuditorDiagnosis,
  DemoScenario,
  FailurePattern,
  ReplayOutcome,
  RulePatch,
  WorkflowMetaTool,
  WorkflowRun
} from "./schemas";

export const demoScenarios: DemoScenario[] = [
  {
    id: "price-header-alias",
    title: "Product table header drift",
    failureClass: "table_alias_mismatch",
    taskType: "extract_product_prices",
    domain: "demo.groundhog.local",
    path: "/catalog",
    description:
      "A product table changes the Price column to Current Price. The worker fails once, then the auditor learns a scoped alias rule.",
    expectedRepair: "Map Current Price back to Price and require currency evidence before success."
  },
  {
    id: "selector-label-drift",
    title: "Button label and selector drift",
    failureClass: "selector_drift",
    taskType: "start_export",
    domain: "demo.groundhog.local",
    path: "/exports",
    description:
      "A brittle #download-report selector disappears when the button label changes from Download report to Export report.",
    expectedRepair: "Use a semantic locator ladder with accessible role, nearby heading, and text similarity."
  },
  {
    id: "modal-loop-guard",
    title: "Modal layout loop",
    failureClass: "looping_behavior",
    taskType: "dismiss_modal_and_continue",
    domain: "demo.groundhog.local",
    path: "/checkout",
    description:
      "A promotional modal moves its close control. The worker keeps clicking the same dead area until the loop validator freezes the trace.",
    expectedRepair: "Add a loop stop condition, modal close search, and checkpoint backtrack rule."
  }
];

const createdAt = "2026-07-08T00:00:00.000+05:00";

export const seededRules: RulePatch[] = [
  {
    id: "rule-price-current-price-alias",
    title: "Treat Current Price as Price in catalog tables",
    scope: {
      domain: "demo.groundhog.local",
      pathPattern: "/catalog",
      taskType: "extract_product_prices",
      pageFingerprint: "catalog-table-v2"
    },
    trigger: {
      failureClass: "table_alias_mismatch",
      when: "A required Price column is absent but a semantically equivalent Current Price column exists.",
      evidence: ["DOM table headers: Product, Current Price, Stock", "Validator expected Price currency values."]
    },
    remedy: {
      type: "alias_map",
      description: "Normalize Current Price to Price before extraction and preserve source header provenance.",
      selectorStrategy: ["table[aria-label='Products']", "thead th", "text similarity >= 0.82"],
      aliasMap: {
        "Current Price": "Price"
      },
      maxAttempts: 2,
      requiresHumanApproval: false
    },
    validator: {
      type: "trace_slice_replay",
      description: "Replay the extraction step and require sku, name, and currency-formatted price cells.",
      assertions: ["Rows contain sku", "Price values match /^[$][0-9]/", "No null price cells"]
    },
    confidence: 0.91,
    provenance: {
      runId: "run-price-001",
      stepId: "step-read-table",
      auditorVersion: "auditor.prompt.v1",
      traceDigest: "trc-7be43a18",
      createdAt,
      replayId: "replay-price-001"
    },
    status: "active",
    expiresAt: "2026-10-08T00:00:00.000+05:00",
    promotionCandidate: true,
    riskLevel: "low"
  },
  {
    id: "rule-export-semantic-locator",
    title: "Resolve export action by semantic button intent",
    scope: {
      domain: "demo.groundhog.local",
      pathPattern: "/exports",
      taskType: "start_export",
      pageFingerprint: "exports-action-bar-v3"
    },
    trigger: {
      failureClass: "selector_drift",
      when: "The configured export selector fails but a button with similar accessible intent is visible.",
      evidence: ["#download-report not found", "role=button name='Export report' visible"]
    },
    remedy: {
      type: "semantic_locator",
      description: "Prefer role/name locators, then nearby heading text, then Stagehand semantic fallback if enabled.",
      selectorStrategy: [
        "getByRole('button', { name: /export|download/i })",
        "button:near(:text('Quarterly report'))",
        "stagehand.act('start the report export')"
      ],
      maxAttempts: 3,
      requiresHumanApproval: false
    },
    validator: {
      type: "post_condition",
      description: "Export is considered started only when the status toast and job id are visible.",
      assertions: ["Toast contains Export queued", "Job id matches /^exp_/"]
    },
    confidence: 0.84,
    provenance: {
      runId: "run-export-004",
      stepId: "step-click-export",
      auditorVersion: "auditor.prompt.v1",
      traceDigest: "trc-a229cf10",
      createdAt,
      replayId: "replay-export-002"
    },
    status: "active",
    expiresAt: "2026-09-08T00:00:00.000+05:00",
    promotionCandidate: false,
    riskLevel: "medium"
  },
  {
    id: "rule-modal-loop-stop",
    title: "Stop repeated modal dead-click loops",
    scope: {
      domain: "demo.groundhog.local",
      pathPattern: "/checkout",
      taskType: "dismiss_modal_and_continue",
      pageFingerprint: "checkout-modal-v5"
    },
    trigger: {
      failureClass: "looping_behavior",
      when: "The same click target repeats three times without DOM progress while a modal remains visible.",
      evidence: ["Click coordinates repeated 3x", "DOM hash unchanged", "Validator saw modal still blocking checkout"]
    },
    remedy: {
      type: "modal_recovery",
      description: "Stop the loop, search for modal close affordances by role and label, then backtrack to checkpoint.",
      selectorStrategy: [
        "getByRole('button', { name: /close|dismiss|not now/i })",
        "[aria-label*='close' i]",
        "Escape key fallback"
      ],
      maxAttempts: 2,
      requiresHumanApproval: false
    },
    validator: {
      type: "loop_guard",
      description: "Recovery passes only when modal is gone and checkout CTA is interactable.",
      assertions: ["Modal absent", "Checkout CTA enabled", "DOM hash changed after recovery"]
    },
    confidence: 0.79,
    provenance: {
      runId: "run-modal-012",
      stepId: "step-dismiss-modal",
      auditorVersion: "auditor.prompt.v1",
      traceDigest: "trc-62bb10ef",
      createdAt,
      replayId: "replay-modal-003"
    },
    status: "quarantined",
    expiresAt: "2026-08-08T00:00:00.000+05:00",
    promotionCandidate: false,
    quarantineReason: "Replay found one checkout variant where Escape opened account search instead.",
    riskLevel: "medium"
  },
  {
    id: "rule-old-timeout-budget",
    title: "Legacy timeout extension for slow catalog pages",
    scope: {
      domain: "demo.groundhog.local",
      pathPattern: "/catalog",
      taskType: "extract_product_prices"
    },
    trigger: {
      failureClass: "timeout",
      when: "Catalog table did not settle after ten seconds.",
      evidence: ["Old synthetic trace from pre-cache rollout"]
    },
    remedy: {
      type: "timeout_budget",
      description: "Increase wait budget to thirty seconds.",
      selectorStrategy: ["waitForLoadState('networkidle')"],
      maxAttempts: 1,
      requiresHumanApproval: false
    },
    validator: {
      type: "post_condition",
      description: "Table appears within extended timeout.",
      assertions: ["Product table visible"]
    },
    confidence: 0.42,
    provenance: {
      runId: "run-catalog-legacy",
      stepId: "step-wait-table",
      auditorVersion: "auditor.prompt.v0",
      traceDigest: "trc-0011aa99",
      createdAt: "2026-03-01T00:00:00.000+05:00"
    },
    status: "expired",
    expiresAt: "2026-05-01T00:00:00.000+05:00",
    promotionCandidate: false,
    riskLevel: "medium"
  }
];

export const seededReplayOutcomes: ReplayOutcome[] = [
  {
    id: "replay-price-001",
    runId: "run-price-001",
    ruleId: "rule-price-current-price-alias",
    passed: true,
    reason: "Trace-slice replay extracted all prices after alias normalization.",
    evidence: ["3/3 rows matched price schema", "Validator evidence attached to retry run"],
    startedAt: "2026-07-08T00:00:09.100+05:00",
    endedAt: "2026-07-08T00:00:11.850+05:00"
  },
  {
    id: "replay-export-002",
    runId: "run-export-004",
    ruleId: "rule-export-semantic-locator",
    passed: true,
    reason: "Role/name locator found the changed Export report button and produced job id exp_482.",
    evidence: ["Toast: Export queued", "Network event: /api/exports exp_482"],
    startedAt: "2026-07-08T00:06:19.100+05:00",
    endedAt: "2026-07-08T00:06:21.480+05:00"
  },
  {
    id: "replay-modal-003",
    runId: "run-modal-012",
    ruleId: "rule-modal-loop-stop",
    passed: false,
    reason: "Escape fallback conflicted with account search shortcut on checkout variant B.",
    evidence: ["Modal remained visible", "Account search opened"],
    startedAt: "2026-07-08T00:10:04.000+05:00",
    endedAt: "2026-07-08T00:10:07.200+05:00"
  }
];

const priceDiagnosis: AuditorDiagnosis = {
  id: "diag-price-001",
  runId: "run-price-001",
  failureClass: "table_alias_mismatch",
  rootCause: "The worker used a hard Price header requirement. The page shipped an equivalent Current Price header.",
  evidence: [
    "Header set changed from Product, Price, Stock to Product, Current Price, Stock.",
    "The validator blocked final success because extracted price was undefined for every row."
  ],
  proposedRule: seededRules[0]!,
  confidence: 0.91
};

export const seededRuns: WorkflowRun[] = [
  {
    id: "run-price-001",
    taskType: "extract_product_prices",
    title: "Extract prices from changed catalog table",
    domain: "demo.groundhog.local",
    path: "/catalog",
    status: "repaired",
    mode: "demo",
    startedAt: "2026-07-08T00:00:00.000+05:00",
    endedAt: "2026-07-08T00:00:17.240+05:00",
    workerModel: "mock-worker-json-v1",
    auditorModel: "mock-auditor-json-v1",
    costUsd: 0,
    activeRuleIds: ["rule-price-current-price-alias"],
    recoveredByRuleId: "rule-price-current-price-alias",
    events: [
      {
        id: "evt-001",
        runId: "run-price-001",
        type: "worker_plan",
        title: "Plan emitted",
        summary: "Worker planned to open catalog, locate table, extract Product, Price, and Stock.",
        ts: "2026-07-08T00:00:00.400+05:00",
        metadata: { jsonOnly: true }
      },
      {
        id: "evt-002",
        runId: "run-price-001",
        stepId: "step-read-table",
        type: "step_failed",
        title: "Header validation failed",
        summary: "Required Price header was absent. Found Current Price instead.",
        ts: "2026-07-08T00:00:04.900+05:00",
        metadata: { foundHeaders: ["Product", "Current Price", "Stock"] }
      },
      {
        id: "evt-003",
        runId: "run-price-001",
        stepId: "step-read-table",
        type: "local_recovery",
        title: "Local recovery exhausted",
        summary: "Search and retry budget could not prove the table schema matched the contract.",
        ts: "2026-07-08T00:00:07.200+05:00",
        metadata: { retries: 2 }
      },
      {
        id: "evt-004",
        runId: "run-price-001",
        type: "trace_frozen",
        title: "Trace frozen",
        summary: "Worker stopped before claiming success and handed structured evidence to the auditor.",
        ts: "2026-07-08T00:00:08.000+05:00",
        metadata: { digest: "trc-7be43a18" }
      },
      {
        id: "evt-005",
        runId: "run-price-001",
        type: "auditor_diagnosis",
        title: "Auditor classified table alias mismatch",
        summary: "Auditor proposed a scoped alias rule for Current Price -> Price.",
        ts: "2026-07-08T00:00:09.000+05:00",
        metadata: { failureClass: "table_alias_mismatch", confidence: 0.91 }
      },
      {
        id: "evt-006",
        runId: "run-price-001",
        type: "replay_passed",
        title: "Trace-slice replay passed",
        summary: "Replay extracted all expected prices using the candidate rule.",
        ts: "2026-07-08T00:00:11.850+05:00",
        metadata: { replayId: "replay-price-001" }
      },
      {
        id: "evt-007",
        runId: "run-price-001",
        type: "checkpoint_retry",
        title: "Original run retried from checkpoint",
        summary: "Worker resumed at table extraction with the activated alias rule in scope.",
        ts: "2026-07-08T00:00:13.000+05:00",
        metadata: { checkpoint: "after-navigation" }
      },
      {
        id: "evt-008",
        runId: "run-price-001",
        type: "run_succeeded",
        title: "Run succeeded with validator evidence",
        summary: "Final output included three products with currency values and source header provenance.",
        ts: "2026-07-08T00:00:17.240+05:00",
        metadata: { rows: 3 }
      }
    ],
    spans: [
      {
        id: "span-plan",
        runId: "run-price-001",
        name: "worker.plan",
        status: "ok",
        startedAt: "2026-07-08T00:00:00.100+05:00",
        endedAt: "2026-07-08T00:00:00.400+05:00",
        attributes: { model: "mock-worker-json-v1" }
      },
      {
        id: "span-read-table",
        runId: "run-price-001",
        name: "browser.table.extract",
        status: "error",
        startedAt: "2026-07-08T00:00:03.000+05:00",
        endedAt: "2026-07-08T00:00:04.900+05:00",
        attributes: { selector: "table[aria-label='Products']" }
      },
      {
        id: "span-audit",
        runId: "run-price-001",
        name: "auditor.diagnose",
        status: "ok",
        startedAt: "2026-07-08T00:00:08.010+05:00",
        endedAt: "2026-07-08T00:00:09.000+05:00",
        attributes: { failureClass: "table_alias_mismatch" }
      },
      {
        id: "span-replay",
        runId: "run-price-001",
        name: "replay.trace_slice",
        status: "ok",
        startedAt: "2026-07-08T00:00:09.100+05:00",
        endedAt: "2026-07-08T00:00:11.850+05:00",
        attributes: { ruleId: "rule-price-current-price-alias" }
      }
    ],
    validators: [
      {
        id: "val-price-before",
        stepId: "step-read-table",
        passed: false,
        description: "Required output schema contains Price for each product row.",
        evidence: ["Price missing in all extracted rows"],
        expected: "Price column exists",
        actual: "Current Price column exists"
      },
      {
        id: "val-price-after",
        stepId: "step-read-table-retry",
        passed: true,
        description: "Every row has sku, name, and price after alias normalization.",
        evidence: ["SKU-1 $19.00", "SKU-2 $44.00", "SKU-3 $12.50"],
        expected: "3 valid rows",
        actual: "3 valid rows"
      }
    ],
    screenshots: [
      {
        id: "shot-price-failure",
        stepId: "step-read-table",
        label: "Table header drift",
        path: "screenshots/demo/run-price-001-header.png",
        width: 1440,
        height: 900,
        capturedAt: "2026-07-08T00:00:04.800+05:00"
      }
    ],
    domSnapshots: [
      {
        id: "dom-price-table",
        stepId: "step-read-table",
        url: "https://demo.groundhog.local/catalog",
        title: "Demo Product Catalog",
        hash: "dom-1902aac8",
        capturedAt: "2026-07-08T00:00:04.700+05:00",
        excerpt: "<th>Product</th><th>Current Price</th><th>Stock</th>"
      }
    ],
    auditorDiagnosis: priceDiagnosis,
    replayOutcome: seededReplayOutcomes[0]!
  },
  {
    id: "run-export-004",
    taskType: "start_export",
    title: "Start quarterly export after button label drift",
    domain: "demo.groundhog.local",
    path: "/exports",
    status: "repaired",
    mode: "demo",
    startedAt: "2026-07-08T00:06:00.000+05:00",
    endedAt: "2026-07-08T00:06:25.800+05:00",
    workerModel: "mock-worker-json-v1",
    auditorModel: "mock-auditor-json-v1",
    costUsd: 0,
    activeRuleIds: ["rule-export-semantic-locator"],
    recoveredByRuleId: "rule-export-semantic-locator",
    events: [
      {
        id: "evt-export-1",
        runId: "run-export-004",
        type: "step_failed",
        title: "Selector not found",
        summary: "#download-report disappeared after label drift.",
        ts: "2026-07-08T00:06:05.200+05:00",
        metadata: { selector: "#download-report" }
      },
      {
        id: "evt-export-2",
        runId: "run-export-004",
        type: "auditor_diagnosis",
        title: "Auditor proposed semantic locator ladder",
        summary: "The visible Export report button matched task intent with role and text evidence.",
        ts: "2026-07-08T00:06:18.700+05:00",
        metadata: { failureClass: "selector_drift" }
      },
      {
        id: "evt-export-3",
        runId: "run-export-004",
        type: "run_succeeded",
        title: "Export queued",
        summary: "Retry produced job exp_482 and validator evidence.",
        ts: "2026-07-08T00:06:25.800+05:00",
        metadata: { jobId: "exp_482" }
      }
    ],
    spans: [],
    validators: [
      {
        id: "val-export",
        stepId: "step-click-export-retry",
        passed: true,
        description: "Export job id appears after action.",
        evidence: ["exp_482"]
      }
    ],
    screenshots: [],
    domSnapshots: [],
    replayOutcome: seededReplayOutcomes[1]!
  },
  {
    id: "run-modal-012",
    taskType: "dismiss_modal_and_continue",
    title: "Recover from modal dead-click loop",
    domain: "demo.groundhog.local",
    path: "/checkout",
    status: "failed",
    mode: "demo",
    startedAt: "2026-07-08T00:09:45.000+05:00",
    endedAt: "2026-07-08T00:10:07.200+05:00",
    workerModel: "mock-worker-json-v1",
    auditorModel: "mock-auditor-json-v1",
    costUsd: 0,
    activeRuleIds: [],
    events: [
      {
        id: "evt-modal-1",
        runId: "run-modal-012",
        type: "validator_failed",
        title: "Loop validator froze the worker",
        summary: "The same modal click repeated three times with no DOM progress.",
        ts: "2026-07-08T00:09:59.200+05:00",
        metadata: { repeatedClicks: 3 }
      },
      {
        id: "evt-modal-2",
        runId: "run-modal-012",
        type: "replay_failed",
        title: "Candidate stayed quarantined",
        summary: "Replay failed on a checkout variant, so the rule was not auto-activated.",
        ts: "2026-07-08T00:10:07.200+05:00",
        metadata: { replayId: "replay-modal-003" }
      }
    ],
    spans: [],
    validators: [
      {
        id: "val-loop",
        stepId: "step-dismiss-modal",
        passed: false,
        description: "The DOM hash must change after a modal dismissal attempt.",
        evidence: ["dom hash unchanged across three attempts"]
      }
    ],
    screenshots: [],
    domSnapshots: [],
    replayOutcome: seededReplayOutcomes[2]!
  }
];

export const seededFailurePatterns: FailurePattern[] = [
  {
    id: "fail-table-alias",
    failureClass: "table_alias_mismatch",
    domain: "demo.groundhog.local",
    pathPattern: "/catalog",
    taskType: "extract_product_prices",
    signature: "missing required price header current price present",
    summary: "Product tables often rename Price to Current Price during merchandising tests.",
    lastSeenAt: "2026-07-08T00:00:04.900+05:00",
    recurrenceCount: 5
  },
  {
    id: "fail-selector-export",
    failureClass: "selector_drift",
    domain: "demo.groundhog.local",
    pathPattern: "/exports",
    taskType: "start_export",
    signature: "download report selector missing export report button visible",
    summary: "Export workflows are brittle when product copy changes action labels.",
    lastSeenAt: "2026-07-08T00:06:05.200+05:00",
    recurrenceCount: 3
  },
  {
    id: "fail-modal-loop",
    failureClass: "looping_behavior",
    domain: "demo.groundhog.local",
    pathPattern: "/checkout",
    taskType: "dismiss_modal_and_continue",
    signature: "repeated click unchanged dom modal visible",
    summary: "Workers can loop on modal close controls after layout experiments.",
    lastSeenAt: "2026-07-08T00:09:59.200+05:00",
    recurrenceCount: 2
  }
];

export const seededMetaTools: WorkflowMetaTool[] = [
  {
    id: "meta-catalog-table-extractor",
    title: "Catalog table extractor with governed header aliases",
    sourceRuleId: "rule-price-current-price-alias",
    scope: {
      domain: "demo.groundhog.local",
      pathPattern: "/catalog",
      taskType: "extract_product_prices"
    },
    createdAt,
    successCount: 4,
    description:
      "Deterministic extractor that normalizes approved table aliases before schema validation."
  }
];

export function getRunById(id: string) {
  return seededRuns.find((run) => run.id === id);
}

export function getScenarioById(id: DemoScenario["id"]) {
  return demoScenarios.find((scenario) => scenario.id === id);
}
