import { useState, useId } from "react";
import * as RSwitch from "@radix-ui/react-switch";
import { motion } from "motion/react";
import { useMotion } from "../system/MotionScope";
import { useGlass } from "../system/Glass";

/**
 * Interrupteur 42 × 24, pouce 18, course 18 px.
 * Le pouce s'étire quand on appuie, comme une goutte.
 */
export function Switch({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  const m = useMotion();
  const [pressed, setPressed] = useState(false);
  const g = useGlass("thumb");
  const id = useId();
  const w = pressed && !m.reduce ? 25 : 18;
  const x = checked ? 18 - (w - 18) : 0;
  return (
    <div className="sw-row">
      <label htmlFor={id} className="sw-text">
        <span className="sw-label">{label}</span>
        {hint && <span className="sw-hint">{hint}</span>}
      </label>
      <RSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="sw"
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
      >
        <RSwitch.Thumb asChild>
          <motion.span {...g.host} className="sw-thumb" animate={{ x, width: w }} transition={m.spring}>{g.layer}</motion.span>
        </RSwitch.Thumb>
      </RSwitch.Root>
    </div>
  );
}
