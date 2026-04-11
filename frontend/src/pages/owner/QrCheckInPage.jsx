import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";
import Panel from "../../components/Panel";
import { FeedbackBanner } from "../../components/owner/OwnerPrimitives";

export default function QrCheckInPage() {
  const [qr, setQr] = useState(null);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      try {
        setError("");
        const response = await api.get("/qr/common");

        if (requestId !== requestIdRef.current) {
          return;
        }

        setQr(response.data);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setQr(null);
        setError(err.response?.data?.detail || "Unable to load QR code");
      }
    };

    load();
  }, []);

  return (
    <div className="space-y-4">
      {error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : null}

      <Panel title="Common Check-In QR">
        <div className="flex min-h-[420px] flex-col items-center justify-between gap-6">
          <div className="flex w-full flex-1 items-center justify-center">
            {qr?.image_base64 ? (
              <img
                src={qr.image_base64}
                alt="Gym QR"
                className="mx-auto h-[260px] w-[260px] rounded-2xl bg-white p-4 object-contain"
              />
            ) : (
              <div className="text-center text-sm text-slate-500">QR unavailable</div>
            )}
          </div>

          <div className="space-y-3 text-center">
            <p className="mx-auto max-w-xl text-sm text-slate-400">
              Members and trainers can scan this QR code to open the shared attendance page and complete GPS-based check-in or check-out.
            </p>
            <p className="mx-auto max-w-md break-words text-sm text-slate-400 opacity-70">{qr?.url}</p>
            <Link
              to="/check-in"
              className="inline-flex rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-200 transition hover:bg-amber-500/20"
            >
              Open Check-In Page
            </Link>
          </div>
        </div>
      </Panel>
    </div>
  );
}
