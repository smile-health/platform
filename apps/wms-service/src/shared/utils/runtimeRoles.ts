import { parseBoolean } from './parseBoolean';

// Satu image wms-backend dipakai beberapa Deployment (BA-979): pod API utama dan pod
// khusus export (wms-backend-export). Pod export mematikan scheduler dan consumer
// RabbitMQ supaya cron dan pemrosesan antrean tidak berjalan dobel di luar pod utama.
// Default tetap aktif: env yang tidak di-set atau tidak dikenali tidak mengubah perilaku lama.

type Env = Record<string, string | undefined>;

function flag(env: Env, name: string): boolean {
    return parseBoolean(env[name]) ?? true;
}

export function isSchedulerEnabled(env: Env = process.env): boolean {
    return flag(env, 'ENABLE_SCHEDULERS');
}

export function isConsumerEnabled(env: Env = process.env): boolean {
    return flag(env, 'ENABLE_CONSUMERS');
}
