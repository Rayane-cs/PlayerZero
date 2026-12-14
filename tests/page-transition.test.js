import assert from "node:assert/strict";
import test from "node:test";
import { navigateWithFade } from "../ui/page-transition.js";

test("page navigation fades the screen before changing location", () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const classes = new Set();
  let removedProperty;
  let scheduledCallback;
  let scheduledDelay;
  let assignedUrl;
  const fadeElement = {
    style: {
      removeProperty(property) {
        removedProperty = property;
      },
    },
    classList: {
      add(name) {
        classes.add(name);
      },
    },
  };
  globalThis.document = {
    querySelector: (selector) => selector === "#screen-fade" ? fadeElement : null,
  };
  globalThis.window = {
    matchMedia: () => ({ matches: false }),
    setTimeout(callback, delay) {
      scheduledCallback = callback;
      scheduledDelay = delay;
    },
    location: {
      assign(url) {
        assignedUrl = url;
      },
    },
  };

  try {
    navigateWithFade("./?menu");
    assert.ok(classes.has("is-covering"));
    assert.equal(removedProperty, "opacity");
    assert.equal(scheduledDelay, 480);
    scheduledCallback();
    assert.equal(assignedUrl, "./?menu");
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
