import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Icon, IconProvider } from "../src/ui/Icon.js";

describe("IconProvider", () => {
  it("renders the default inline icon without a provider", () => {
    const html = renderToStaticMarkup(createElement(Icon, { name: "search", size: 14 }));
    expect(html).toContain("<svg");
    expect(html).toContain('width="14"');
  });

  it("delegates icon rendering to the host adapter", () => {
    const html = renderToStaticMarkup(
      createElement(IconProvider, {
        renderIcon: ({ name, size, className }) =>
          createElement("span", { "data-host-icon": name, "data-size": size, className }),
        children: createElement(Icon, { name: "x", size: 12, className: "host-icon" }),
      }),
    );
    expect(html).toBe('<span data-host-icon="x" data-size="12" class="host-icon"></span>');
  });
});
