require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\n🌤  Weather Intelligence Platform`);
    console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Listening   : http://localhost:${PORT}`);
    console.log(`   Health      : http://localhost:${PORT}/health`);
    console.log(`   API base    : http://localhost:${PORT}/api/weather`);
    console.log(`   Exports     : http://localhost:${PORT}/api/export/{json|csv|markdown}`);
    console.log(`   Swagger UI  : http://localhost:${PORT}/api-docs\n`);
  });
};

start();
