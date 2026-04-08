import { useEffect, useState } from "react";
import api from "../api/client";
import {
  assertAttendanceSuccessStatus,
  formatDistanceLabel,
  getAttendanceAlert,
  getAttendanceErrorState,
  getAttendanceSuccessState,
} from "./attendanceRequest";

export default function CheckInPage() {
  const [mode, setMode] = useState("check-in");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [workoutLog, setWorkoutLog] = useState("");
  const [locationError, setLocationError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [distance, setDistance] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [displayAccuracy, setDisplayAccuracy] = useState(null);
  const [locationStatus, setLocationStatus] = useState("detecting");

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus("denied");
      setLocationError("Your browser does not support geolocation");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setGpsAccuracy(position.coords.accuracy ?? null);
        setLocationStatus("ready");
      },
      (geoErr) => {
        setLocationStatus("denied");

        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError("Please enable location to continue");
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          setLocationError("Location information is unavailable");
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setLocationError("Location request timed out - please try again");
        } else {
          setLocationError("Unable to detect your location");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  const clearSubmitState = () => {
    setSubmitSuccess("");
    setSubmitError("");
    setDistance(null);
    setDisplayAccuracy(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    clearSubmitState();

    if (
      locationStatus !== "ready" ||
      latitude === null ||
      longitude === null ||
      gpsAccuracy === null
    ) {
      setSubmitSuccess("");
      setSubmitError("Location not available - please enable location and reload the page");
      return;
    }

    const payload = {
      phone,
      password,
      latitude,
      longitude,
      accuracy: gpsAccuracy,
      workout_log: mode === "check-out" ? workoutLog : undefined,
    };

    setSubmitting(true);

    if (mode === "check-in") {
      try {
        const res = await api.post("/attendance/check-in", payload);
        assertAttendanceSuccessStatus(res, "Check-in failed");

        const nextState = getAttendanceSuccessState("check-in", res);
        setDistance(nextState.distance);
        setDisplayAccuracy(nextState.accuracy);
        setSubmitSuccess(nextState.success);
        setSubmitError("");
      } catch (err) {
        const nextState = getAttendanceErrorState("check-in", err);
        setDistance(nextState.distance);
        setDisplayAccuracy(nextState.accuracy);
        setSubmitSuccess("");
        setSubmitError(nextState.error);
      } finally {
        setSubmitting(false);
      }

      return;
    }

    try {
      const res = await api.post("/attendance/check-out", payload);
      assertAttendanceSuccessStatus(res, "Check-out failed");

      const nextState = getAttendanceSuccessState("check-out", res);
      setDistance(nextState.distance);
      setDisplayAccuracy(nextState.accuracy);
      setSubmitSuccess(nextState.success);
      setSubmitError("");
    } catch (err) {
      const nextState = getAttendanceErrorState("check-out", err);
      setDistance(nextState.distance);
      setDisplayAccuracy(nextState.accuracy);
      setSubmitSuccess("");
      setSubmitError(nextState.error);
    } finally {
      setSubmitting(false);
    }
  };

  const activeAlert = getAttendanceAlert(submitSuccess, submitError);

  const renderLocationBanner = () => {
    if (locationStatus === "detecting") {
      return (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-5 py-4">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-500"></span>
          </span>
          <span className="text-sm text-amber-300">Detecting your location...</span>
        </div>
      );
    }

    if (locationStatus === "denied") {
      return (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 px-5 py-4">
          <svg className="h-5 w-5 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-rose-300">{locationError || "Please enable location to continue"}</span>
        </div>
      );
    }

    if (locationStatus === "ready") {
      return (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-4">
          <svg className="h-5 w-5 shrink-0 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-sm text-emerald-300">
            {gpsAccuracy !== null
              ? `Location detected - ready to proceed (\u00b1${Math.round(gpsAccuracy)}m accuracy)`
              : "Location detected - ready to proceed"}
          </span>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.25),_transparent_30%),linear-gradient(180deg,_#020617,_#0f172a)] px-4 py-8 text-slate-100">
      <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-slate-950/70 p-8 shadow-panel">
        <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Gym QR Checkpoint</p>
        <h1 className="mt-3 text-3xl font-semibold">Attendance</h1>
        <p className="mt-2 text-sm text-slate-400">
          Scan the common QR, then authenticate to check in or check out. Works for both Members and Trainers.
        </p>

        {renderLocationBanner()}

        {distance !== null && (
          <div
            className={`mt-4 flex items-center gap-3 rounded-2xl border px-5 py-4 ${
              distance > 120 ? "border-rose-500/20 bg-rose-500/5" : "border-sky-500/20 bg-sky-500/5"
            }`}
          >
            <svg
              className={`h-5 w-5 shrink-0 ${distance > 120 ? "text-rose-400" : "text-sky-400"}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className={`text-sm ${distance > 120 ? "text-rose-300" : "text-sky-300"}`}>
              <strong className={distance > 120 ? "text-rose-100" : "text-sky-100"}>
                {formatDistanceLabel(distance, displayAccuracy ?? gpsAccuracy)}
              </strong>
              {distance > 120 && <span className="ml-1 text-rose-400">Outside range</span>}
            </span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-900 p-2">
          <button
            type="button"
            onClick={() => {
              setMode("check-in");
              clearSubmitState();
            }}
            disabled={submitting}
            className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
              mode === "check-in" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Check In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("check-out");
              clearSubmitState();
            }}
            disabled={submitting}
            className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
              mode === "check-out" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Check Out
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Phone number"
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 outline-none focus:border-amber-400"
            disabled={locationStatus !== "ready" || submitting}
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 outline-none focus:border-amber-400"
            disabled={locationStatus !== "ready" || submitting}
          />
          {mode === "check-out" && (
            <textarea
              value={workoutLog}
              onChange={(event) => setWorkoutLog(event.target.value)}
              rows={4}
              placeholder="Workout details (optional)"
              className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 outline-none focus:border-amber-400"
              disabled={locationStatus !== "ready" || submitting}
            />
          )}

          {activeAlert && (
            <div
              className={`flex items-start gap-3 rounded-2xl border px-5 py-4 ${
                activeAlert.tone === "error"
                  ? "border-rose-500/30 bg-rose-500/10"
                  : "border-emerald-500/30 bg-emerald-500/10"
              }`}
            >
              <svg
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  activeAlert.tone === "error" ? "text-rose-400" : "text-emerald-400"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {activeAlert.tone === "error" ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                )}
              </svg>
              <p
                className={`text-sm leading-relaxed ${
                  activeAlert.tone === "error" ? "text-rose-300" : "text-emerald-300"
                }`}
              >
                {activeAlert.message}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={locationStatus !== "ready" || submitting}
            className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Processing..."
              : mode === "check-in"
                ? "Confirm Check In"
                : "Confirm Check Out"}
          </button>
        </form>
      </div>
    </div>
  );
}
