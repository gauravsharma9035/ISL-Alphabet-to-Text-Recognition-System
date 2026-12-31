
const axios = require("axios");

const PYTHON_SERVICE_URL = (process.env.PYTHON_SERVICE_URL || "").replace(/\/+$/, "");

if (!PYTHON_SERVICE_URL) {
  console.warn("PYTHON_SERVICE_URL is not configured.");
}

const axiosClient = axios.create({
  baseURL: PYTHON_SERVICE_URL,
  timeout: 30000,
  maxBodyLength: 5 * 1024 * 1024,
});

function sessionPayload(req, res) {
  const sessionId = req.body?.session_id ?? "default";

  if (typeof sessionId !== "string" || sessionId.length === 0 || sessionId.length > 100) {
    res.status(400).json({
      success: false,
      message: "A valid session_id is required.",
    });
    return null;
  }

  return sessionId;
}

function forwardError(res, error, fallbackMessage) {
  const upstreamStatus = error.response?.status;
  const upstreamDetail = error.response?.data?.detail;
  const status = upstreamStatus >= 400 && upstreamStatus < 500 ? upstreamStatus : 502;

  console.error("Python recognition service error:", upstreamDetail || error.message);

  return res.status(status).json({
    success: false,
    message: fallbackMessage,
  });
}

/**
 * Forward webcam image to Python FastAPI service.
 */
async function predictSign(req, res) {
  try {
    if (!PYTHON_SERVICE_URL) {
      return res.status(503).json({
        success: false,
        message: "Python recognition service URL is not configured.",
      });
    }

    const sessionId = sessionPayload(req, res);
    if (!sessionId) return;

    const { image } = req.body;

    if (
      typeof image !== "string"
      || !image.startsWith("data:image/")
      || image.length > 5_500_000
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid, size-limited Base64 webcam image data URL is required.",
      });
    }

    const response = await axiosClient.post(
      "/predict",
      {
        image,
        session_id: sessionId,
      }
    );

    return res.status(200).json({
      success: true,
      ...response.data,
    });
  } catch (error) {
    return forwardError(res, error, "Python recognition service failed.");
  }
}

/**
 * Edit recognized text.
 */
async function editText(req, res) {
  try {
    if (!PYTHON_SERVICE_URL) {
      return res.status(503).json({
        success: false,
        message: "Python service URL is not configured.",
      });
    }

    const sessionId = sessionPayload(req, res);
    if (!sessionId) return;

    const { action } = req.body;

    if (!["backspace", "space", "clear"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action.",
      });
    }

    const response = await axiosClient.post(
      "/edit-text",
      {
        session_id: sessionId,
        action,
      },
      { timeout: 15000 }
    );

    return res.json({
      success: true,
      ...response.data,
    });
  } catch (error) {
    return forwardError(res, error, "Unable to edit recognized text.");
  }
}

/**
 * Reset recognition session.
 */
async function resetSession(req, res) {
  try {
    if (!PYTHON_SERVICE_URL) {
      return res.status(503).json({
        success: false,
        message: "Python service URL is not configured.",
      });
    }

    const sessionId = sessionPayload(req, res);
    if (!sessionId) return;

    const response = await axiosClient.post(
      "/reset",
      { session_id: sessionId },
      { timeout: 15000 }
    );

    return res.json({
      success: true,
      ...response.data,
    });
  } catch (error) {
    return forwardError(res, error, "Unable to reset recognition session.");
  }
}

module.exports = {
  predictSign,
  editText,
  resetSession,
};
