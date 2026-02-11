"use client";

import { Phone, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface TestCallPanelProps {
  testFirstName: string;
  setTestFirstName: (value: string) => void;
  testLastName: string;
  setTestLastName: (value: string) => void;
  testGender: string;
  setTestGender: (value: string) => void;
  testPhone: string;
  setTestPhone: (value: string) => void;
  isTestCalling: boolean;
  onTestCall: () => void;
}

export function TestCallPanel({
  testFirstName,
  setTestFirstName,
  testLastName,
  setTestLastName,
  testGender,
  setTestGender,
  testPhone,
  setTestPhone,
  isTestCalling,
  onTestCall,
}: TestCallPanelProps) {
  return (
    <div className="lg:sticky lg:top-6">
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
                <Label htmlFor="test-first-name">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="test-first-name"
                  placeholder="John"
                  value={testFirstName}
                  onChange={(e) => setTestFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="test-last-name">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="test-last-name"
                  placeholder="Doe"
                  value={testLastName}
                  onChange={(e) => setTestLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Gender <span className="text-red-500">*</span>
              </Label>
              <Select value={testGender} onValueChange={setTestGender}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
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
            </div>

            <Button
              className="w-full"
              onClick={onTestCall}
              disabled={isTestCalling}
            >
              {isTestCalling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Initiating Call...
                </>
              ) : (
                <>
                  <Phone className="mr-2 h-4 w-4" />
                  Start Test Call
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
