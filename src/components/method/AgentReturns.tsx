import { useState } from "react";
import Choice from "@/components/Choice";

const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format;
const pct = (rate: number) => (100 * rate).toFixed(2) + "%";
const tickets = 100_000;

// Each pass is conditional on reaching it. The reviewer gets 98% right in each class.
function review(correct: number) {
  const acceptedCorrect = correct * .98;
  const acceptedDefect = (1 - correct) * .02;
  return { acceptedCorrect, acceptedDefect, returned: 1 - acceptedCorrect - acceptedDefect };
}

const initialRate = .912;
const feedbackRate = .97;
const first = review(initialRate);
const returns = tickets * first.returned;

export default function AgentReturns() {
  const [feedback, setFeedback] = useState(1);
  const retryRate = feedback ? feedbackRate : initialRate;
  const second = review(retryRate);
  const recovered = returns * second.acceptedCorrect;
  const delivered = first.acceptedCorrect + first.returned * second.acceptedCorrect;
  const escaped = first.acceptedDefect + first.returned * second.acceptedDefect;

  return (
    <section id="rework" aria-labelledby="return-title">
      <h3 id="return-title">When an agent sends work back</h3>
      <p>The review agent sends a failing test back to the coding agent. The fix passes on the second try. Count <strong>one ticket, two attempts and one recovery</strong>. The first attempt still failed.</p>
      <div className="return-loop" aria-hidden="true">
        <span>Coding agent</span>
        <svg viewBox="0 0 120 62" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 14H116m-9-9 9 9-9 9" />
          <path key={feedback} className="return-path" pathLength="1" d="M116 37Q116 54 93 54H26Q4 54 4 37m-1 1 10 8M4 37l-3 13" />
        </svg>
        <span>Review agent</span>
      </div>
      <p>In this example, the reviewer returns <strong>{count(returns)} of {count(tickets)}</strong> tickets. Every return gets one more attempt. Compare two ways to retry.</p>
      <Choice label="Feedback on the second attempt" items={["Original task only", "Task + failing test"]} current={feedback} onChange={setFeedback} />
      <p key={`assumption-${feedback}`} className="return-values">Assume the coding agent gets <strong>{retryRate * 100}%</strong> of those revisions right. The reviewer can still miss a defect or reject a good fix.</p>
      <dl key={`results-${feedback}`} className="return-values">
        <div><dt>Correct and accepted on the first try</dt><dd>{count(tickets * first.acceptedCorrect)}</dd></div>
        <div><dt>Recovered on the second try</dt><dd>{count(recovered)} ({pct(second.acceptedCorrect)})</dd></div>
        <div><dt>Accepted with a defect</dt><dd>{count(tickets * escaped)}</dd></div>
        <div><dt>Returned twice, sent to a person</dt><dd>{count(returns * second.returned)}</dd></div>
      </dl>
      <output aria-atomic="true"><span className="value-change" key={feedback}>{pct(delivered)}</span>
        <small>{count(tickets * delivered)} correct deliveries from {count(tickets)} tickets · {count(tickets + returns)} attempts</small>
      </output>
      <p>With these assumptions, sending the failing test back recovers <strong>{count(returns * (review(feedbackRate).acceptedCorrect - first.acceptedCorrect))} more tickets</strong> for the same number of attempts.</p>
      <details className="disclosure">
        <summary>How the return changes the math</summary>
        <p>For each attempt, divide by the tickets that reached it. Let c be the share correctly accepted, f the share accepted with a defect and r the share returned. Together they add up to 1.</p>
        <p>Assume 91.2% of first attempts are correct. On both passes, the reviewer accepts 98% of good changes and catches 98% of defects.</p>
        <div className="equation">c₁ = 0.912 × 0.98 = 0.89376<br/>f₁ = 0.088 × 0.02 = 0.00176<br/>r₁ = 1 − c₁ − f₁ = 0.10448</div>
        <p>Only the returned tickets can recover. Multiply their share by the chance of a correct acceptance on that second attempt.</p>
        <div key={feedback} className="equation return-values">c₂ = {retryRate} × 0.98 = {second.acceptedCorrect.toFixed(5)}<br/>A₂ = c₁ + r₁ × c₂ = {(delivered*100).toFixed(4)}%</div>
        <p>Defects that slip through account for f₁ + r₁ × f₂. The share still unresolved is r₁ × r₂. If you allow a third attempt, add r₁ × r₂ × c₃ to A₂. Counts above are rounded forecasts.</p>
      </details>
      <details className="disclosure">
        <summary>More than two attempts</summary>
        <p>Start with all tickets unresolved (N₀ = 1) and zero deliveries (A₀ = F₀ = 0). On attempt k, apply the new rates only to tickets still unresolved after the previous attempt.</p>
        <div className="equation">
          A<sub>k</sub> = A<sub>k−1</sub> + N<sub>k−1</sub> × c<sub>k</sub><br/>
          F<sub>k</sub> = F<sub>k−1</sub> + N<sub>k−1</sub> × f<sub>k</sub><br/>
          N<sub>k</sub> = N<sub>k−1</sub> × r<sub>k</sub>
        </div>
        <p>A counts correct deliveries, F counts defective deliveries and N tracks unresolved work, all as shares of the original tickets. Stop when no tickets remain or you reach the retry limit.</p>
      </details>
      <details className="disclosure">
        <summary>How to score each agent on real tickets</summary>
        <p>Keep the ticket ID. Log the revision, who returned it, the reason and which agent received it. Count a new attempt when that agent submits a revision. Rerunning a test on unchanged code adds cost only.</p>
        <p><strong>Coding agent.</strong> Check the original work independently. In this example the reviewer sent back 1,824 correct changes and 8,624 defective ones. A return alone tells you little about who made the mistake.</p>
        <p><strong>Review agent.</strong> Verify a sample of both approvals and returns. Track missed defects among defective changes and false rejections among correct changes.</p>
        <p><strong>Workflow.</strong> Divide correct deliveries by all original tickets. For recovery, divide correct acceptances after a return by tickets returned at least once. Keep human rescues separate and include every attempt in the cost.</p>
      </details>
    </section>
  );
}
