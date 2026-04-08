const createUnexpectedStatusError = (response, fallbackDetail) => {
  const error = new Error(fallbackDetail);
  const responseData =
    response && typeof response.data === "object" && response.data !== null ? response.data : {};

  error.response = {
    status: response?.status,
    data: {
      ...responseData,
      detail: responseData.detail || fallbackDetail,
    },
  };

  return error;
};

export const assertAttendanceSuccessStatus = (response, fallbackDetail) => {
  if (response?.status !== 200) {
    throw createUnexpectedStatusError(response, fallbackDetail);
  }
};

export function extractDistanceFromDetail(detail) {
  if (typeof detail !== "string") {
    return null;
  }

  const match = detail.match(/([\d.]+)\s*meters/i);
  return match ? Number.parseFloat(match[1]) : null;
}

export function getAttendanceSuccessState(mode, response) {
  return {
    success:
      response?.data?.message ||
      (mode === "check-in" ? "Check-in successful" : "Check-out successful"),
    error: "",
    distance: response?.data?.distance ?? null,
    accuracy: response?.data?.accuracy ?? null,
  };
}

export function getAttendanceErrorState(mode, err) {
  const fallbackMessage = mode === "check-in" ? "Check-in failed" : "Check-out failed";
  const detail = err?.response?.data?.detail || fallbackMessage;

  return {
    success: "",
    error: detail,
    distance: extractDistanceFromDetail(detail),
    accuracy: err?.response?.data?.accuracy ?? null,
  };
}

export function getAttendanceAlert(success, error) {
  if (error) {
    return { tone: "error", message: error };
  }

  if (success) {
    return { tone: "success", message: success };
  }

  return null;
}

export function formatDistanceLabel(distance, accuracy) {
  if (distance === null || distance === undefined) {
    return "";
  }

  const roundedDistance = Math.round(distance);
  const roundedAccuracy =
    accuracy === null || accuracy === undefined ? null : Math.round(accuracy);

  if (roundedAccuracy !== null) {
    return `You are ${roundedDistance}m away (\u00b1${roundedAccuracy}m accuracy)`;
  }

  return `You are ${roundedDistance}m away`;
}
