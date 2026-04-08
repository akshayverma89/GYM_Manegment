import assert from "node:assert/strict";
import test from "node:test";

import {
  assertAttendanceSuccessStatus,
  formatDistanceLabel,
  getAttendanceAlert,
  getAttendanceErrorState,
  getAttendanceSuccessState,
} from "./attendanceRequest.js";

test("Case 1: distance=20 and accuracy=10 allows", async () => {
  const res = {
    status: 200,
    data: {
      message: "Check-in successful",
      distance: 20,
      accuracy: 10,
    },
  };

  await Promise.resolve(assertAttendanceSuccessStatus(res, "Check-in failed"));
  const state = getAttendanceSuccessState("check-in", res);
  const alert = getAttendanceAlert(state.success, state.error);

  assert.equal(res.status, 200);
  assert.equal(state.success, "Check-in successful");
  assert.equal(state.error, "");
  assert.equal(state.distance, 20);
  assert.equal(state.accuracy, 10);
  assert.deepEqual(alert, { tone: "success", message: "Check-in successful" });
});

test("Case 2: distance=110 and accuracy=15 allows", () => {
  const state = getAttendanceSuccessState("check-in", {
    status: 200,
    data: {
      message: "Check-in successful",
      distance: 110,
      accuracy: 15,
    },
  });
  const alert = getAttendanceAlert(state.success, state.error);

  assert.equal(state.success, "Check-in successful");
  assert.equal(state.error, "");
  assert.equal(state.distance, 110);
  assert.equal(state.accuracy, 15);
  assert.deepEqual(alert, { tone: "success", message: "Check-in successful" });
});

test("Case 3: distance=150 blocks", () => {
  const state = getAttendanceErrorState("check-in", {
    response: {
      status: 403,
      data: {
        detail: "You are outside gym range",
      },
    },
  });
  const alert = getAttendanceAlert(state.success, state.error);

  assert.equal(state.success, "");
  assert.equal(state.error, "You are outside gym range");
  assert.equal(state.distance, null);
  assert.equal(state.accuracy, null);
  assert.deepEqual(alert, { tone: "error", message: "You are outside gym range" });
});

test("Case 4: accuracy=130 blocks", () => {
  const state = getAttendanceErrorState("check-in", {
    response: {
      status: 403,
      data: {
        detail: "GPS signal too weak. Move to open area.",
        accuracy: 130,
      },
    },
  });
  const alert = getAttendanceAlert(state.success, state.error);

  assert.equal(state.success, "");
  assert.equal(state.error, "GPS signal too weak. Move to open area.");
  assert.equal(state.distance, null);
  assert.equal(state.accuracy, 130);
  assert.deepEqual(alert, { tone: "error", message: "GPS signal too weak. Move to open area." });
});

test("API failure returns error only", () => {
  const state = getAttendanceErrorState("check-out", new Error("Network down"));
  const alert = getAttendanceAlert(state.success, state.error);

  assert.equal(state.success, "");
  assert.equal(state.error, "Check-out failed");
  assert.equal(state.distance, null);
  assert.equal(state.accuracy, null);
  assert.deepEqual(alert, { tone: "error", message: "Check-out failed" });
});

test("distance label includes GPS accuracy when available", () => {
  assert.equal(formatDistanceLabel(18.2, 12.4), "You are 18m away (\u00b112m accuracy)");
  assert.equal(formatDistanceLabel(3.6, null), "You are 4m away");
});
