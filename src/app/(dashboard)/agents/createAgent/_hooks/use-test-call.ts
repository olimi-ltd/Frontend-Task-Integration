"use client";

import { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import type {
  TestCallState,
  TestCallDependencies,
} from "../_schema/agent.schema";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export function useTestCall(deps: TestCallDependencies): TestCallState {
  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [isTestCallInProgress, setIsTestCallInProgress] = useState(false);

  const handleStartCall = useCallback(async () => {
    // Validation for test call
    if (!testPhone) {
      toast.error("📞 Phone Number Required", {
        description: "Please enter a phone number to initiate the test call.",
        duration: 4000,
      });
      return;
    }

    setIsTestCallInProgress(true);

    try {
      // Always save the agent first to ensure we have the latest data
      // This handles both creating new agents and updating existing ones
      toast.info("💾 Saving Agent", {
        description: "Preparing your agent for the test call...",
        duration: 2000,
      });
      
      await deps.handleSave();
      
      // After saving, we should have an agent ID
      const currentAgentId = deps.agentId;
      
      if (!currentAgentId) {
        toast.error("❌ Save Failed", {
          description: "Cannot initiate test call without saving the agent first.",
          duration: 4000,
        });
        return;
      }

      // Now initiate the test call
      toast.info("📞 Initiating Test Call", {
        description: `Calling ${testPhone}...`,
        duration: 3000,
      });

      const testCallData = {
        firstName: testFirstName,
        lastName: testLastName,
        gender: testGender,
        phoneNumber: testPhone,
      };

      const testCallResponse = await fetch(
        `${API_BASE_URL}/agents/${currentAgentId}/test-call`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(testCallData),
        }
      );

      if (!testCallResponse.ok) {
        const errorData = await testCallResponse.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to initiate test call");
      }

      const result = await testCallResponse.json();

      // Display call status to the user
      const statusMessage = result.status 
        ? `Test call ${result.status}` 
        : "Test call initiated successfully";
      
      const callDetails = [];
      if (result.id) callDetails.push(`Call ID: ${result.id}`);
      if (result.status) callDetails.push(`Status: ${result.status}`);
      if (result.duration) callDetails.push(`Duration: ${result.duration}s`);
      
      const detailsText = callDetails.length > 0 
        ? callDetails.join(" • ") 
        : "Test call has been initiated";

      toast.success("✅ Test Call Initiated", {
        description: detailsText,
        duration: 5000,
      });

      // Log full result for debugging
      console.log("Test call result:", result);
    } catch (error) {
      console.error("Error initiating test call:", error);
      toast.error("❌ Test Call Failed", {
        description: error instanceof Error
          ? error.message
          : "Failed to initiate test call. Please try again.",
        duration: 5000,
      });
    } finally {
      setIsTestCallInProgress(false);
    }
  }, [
    testFirstName,
    testLastName,
    testGender,
    testPhone,
    deps,
  ]);

  return useMemo(
    () => ({
      testFirstName,
      setTestFirstName,
      testLastName,
      setTestLastName,
      testGender,
      setTestGender,
      testPhone,
      setTestPhone,
      isTestCallInProgress,
      handleStartCall,
    }),
    [
      testFirstName,
      testLastName,
      testGender,
      testPhone,
      isTestCallInProgress,
      handleStartCall,
    ]
  );
}
