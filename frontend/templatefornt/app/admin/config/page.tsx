"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Save, RefreshCw, Settings2 } from "lucide-react";
import type { HotelConfig } from "@/lib/types";

const INITIAL_CONFIG: HotelConfig = {
  id: 1,
  taxRate: 12.5,
  currency: "USD",
  timezone: "America/New_York",
  seasonalMultiplier: 1.2,
  loyaltyDiscountPercent: 10,
};

export default function AdminConfigPage() {
  const [config, setConfig] = useState<HotelConfig>(INITIAL_CONFIG);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    toast.success("Configuration saved (Singleton Pattern: Single source of truth)");
    setIsLoading(false);
  };

  const handleReset = () => {
    setConfig(INITIAL_CONFIG);
    toast.info("Configuration reset to defaults");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Configuration</h1>
          <p className="text-muted-foreground">
            Singleton Pattern: Global hotel configuration settings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            <Save className="mr-2 h-4 w-4" />
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Pattern Explanation */}
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Singleton Pattern</CardTitle>
          </div>
          <CardDescription>
            HotelConfigurationManager ensures only one instance of configuration
            exists throughout the application. All services access the same
            configuration data.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Tax & Currency */}
        <Card>
          <CardHeader>
            <CardTitle>Financial Settings</CardTitle>
            <CardDescription>
              Tax rates and currency configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="taxRate">Tax Rate (%)</Label>
              <Input
                id="taxRate"
                type="number"
                step="0.1"
                value={config.taxRate}
                onChange={(e) =>
                  setConfig({ ...config, taxRate: parseFloat(e.target.value) || 0 })
                }
              />
              <p className="text-xs text-muted-foreground">
                Applied to all bookings via TaxDecorator
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={config.currency}
                onValueChange={(value) => setConfig({ ...config, currency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="GBP">GBP - British Pound</SelectItem>
                  <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                  <SelectItem value="RUB">RUB - Russian Ruble</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Timezone */}
        <Card>
          <CardHeader>
            <CardTitle>Regional Settings</CardTitle>
            <CardDescription>
              Timezone and localization options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select
                value={config.timezone}
                onValueChange={(value) => setConfig({ ...config, timezone: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">
                    America/New_York (EST)
                  </SelectItem>
                  <SelectItem value="America/Los_Angeles">
                    America/Los_Angeles (PST)
                  </SelectItem>
                  <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                  <SelectItem value="Europe/Paris">Europe/Paris (CET)</SelectItem>
                  <SelectItem value="Europe/Moscow">Europe/Moscow (MSK)</SelectItem>
                  <SelectItem value="Asia/Tokyo">Asia/Tokyo (JST)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Used for booking time calculations and reports
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing Modifiers</CardTitle>
            <CardDescription>
              Seasonal and loyalty pricing adjustments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="seasonalMultiplier">Seasonal Multiplier</Label>
              <Input
                id="seasonalMultiplier"
                type="number"
                step="0.1"
                min="0.5"
                max="3"
                value={config.seasonalMultiplier}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    seasonalMultiplier: parseFloat(e.target.value) || 1,
                  })
                }
              />
              <p className="text-xs text-muted-foreground">
                1.0 = normal, {">"} 1.0 = peak season, {"<"} 1.0 = off-season
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="loyaltyDiscount">Loyalty Discount (%)</Label>
              <Input
                id="loyaltyDiscount"
                type="number"
                step="1"
                min="0"
                max="50"
                value={config.loyaltyDiscountPercent}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    loyaltyDiscountPercent: parseInt(e.target.value) || 0,
                  })
                }
              />
              <p className="text-xs text-muted-foreground">
                Applied to returning customers via LoyaltyDiscountDecorator
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Current Config Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Current Configuration</CardTitle>
            <CardDescription>
              Live preview of singleton instance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 rounded-lg bg-muted p-4 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax Rate:</span>
                <span>{config.taxRate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency:</span>
                <span>{config.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Timezone:</span>
                <span>{config.timezone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seasonal Mult:</span>
                <span>{config.seasonalMultiplier}x</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Loyalty Discount:</span>
                <span>{config.loyaltyDiscountPercent}%</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              HotelConfigurationManager.getInstance() returns this same instance
              everywhere in the application.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
