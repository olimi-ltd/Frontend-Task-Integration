"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Phone } from "lucide-react";
import { PhoneInput } from "@/components/ui/phone-input";
import { testCall } from "@/lib/api";

interface TestCallProps {
  agentId: string | null;
  handleSaveAgent: () => Promise<void>;
  isFormValid: boolean;
  isSaving: boolean;
  showToast: (message: string) => void;
}

export function TestCall({ agentId, handleSaveAgent, isFormValid, isSaving, showToast }: TestCallProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [isTestCallLoading, setIsTestCallLoading] = useState(false);
  const [testCallStatus, setTestCallStatus] = useState<string | null>(null);

  const handleStartTestCall = async () => {
    if (!agentId || !phone) return;

    const hasUnsavedChanges = !isFormValid || isSaving;
    if (hasUnsavedChanges) {
      await handleSaveAgent();
    }

    try {
      setIsTestCallLoading(true);
      setTestCallStatus("Initiating test call...");

      const testCallData = {
        firstName,
        lastName,
        gender,
        phoneNumber: phone,
      };

      await testCall(agentId, testCallData); // POST request to /api/agents/:id/test-call

      setTestCallStatus("Test call initiated successfully!");
      showToast("Test call started - Check your phone for the incoming call.");
    } catch (err) {
      console.error(err);
      setTestCallStatus("Failed to start test call");
      showToast("Error starting test call. Please try again.");
    } finally {
      setIsTestCallLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* First & Last Name */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="test-first-name">First Name</Label>
          <Input
            id="test-first-name"
            placeholder="John"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="test-last-name">Last Name</Label>
          <Input
            id="test-last-name"
            placeholder="Doe"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <Label>Gender</Label>
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Phone Input with Country Selection */}
      <div className="space-y-2">
        <Label htmlFor="test-phone">
          Phone Number <span className="text-destructive">*</span>
        </Label>
        <PhoneInput
          defaultCountry="EG"       // choose you country
          value={phone}
          onChange={setPhone}
          placeholder="Enter phone number"
        />
      </div>

      {/* Start Test Call Button */}
      <Button
        className="w-full"
        onClick={handleStartTestCall}
        disabled={!agentId || !phone || isTestCallLoading}
      >
        <Phone className="mr-2 h-4 w-4" />
        {isTestCallLoading ? "Starting..." : "Start Test Call"}
      </Button>

      {/* Test Call Status */}
      {testCallStatus && (
        <p className="text-sm text-muted-foreground mt-2">
          {testCallStatus}
        </p>
      )}
    </div>
  );
}
