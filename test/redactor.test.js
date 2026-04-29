import test from "node:test";
import assert from "node:assert/strict";
import { redactObject, redactText } from "../src/redactor.js";

test("redactText removes common secrets", () => {
  const output = redactText(
    "token sk-abcdefghijklmnopqrstuvwxyz123456 and ghp_abcdefghijklmnopqrstuvwxyz123456",
  );

  assert.match(output, /\[REDACTED_OPENAI_API_KEY\]/);
  assert.match(output, /\[REDACTED_GITHUB_TOKEN\]/);
  assert.doesNotMatch(output, /sk-abcdefghijklmnopqrstuvwxyz/);
});

test("redactObject redacts nested strings", () => {
  const output = redactObject({
    nested: {
      value: "email person@example.com",
    },
  }, { redactEmails: true });

  assert.equal(output.nested.value, "email [REDACTED_EMAIL]");
});
