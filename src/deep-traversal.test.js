import { describe, expect, test } from "vitest";
import { pointerGet, pointerSet, pointerUnset } from "./index.js";

/** @import { JsonObject } from "./index.d.ts" */

const depth = 20000;
const pointer = "/child".repeat(depth) + "/value";

/** @returns {JsonObject} */
const createSubject = () => {
  /** @type {JsonObject} */
  let subject = { value: 1 };

  for (let i = 0; i < depth; i++) {
    subject = { child: subject };
  }

  return subject;
};

describe("deep immutable pointer operations", () => {
  test("sets a deeply nested value without overflowing the stack", () => {
    const subject = createSubject();
    const result = pointerSet(pointer, subject, 2);

    expect(pointerGet(pointer, result)).to.equal(2);
    expect(pointerGet(pointer, subject)).to.equal(1);
    expect(result).to.not.equal(subject);
  });

  test("unsets a deeply nested value without overflowing the stack", () => {
    const subject = createSubject();
    const result = pointerUnset(pointer, subject);

    if (result === undefined) {
      throw new Error("Expected a document");
    }

    expect(pointerGet(pointer, result)).to.equal(undefined);
    expect(pointerGet(pointer, subject)).to.equal(1);
    expect(result).to.not.equal(subject);
  });

  test("preserves the original reference when a deep property is missing", () => {
    const subject = createSubject();
    const missingPointer = "/child".repeat(depth) + "/missing";

    expect(pointerUnset(missingPointer, subject)).to.equal(subject);
  });

  test("preserves unrelated branches when setting a deep value", () => {
    const shared = { unchanged: true };
    const subject = {
      child: createSubject(),
      shared
    };

    const result = pointerSet("/child" + pointer, subject, 2);

    expect(pointerGet("/shared", result)).to.equal(shared);
  });

  test("preserves unrelated branches when unsetting a deep value", () => {
    const shared = { unchanged: true };
    const subject = {
      child: createSubject(),
      shared
    };

    const result = pointerUnset("/child" + pointer, subject);

    if (result === undefined) {
      throw new Error("Expected a document");
    }

    expect(pointerGet("/shared", result)).to.equal(shared);
  });
});
