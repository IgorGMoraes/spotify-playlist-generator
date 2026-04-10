import { ReactElement } from "react";
import { render, RenderOptions } from "@testing-library/react";
import { LanguageProvider } from "@/context/LanguageContext";

function Wrapper({ children }: { children: React.ReactNode }) {
  return <LanguageProvider>{children}</LanguageProvider>;
}

export function renderWithLanguage(
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) {
  return render(ui, { wrapper: Wrapper, ...options });
}
