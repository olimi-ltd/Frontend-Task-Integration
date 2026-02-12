"use client";

import { useState, useMemo } from "react";
import type { AgentToolsState } from "../_schema/agent.schema";

export function useAgentTools(): AgentToolsState {
  const [allowHangup, setAllowHangup] = useState(false);
  const [allowCallback, setAllowCallback] = useState(false);
  const [liveTransfer, setLiveTransfer] = useState(false);

  // Note: setState functions from useState are already stable and don't need useCallback
  return useMemo(
    () => ({
      allowHangup,
      setAllowHangup,
      allowCallback,
      setAllowCallback,
      liveTransfer,
      setLiveTransfer,
    }),
    [allowHangup, allowCallback, liveTransfer]
  );
}
