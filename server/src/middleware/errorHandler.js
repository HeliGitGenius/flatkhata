import mongoose from 'mongoose';

export function notFound(req, res) {
  res.status(404).json({ message: `No route for ${req.method} ${req.originalUrl}` });
}

function validationMessage(err) {
  const [first] = Object.values(err.errors);
  // Mongoose's own message for a wrong type is long and technical.
  return first.name === 'CastError' ? `Invalid value for ${first.path}` : first.message;
}

// Express treats a function with four arguments as an error handler.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: validationMessage(err) });
  }
  // Happens when an id in the URL is not a real MongoDB id.
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'This link is not valid' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
}
