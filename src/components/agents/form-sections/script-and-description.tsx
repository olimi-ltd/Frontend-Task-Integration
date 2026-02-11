"use client";

import { Textarea } from "@/components/ui/textarea";
import { CollapsibleSection } from "./collapsible-section";

interface ScriptAndDescriptionProps {
  callScript: string;
  setCallScript: (value: string) => void;
  serviceDescription: string;
  setServiceDescription: (value: string) => void;
}

export function ScriptAndDescription({
  callScript,
  setCallScript,
  serviceDescription,
  setServiceDescription,
}: ScriptAndDescriptionProps) {
  return (
    <>
      <CollapsibleSection
        title="Call Script"
        description="What would you like the AI agent to say during the call?"
      >
        <Textarea
          placeholder="Write your call script here..."
          className="min-h-[150px]"
          value={callScript}
          onChange={(e) => setCallScript(e.target.value)}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Service / Product Description"
        description="Add a knowledge base about your service or product."
      >
        <Textarea
          placeholder="Describe your service or product..."
          className="min-h-[150px]"
          value={serviceDescription}
          onChange={(e) => setServiceDescription(e.target.value)}
        />
      </CollapsibleSection>
    </>
  );
}
