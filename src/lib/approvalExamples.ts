// Short examples for the four classes in the published approval guide.
export const approvalExamples = {
  A: { action: "Read code", decision: "Read access", reason: "The agent can inspect files it has permission to read." },
  B: { action: "Edit code", decision: "Within the assigned task", reason: "The agent can edit its own branch and run tests there." },
  C: { action: "Merge code", decision: "Review required", reason: "The tests must pass and the designated reviewers must approve the change." },
  D: { action: "Grant access", decision: "Separate approval required", reason: "A named owner must approve the new permissions. A code review alone won’t do it." },
};
