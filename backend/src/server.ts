import app from './app';
import { runMigrations } from './migrations/migrate';

const PORT = process.env.PORT ?? 3000;

// Run migrations before starting server
runMigrations();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
