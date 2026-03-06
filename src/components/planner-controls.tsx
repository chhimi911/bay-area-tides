"use client";

import { Sun } from "lucide-react";

import type { SunDirection } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface PlannerControlsProps {
  width: number;
  length: number;
  sunDirection: SunDirection;
  onWidthChange: (nextWidth: number) => void;
  onLengthChange: (nextLength: number) => void;
  onSunDirectionChange: (sunDirection: SunDirection) => void;
}

const sunDirections: SunDirection[] = ["north", "south", "east", "west"];

export function PlannerControls({
  width,
  length,
  sunDirection,
  onWidthChange,
  onLengthChange,
  onSunDirectionChange
}: PlannerControlsProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label htmlFor="bed-width">Bed Width (1-4 ft)</Label>
            <select
              id="bed-width"
              value={width}
              onChange={(event) => onWidthChange(Number(event.target.value))}
              className="h-10 min-w-24 rounded-md border border-sage/40 bg-cream px-3 text-sm"
            >
              {[1, 2, 3, 4].map((size) => (
                <option key={size} value={size}>
                  {size} ft
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="bed-length">Bed Length (1-12 ft)</Label>
            <select
              id="bed-length"
              value={length}
              onChange={(event) => onLengthChange(Number(event.target.value))}
              className="h-10 min-w-24 rounded-md border border-sage/40 bg-cream px-3 text-sm"
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map((size) => (
                <option key={size} value={size}>
                  {size} ft
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="flex items-center gap-2">
            <Sun className="h-4 w-4" /> Sun Direction
          </Label>
          <div className="flex flex-wrap gap-2">
            {sunDirections.map((direction) => (
              <Button
                key={direction}
                variant={sunDirection === direction ? "subtle" : "outline"}
                size="sm"
                onClick={() => onSunDirectionChange(direction)}
              >
                {direction[0].toUpperCase() + direction.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
