export const validateAgentForm = (data: any) => {
  const errors: Record<string, string> = {};

  if (!data.agentName) errors.agentName = "Agent name is required";
  if (!data.callType) errors.callType = "Call type is required";
  if (!data.language) errors.language = "Language is required";
  if (!data.voice) errors.voice = "Voice is required";
  if (!data.prompt) errors.prompt = "Prompt is required";
  if (!data.model) errors.model = "Model is required";

  return errors;
};
