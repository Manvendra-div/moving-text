import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { type Theme } from "@/components/theme-provider";
import type { Dispatch, SetStateAction } from "react";

export function ModeToggle({
  theme,
  setThemeData,
}: {
  theme: Theme;
  setThemeData: Dispatch<SetStateAction<Theme>>;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant={theme === "dark" ? "default" : "outline"}
        size={"sm"}
        onClick={() => setThemeData("dark")}
      >
        <Moon />
        Dark
      </Button>
      <Button
        variant={theme === "light" ? "default" : "outline"}
        size={"sm"}
        onClick={() => setThemeData("light")}
      >
        <Sun />
        Light
      </Button>
    </div>
  );
}
