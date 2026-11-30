import { Router } from 'express';
import { authenticate } from '../middlewares/authorization';
import rateLimitter from '../middlewares/rateLimitter';
import { allRead, authorizeRoles, onlySuperAdmin } from '../middlewares/authorizeRoles';
import { validateRequest } from '../middlewares/validateRequest';
import {
    createBudgetSource,
    getAllBudgetSource,
    getBudgetSourceById,
    updateBudgetSource,
} from '../controllers/coreMasterDataController';
import { createBudgetSourceSchema, updateBudgetSourceSchema } from '../request-schemas/coreMasterData.schema';

// /budget-source: SMILE core master data, read and written on core (see coreMasterDataController).
// Core applies its own permission check on top of the WMS role check.
const router = Router();

router
    .route('/')
    .get(authenticate, rateLimitter, authorizeRoles(allRead), getAllBudgetSource)
    .post(
        authenticate,
        rateLimitter,
        authorizeRoles(onlySuperAdmin),
        validateRequest(createBudgetSourceSchema),
        createBudgetSource,
    );

router
    .route('/:id')
    .get(authenticate, rateLimitter, authorizeRoles(allRead), getBudgetSourceById)
    .put(
        authenticate,
        rateLimitter,
        authorizeRoles(onlySuperAdmin),
        validateRequest(updateBudgetSourceSchema),
        updateBudgetSource,
    );

export default router;
