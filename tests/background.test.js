const test = require("node:test");
const assert = require("node:assert/strict");
const {
  manualResultSummary,
  recipientTabIds,
} = require("../src/background.js");

test("targets every other valid browser tab", () => {
  const tabs = [{ id: 3 }, { id: 7 }, { id: 11 }, {}];

  assert.deepEqual(recipientTabIds(tabs, 7), [3, 11]);
});

test("does not target the active video tab", () => {
  assert.deepEqual(recipientTabIds([{ id: 5 }], 5), []);
});

test("summarizes a successful iframe PiP request", () => {
  const results = [
    { frameId: 0, result: { opened: false, error: null } },
    { frameId: 3, result: { opened: true, error: null } },
  ];

  assert.equal(manualResultSummary(results), "opened");
});

test("distinguishes a user-activation rejection from no video", () => {
  assert.equal(
    manualResultSummary([{ result: { opened: false, error: "NotAllowedError" } }]),
    "not-allowed"
  );
  assert.equal(
    manualResultSummary([{ result: { opened: false, error: null } }]),
    "no-video"
  );
});
