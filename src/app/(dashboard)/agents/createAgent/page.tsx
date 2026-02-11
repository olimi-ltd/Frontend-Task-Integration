import { AgentForm } from "@/components/agents/agent-form";
import { getAll, saveAgentAction, testCallAction } from "@/lib/actions";

type AgentFormState = {
  agentId?: string;
  status: "idle" | "success" | "error";
  message?: string;
};

const initialState: AgentFormState = {
  status: "idle",
  message: undefined,
  agentId: undefined,
};

export default async function CreateAgentPage() {
  const [languagesRes, voicesRes, promptsRes, modelsRes] =
    await Promise.allSettled([
      getAll("/languages"),
      getAll("/voices"),
      getAll("/prompts"),
      getAll("/models"),
    ]);

  const languages =
    languagesRes.status === "fulfilled" ? languagesRes.value : [];
  const voices = voicesRes.status === "fulfilled" ? voicesRes.value : [];
  const prompts = promptsRes.status === "fulfilled" ? promptsRes.value : [];
  const models = modelsRes.status === "fulfilled" ? modelsRes.value : [];

  return (
    <AgentForm
      mode="create"
      dropdownData={{
        languages,
        voices,
        prompts,
        models,
      }}
      saveAction={saveAgentAction}
      testCallAction={testCallAction}
      initialState={initialState}
    />
  );
}

