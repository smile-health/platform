// The lock config is read from env when redis.config is first loaded,
// so this module must be imported before any schedule-event use case.
process.env.REDIS_SCHEDULED_EVENTS_LOCK_KEY = 'lock:events';
process.env.REDIS_SCHEDULED_EVENTS_LOCK_KEY_TTL = '30';
process.env.REDIS_SCHEDULED_EVENTS_LOCK_RETRY_INTERVAL = '1';
process.env.REDIS_SCHEDULED_EVENTS_LOCK_RETRY_COUNT = '2';
