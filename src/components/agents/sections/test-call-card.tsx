"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useState } from "react";
import { Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TestCallState = {
  success: boolean;
  status?: "calling" | "connected" | "completed";
  message?: string;
};

type TestCallAction = (
  prevState: TestCallState,
  formData: FormData
) => Promise<TestCallState>;

type Props = {
  testCallAction: TestCallAction;
};

const initialTestState: TestCallState = {
  success: false,
  status: undefined,
  message: undefined,
};

export function TestCallCard({ testCallAction }: Props) {
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [callState, callFormAction] = useActionState(
    testCallAction,
    initialTestState
  );
  const { pending } = useFormStatus();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Phone className="h-5 w-5" />
          Test Call
        </CardTitle>
        <CardDescription>
          Make a test call to preview your agent. Each test call will deduct
          credits from your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="test-first-name">First Name</Label>
              <Input
                id="test-first-name"
                name="testFirstName"
                placeholder="John"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="test-last-name">Last Name</Label>
              <Input
                id="test-last-name"
                name="testLastName"
                placeholder="Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={testGender} onValueChange={setTestGender}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
            <input type="hidden" name="testGender" value={testGender} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="test-phone">
              Phone Number <span className="text-destructive">*</span>
            </Label>
            <PhoneInput
              defaultCountry="EG"
              value={testPhone}
              onChange={(value) => setTestPhone(value)}
              placeholder="Enter phone number"
            />
            <input type="hidden" name="testPhone" value={testPhone} />
          </div>

          {callState.message && (
            <p
              className={`text-xs ${
                callState.success ? "text-green-600" : "text-destructive"
              }`}
            >
              {callState.status && (
                <span className="font-medium mr-1">
                  {callState.status.toUpperCase()}:
                </span>
              )}
              {callState.message}
            </p>
          )}

          <Button
            className="w-full"
            type="submit"
            formAction={callFormAction}
            disabled={pending}
          >
            <Phone className="mr-2 h-4 w-4" />
            {pending ? "Starting Test Call..." : "Start Test Call"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

