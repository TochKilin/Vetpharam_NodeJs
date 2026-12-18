const notFound = (req, res) => res.status(404).json({ error: 'Route not found' });


const errorHandler = (err, req, res, next) => {
// PostgresSQL error codes
  if (err.code === '23505') return res.status(409).json({ error: 'Duplicate value', detail: err.detail });
  if (err.code === '23503') return res.status(400).json({ error: 'Invalid reference / record in use', detail: err.detail });
  if (err.code === '23502') return res.status(400).json({ error: 'Missing required field', detail: err.column });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}

module.exports = {notFound, errorHandler}