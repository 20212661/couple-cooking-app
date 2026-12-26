import app from './app';
import { assertProductionConfig } from './config';
import { runMigrations } from './migrations/migrate';

const PORT = process.env.PORT ?? 3000;

assertProductionConfig();

// Run migrations before starting server
runMigrations();

app.listen(PORT, (err?: Error) => {
  // Express 5 会把端口占用等错误传给回调，而不是抛出
  if (err) throw err;
  console.log(`Server is running on port ${PORT}`);
});
