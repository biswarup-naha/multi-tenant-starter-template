'use client';

import { ColorModeSwitcher } from "./color-mode-switcher";
import { Logo } from "./logo";

export default function HandlerHeader() {
  return (
    <>
      <header className="fixed w-full z-50 p-4 h-14 flex items-center py-4 border-b justify-between bg-background">
        <Logo link="/" />

        <div className="flex items-center justify-end gap-5">
          <ColorModeSwitcher />
        </div>
      </header>
      <div className="min-h-14" /> {/* Placeholder for fixed header */}
    </>
  );
}
