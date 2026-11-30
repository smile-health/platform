import express from 'express';
import { authenticate } from '../../middlewares/authorization';
import rateLimitter from '../../middlewares/rateLimitter';
import { authorizeRoles, allRead } from '../../middlewares/authorizeRoles';
import { scanQrCode, scanQrCodeForReweigh } from '../../controllers/mobile/scanQrCodeController';

const router = express.Router();

// Timbang ulang kantong batal salah berat (PIC1060-16821). Didaftarkan sebelum '/:id'.
router.get(
    '/re-weigh/:id',
    authenticate,
    rateLimitter,
    authorizeRoles(allRead),
    scanQrCodeForReweigh,
);

router.get(
    '/:id',
    authenticate,
    rateLimitter,
    authorizeRoles(allRead),
    scanQrCode,
);

export default router;
