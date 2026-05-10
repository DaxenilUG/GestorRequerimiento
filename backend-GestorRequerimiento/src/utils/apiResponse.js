export const sendSuccess = (res, message, data = null, statusCode = 200, extra = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...extra
  });
};

export const sendError = (res, message, statusCode = 500, data = null, extra = {}) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
    ...extra
  });
};
