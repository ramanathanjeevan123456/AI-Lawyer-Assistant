import mongoose from 'mongoose';

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth(): { status: 'up' | 'down'; detail: string } {
  const state = mongoose.connection.readyState;
  return state === 1
    ? { status: 'up', detail: 'connected' }
    : { status: 'down', detail: `readyState=${state}` };
}
