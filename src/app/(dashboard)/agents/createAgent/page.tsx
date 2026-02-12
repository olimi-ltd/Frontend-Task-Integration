import { AgentForm } from "./_components/agent-form";
import { getAgentFormData } from "./_actions/agent.actions";

export default async function CreateAgentPage() {
  const { languages, voices, prompts, models } = await getAgentFormData();



  
  return (
    <AgentForm
      mode="create"
      languages={languages}
      voices={voices}
      prompts={prompts}
      models={models}
    />
  );
}
