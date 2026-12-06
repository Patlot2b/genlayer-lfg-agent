const SKILL_URL =
  process.env.GENLAYER_AGENT_SKILL_URL ??
  "https://points-admin.genlayer.foundation/api/v1/agents/skill.md";

async function main() {
  console.log("LFG — GenLayer Task Assistant");
  console.log("Loading official agent instructions:", SKILL_URL);

  const response = await fetch(SKILL_URL, {
    headers: { accept: "text/markdown, text/plain;q=0.9, */*;q=0.1" },
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`Could not load official instructions (HTTP ${response.status}).`);
  }

  const skill = await response.text();
  if (!skill.trim()) throw new Error("Official instructions were empty.");

  console.log("\n--- OFFICIAL GENLAYER AGENT INSTRUCTIONS ---\n");
  console.log(skill);
  console.log("\n--- END OF INSTRUCTIONS ---");
  console.log(
    "\nSafety: LFG does not submit transactions, sign messages, expose credentials, " +
    "or claim GLP rewards. Those capabilities must be implemented only after " +
    "the official instructions and authorization requirements are verified."
  );
}

main().catch((error) => {
  console.error("LFG startup failed:", error.message);
  process.exitCode = 1;
});
