import type { ReactNode } from "react";

export default function StudioFullScreenLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="h-screen w-screen overflow-hidden">{children}</div>;
}
