import type { ReactNode } from "react";
import ClickSpark from "@/components/reactbits/click-spark";

/**
 * Raiz da landing e do styleguide: faíscas no clique (ClickSpark) e a classe .lp,
 * que liga os ajustes de estilo da landing (globals.css) só aqui dentro.
 */
export function LandingShell({ children }: { children: ReactNode }) {
  return (
    <ClickSpark
      className="lp"
      sparkColor={["#c5f25c", "#4f8a5b", "#e39a75"]}
      sparkSize={9}
      sparkRadius={22}
      sparkCount={9}
      duration={500}
    >
      {children}
    </ClickSpark>
  );
}
