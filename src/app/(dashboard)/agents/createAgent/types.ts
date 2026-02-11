export type AgentFormState = {
  agentId?: string;
  status: "idle" | "success" | "error";
  message?: string;
};

export type SaveAgentAction = (
  prevState: AgentFormState,
  formData: FormData
) => Promise<AgentFormState>;

