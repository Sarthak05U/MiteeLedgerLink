const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const homeRoute = require('./src/home_route');
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`\n--- NEW REQUEST ---`);
  console.log(`METHOD: ${req.method}`);
  console.log(`URL:    ${req.url}`);
  console.log(`BODY:   `, req.body); // <--- This shows the data arriving
  next();
});

app.use('/', homeRoute);
// Error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: {
      message: err.message || 'Internal Server Error',
      status,
    },
  });
});

// Start server when run directly
if (require.main === module) {
  app.listen(port,"0.0.0.0", () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
