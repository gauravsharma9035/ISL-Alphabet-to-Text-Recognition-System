
const axios = require("axios");

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL;

if (!PYTHON_SERVICE_URL) {
  console.warn("PYTHON_SERVICE_URL is not configured.");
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

    const { image, session_id = "default" } = req.body;

    if (!image || typeof image !== "string") {
      return res.status(400).json({
        success: false,
        message: "A Base64 webcam image is required.",
      });
    }

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/predict`,
      {
        image,
        session_id,
      },
      {
        timeout: 30000,
        maxBodyLength: 5 * 1024 * 1024,
      }
    );

    return res.status(200).json({
      success: true,
      ...response.data,
    });
  } catch (error) {
    console.error(
      "Python prediction service error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 502).json({
      success: false,
      message: "Python recognition service failed.",
      error: error.response?.data?.detail || error.message,
    });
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

    const { session_id = "default", action } = req.body;

    if (!["backspace", "space", "clear"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action.",
      });
    }

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/edit-text`,
      {
        session_id,
        action,
      },
      { timeout: 15000 }
    );

    return res.json(response.data);
  } catch (error) {
    console.error("Edit text error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to edit recognized text.",
    });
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

    const { session_id = "default" } = req.body;

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/reset`,
      { session_id },
      { timeout: 15000 }
    );

    return res.json(response.data);
  } catch (error) {
    console.error("Reset session error:", error.message);

    return res.status(502).json({
      success: false,
      message: "Unable to reset recognition session.",
    });
  }
}

module.exports = {
  predictSign,
  editText,
  resetSession,
};
