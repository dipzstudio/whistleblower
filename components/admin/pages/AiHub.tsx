"use client";
// One menu entry for everything AI: configuration (opens first) and usage reports.
import { useState } from "react";
import { PageHead, Tabs } from "../ui";
import AiPanel from "./AiPanel";
import AiUsage from "./AiUsage";

export default function AiHub({ start = "config" }: { start?: "config" | "usage" }) {
  const [tab, setTab] = useState<string>(start);
  return (
    <>
      <PageHead icon="spark" title="AI" sub="Set up the helper chat's models and documents, and see how it is being used." />
      <Tabs items={[{ id: "config", label: "Configuration" }, { id: "usage", label: "Usage" }]} value={tab} onChange={setTab} />
      <div className="ai-tab">{tab === "usage" ? <AiUsage embedded /> : <AiPanel embedded />}</div>
    </>
  );
}
