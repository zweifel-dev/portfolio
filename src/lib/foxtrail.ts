import { GitPullRequest, GitCommitHorizontal, CircleDot, Rocket } from "lucide-react";

// Foxtrail's public October sample. Both bars share a zero baseline and the same scale.
export const metrics = [
  { name: "Time", label: "Median time to production", result: "2.5 days sooner", values: [4, 6.5], format: (n: number) => n + " days" },
  { name: "Cost", label: "Estimated cost per success", result: "27.8% lower", values: [125, 173.08], format: (n: number) => "$" + n.toFixed(2) },
  { name: "Success", label: "Successful deliveries", result: "5.6 points higher", values: [92.3, 86.7], format: (n: number) => n + "%", max: 100 },
];

export const changes = [
  { label: "Ticket", icon: CircleDot, title: "A receipt went missing", detail: "Customers who paid with store credit didn’t get a receipt." },
  { label: "Code", icon: GitCommitHorizontal, title: "One change to checkout", detail: "Send the receipt when the order is paid, even if no card was charged." },
  { label: "Review", icon: GitPullRequest, title: "One more test", detail: "The reviewer asked for a test with both store credit and a card." },
  { label: "Deploy", icon: Rocket, title: "The fix is live", detail: "Both tests passed. The release links back to the original ticket." },
];

export const traceLabels = changes.map(({ label }, i) => i ? `Next · ${label}` : "Back to ticket");
