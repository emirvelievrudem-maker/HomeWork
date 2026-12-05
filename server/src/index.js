const app = require('./app');
const config = require('./config');
const { initDb } = require('./db');

initDb();

app.listen(config.port, () => {
  console.log(`Сервер запущен: http://localhost:${config.port}`);

  if (config.nodeEnv === 'production') {
    console.log(`Витрина: http://localhost:${config.port}/`);
    console.log(`Админ-панель: http://localhost:${config.port}/admin`);
  } else {
    console.log('Витрина (Vite): http://localhost:5173/');
    console.log('Админ-панель (Vite): http://localhost:5173/admin');
  }
});
