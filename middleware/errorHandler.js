export const errorHandler = (err, res) => {
  console.error(err);

  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      error: 'validation error',
      details: err.details?.map((d) => d.message) || []
    });
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'internal Server Error'
  });
};