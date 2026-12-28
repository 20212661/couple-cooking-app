import app from './app';
import { assertProductionConfig } from './config';
import { runMigrations } from './migrations/migrate';
import { deleteUnusedImages } from './utils/images';

const PORT = process.env.PORT ?? 3000;
const IMAGE_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

assertProductionConfig();

// Run migrations before starting server
runMigrations();

/** 清理失败不影响服务，下次再试 */
function cleanUpImages(): void {
  try {
    const count = deleteUnusedImages();
    if (count > 0) console.log(`Deleted ${count} unused images`);
  } catch (err) {
    console.error('Failed to delete unused images:', err);
  }
}

app.listen(PORT, (err?: Error) => {
  // Express 5 会把端口占用等错误传给回调，而不是抛出
  if (err) throw err;
  console.log(`Server is running on port ${PORT}`);

  cleanUpImages();
  setInterval(cleanUpImages, IMAGE_CLEANUP_INTERVAL_MS);
});
