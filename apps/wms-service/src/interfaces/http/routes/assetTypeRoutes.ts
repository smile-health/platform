import { Router } from 'express';
import { authenticate } from '../middlewares/authorization';
import rateLimitter from '../middlewares/rateLimitter';
import { allRead, authorizeRoles, onlySuperAdmin } from '../middlewares/authorizeRoles';
import { validateRequest } from '../middlewares/validateRequest';
import {
    createAssetType,
    getAllAssetType,
    getAssetTypeById,
    updateAssetType,
} from '../controllers/coreMasterDataController';
import { createAssetTypeSchema, updateAssetTypeSchema } from '../request-schemas/coreMasterData.schema';

// /asset-type: SMILE core master data, read and written on core (see coreMasterDataController).
// Core applies its own permission check on top of the WMS role check.
const router = Router();

router
    .route('/')
    .get(authenticate, rateLimitter, authorizeRoles(allRead), getAllAssetType)
    .post(
        authenticate,
        rateLimitter,
        authorizeRoles(onlySuperAdmin),
        validateRequest(createAssetTypeSchema),
        createAssetType,
    );

router
    .route('/:id')
    .get(authenticate, rateLimitter, authorizeRoles(allRead), getAssetTypeById)
    .put(
        authenticate,
        rateLimitter,
        authorizeRoles(onlySuperAdmin),
        validateRequest(updateAssetTypeSchema),
        updateAssetType,
    );

export default router;
