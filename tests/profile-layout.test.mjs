import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../app/profile/layout.tsx", import.meta.url), "utf8");

function renderProfile(auth, pathname) {
  const loaded = { exports: {} };
  const mockRequire = (name) => {
    if (name === "next/navigation") return { usePathname: () => pathname, useRouter: () => ({ replace() {} }) };
    if (name === "@/context/AuthContext") return { useAuth: () => auth };
    if (name === "@/context/AppContext") return { useApp: () => ({ lang: "ar" }) };
    if (name === "@/components/profile/ProfileSidebar") return { default: () => createElement("aside", { "data-sidebar": true }) };
    if (name === "@/components/ui/LoadingSpinner") return { default: () => createElement("span", { role: "status" }) };
    return require(name);
  };
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  new Function("require", "module", "exports", compiled)(mockRequire, loaded, loaded.exports);
  return renderToStaticMarkup(createElement(loaded.exports.default, null, createElement("article", { "data-page": "profile-child" })));
}

for (const pathname of ["/profile/travelers", "/profile/bookings/123"]) {
  for (const [state, auth, blocked] of [
    ["restoring session", { isLoading: true, user: null }, true],
    ["signed out", { isLoading: false, user: null }, true],
    ["signed in", { isLoading: false, user: { id: 1 } }, false],
  ]) {
    test(`${pathname} renders its child segment while ${state}`, () => {
      const html = renderProfile(auth, pathname);
      assert.match(html, /data-page="profile-child"/);
      assert.equal(html.includes('hidden="" inert=""'), blocked);
      if (blocked) assert.match(html, /role="status"/);
      assert.equal(html.includes("data-sidebar"), !pathname.startsWith("/profile/bookings/"));
    });
  }
}
