import { Dialect, Sequelize } from 'sequelize';
import dbConfig from '../../config/db.config';

export const sequelize = new Sequelize(dbConfig.database!, dbConfig.username!, dbConfig.password, {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect as Dialect,
        pool: {
        max: process.env.NODE_ENV === 'development' ? 10 : 30, // default cukup 30 per instance
        min: 2,             // simpan koneksi idle minimal agar cepat respon
        acquire: 60000,     // tunggu koneksi sampai 60 detik sebelum timeout
        idle: 15000,        // koneksi idle dilepas setelah 15 detik
        evict: 5000,        // periksa koneksi idle setiap 5 detik
    },

    // SQL_BENCHMARK=1 memberi durasi per query tanpa harus menyalakan
    // NODE_ENV=development (di .env nilainya 'local', jadi cabang lama tidak
    // pernah aktif dan selama ini tidak ada log query sama sekali).
    // SQL dipotong 300 karakter: UPDATE di jalur handover membawa sampai 500
    // primary key inline, dan console.log itu tulisan sinkron — mencetaknya
    // utuh akan menambah latensi ke request yang sedang diukur.
    benchmark: process.env.SQL_BENCHMARK === '1',
    logging:
        process.env.SQL_BENCHMARK === '1'
            ? (sql: string, timingMs?: number) =>
                  console.log(`[sql] ${timingMs ?? '?'}ms ${String(sql).slice(0, 300)}`)
            : process.env.NODE_ENV === 'development'
              ? console.log
              : false,

    retry: {
        max: 3,
    },
});

export async function authenticateDatabase() {
    try {
        await sequelize.authenticate();
        console.log('[Database] Connected successfully');
    } catch (error) {
        console.error('[Database] Connection failed:', error);
        throw new Error('Failed to connect to database');
    }
}

// to validate schema
// (async () => {
//     try {
//         await sequelize.sync({ alter: true });
//         console.log('Database schema synchronized successfully!');
//     } catch (error) {
//         console.error('Failed to synchronize database schema:', error);
//     }
// })();
