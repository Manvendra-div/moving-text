import "./App.css";
import { motion } from "motion/react";
import { Button } from "./components/ui/button";
import { CheckCircle2, Edit2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";
import { Textarea } from "./components/ui/textarea";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ModeToggle } from "./components/ui/mode-toggle";
import { useTheme, type Theme } from "./components/theme-provider";

function App() {
  const [text, setText] = useState<string>("I AM BIG BOY.");
  const [textAr, setTextAr] = useState<string>(text);
  const [speedMode, setSpeedMode] = useState<"slow" | "normal" | "fast">(
    "normal"
  );
  const [speedDraft, setSpeedDraft] = useState<"slow" | "normal" | "fast">(
    "normal"
  );
  const [dimensions, setDimensions] = useState<{
    text: number;
    viewport: number;
  }>({ text: 0, viewport: 0 });
  const textRef = useRef<HTMLSpanElement>(null);
  const { theme, setTheme } = useTheme();
  const [internalTheme, setInternalTheme] = useState<Theme>(theme);

  // Keep the measured text width in sync with the current content.
  useLayoutEffect(() => {
    if (!textRef.current) return;
    const updateWidth = () =>
      setDimensions((prev) => ({
        ...prev,
        text: textRef.current?.getBoundingClientRect().width ?? 0,
      }));

    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(textRef.current);

    return () => observer.disconnect();
  }, [text]);

  // Track viewport width so the animation always starts just off-screen.
  useEffect(() => {
    const updateViewport = () =>
      setDimensions((prev) => ({
        ...prev,
        viewport: typeof window !== "undefined" ? window.innerWidth : 0,
      }));

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const startX = dimensions.viewport;
  const endX = -dimensions.text;
  const distance = Math.max(0, startX - endX);

  const SPEEDS_PX_PER_S = {
    slow: 220,
    normal: 320,
    fast: 450,
  } as const;

  const currentSpeed = SPEEDS_PX_PER_S[speedMode];
  const duration = distance > 0 ? distance / currentSpeed : 8;

  const setVibeText = (txt: string) => {
    const noTextChange = text === txt;
    const noSpeedChange = speedMode === speedDraft;

    if (txt.length < 1) {
      toast.warning("Vibe Can't be Empty");
      return;
    }

    if (noTextChange && noSpeedChange && theme === internalTheme) {
      toast.warning("No Vibe Change Found");
      return;
    }

    if (!noTextChange) setText(txt);
    if (!noSpeedChange) setSpeedMode(speedDraft);

    if (!(theme === internalTheme)) setTheme(internalTheme);

    toast.success("Vibe Set.");
  };

  return (
    <div className="relative w-screen h-screen flex items-center px-40 overflow-hidden">
      <motion.span
        key={`${startX}-${endX}-${speedMode}`} // remount when sizes change so animation restarts
        initial={{ x: startX }}
        animate={{ x: endX }}
        transition={{
          duration,
          ease: "linear",
          repeat: Infinity,
        }}
        className="absolute left-0 text-[20vw] text-nowrap font-bold uppercase leading-none"
        ref={textRef}
      >
        {text}
      </motion.span>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            className="absolute bottom-10 right-10 rounded-full"
            size={"icon"}
          >
            <Edit2 />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Set Your Vibe ✌️</DialogTitle>
            <DialogDescription>
              Customize The Vibe according to your mood.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={textAr}
            onChange={(e) => setTextAr(e.target.value)}
            defaultValue={text}
            placeholder="Enter Your Vibe Text"
          />
          <div className="flex gap-2">
            {(
              [
                ["slow", "Slow"],
                ["normal", "Normal"],
                ["fast", "Fast"],
              ] as const
            ).map(([mode, label]) => (
              <Button
                key={mode}
                variant={speedDraft === mode ? "default" : "outline"}
                size="sm"
                onClick={() => setSpeedDraft(mode)}
              >
                {label}
              </Button>
            ))}
          </div>
          <ModeToggle theme={internalTheme} setThemeData={setInternalTheme} />
          <DialogFooter>
            <DialogClose>
              <Button variant={"secondary"}>Close</Button>
            </DialogClose>
            <Button onClick={() => setVibeText(textAr)}>
              Apply <CheckCircle2 />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;
