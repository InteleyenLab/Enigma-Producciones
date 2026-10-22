import { PanelShell } from "@/components/interno/panel-shell";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <PanelShell>{children}</PanelShell>;
}
