// Drain firebase_notifications: drop maximum_temporary_storage msgs, keep the rest.
// Usage (AMQP_SERVER env required):
//   node drain.js sample [n]   -> peek n msgs (requeued), count by type
//   node drain.js drain        -> SRC -> drop junk, copy rest to KEEP queue
//   node drain.js restore      -> KEEP -> SRC (run after drain, before/after starting consumer)
// drain/restore abort if SRC has active consumers (stop notif service first).
const amqp = require('amqplib');

const SRC = 'firebase_notifications';
const KEEP = 'firebase_notifications_keep';
const DROP_TYPE = 'notification.maximum_temporary_storage.message';
const PREFETCH = 1000;

const typeOf = (buf) => {
  try {
    return JSON.parse(buf.toString()).type || '(no type)';
  } catch {
    return '(unparseable)';
  }
};

async function sample(conn, n) {
  const ch = await conn.createChannel();
  const counts = {};
  const held = [];
  for (let i = 0; i < n; i++) {
    const m = await ch.get(SRC, { noAck: false });
    if (!m) break;
    held.push(m);
    const t = typeOf(m.content);
    counts[t] = (counts[t] || 0) + 1;
  }
  held.forEach((m) => ch.nack(m, false, true)); // requeue all
  console.log(`sampled ${held.length}`, counts);
  await ch.close();
}

// Move msgs from `from` to `to`; drop those matching `shouldDrop`.
async function move(conn, from, to, shouldDrop) {
  const pub = await conn.createConfirmChannel();
  await pub.assertQueue(to, { durable: true });
  const ch = await conn.createChannel();
  const q = await ch.checkQueue(from);
  if (q.consumerCount > 0) throw new Error(`${from} has ${q.consumerCount} consumer(s); stop them first`);
  console.log(`${from}: ${q.messageCount} msgs`);
  await ch.prefetch(PREFETCH);

  let seen = 0, dropped = 0, kept = 0, idleTimer;
  return new Promise((resolve, reject) => {
    const finish = async () => {
      await pub.waitForConfirms();
      await ch.close();
      await pub.close();
      console.log(`done: seen=${seen} dropped=${dropped} kept=${kept}`);
      resolve();
    };
    const bumpIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => finish().catch(reject), 5000); // 5s no msgs = empty
    };
    bumpIdle();
    ch.consume(from, async (m) => {
      if (!m) return;
      bumpIdle();
      seen++;
      try {
        if (shouldDrop(m.content)) {
          dropped++;
        } else {
          pub.sendToQueue(to, m.content, { ...m.properties, persistent: true });
          await pub.waitForConfirms(); // ack only after copy is safe
          kept++;
        }
        ch.ack(m);
      } catch (e) {
        ch.nack(m, false, true);
        reject(e);
      }
      if (seen % 10000 === 0) console.log(`seen=${seen} dropped=${dropped} kept=${kept}`);
    });
  });
}

(async () => {
  const [mode, arg] = process.argv.slice(2);
  const conn = await amqp.connect(process.env.AMQP_SERVER);
  try {
    if (mode === 'sample') await sample(conn, Number(arg) || 200);
    else if (mode === 'drain') await move(conn, SRC, KEEP, (b) => typeOf(b) === DROP_TYPE);
    else if (mode === 'restore') await move(conn, KEEP, SRC, () => false);
    else console.log('mode: sample | drain | restore');
  } finally {
    await conn.close();
  }
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});
