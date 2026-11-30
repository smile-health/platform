import { Router } from 'express';
import rateLimitter from '../middlewares/rateLimitter';
import { authenticate } from '../middlewares/authorization';
import { authorizeRoles, allRead, onlySuperAdmin } from '../middlewares/authorizeRoles';
import { validateRequest } from '../middlewares/validateRequest';
import {
  createWasteBagCancellationSchema,
  triggerAutoAcknowledgeSchema,
  wasteBagCancellationCountSchema,
  wasteBagCancellationHistorySchema,
  wasteBagCancellationListSchema,
} from '../request-schemas/wasteBagCancellation.schema';
import {
  acknowledgeWasteBagCancellation,
  countWasteBagCancellation,
  createWasteBagCancellation,
  getAllWasteBagCancellation,
  getWasteBagCancellationHistory,
  getWasteBagCancellationDetail,
  triggerAutoAcknowledgeWasteBagCancellation,
} from '../controllers/wasteBagCancellationController';

// Role dicek di use case (isOperator / isAdmin / isSuperAdmin), authorizeRoles belum benar-benar memfilter.
const wasteBagCancellation = Router();

wasteBagCancellation.post(
  '/',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  validateRequest(createWasteBagCancellationSchema),
  createWasteBagCancellation,
);

wasteBagCancellation.get(
  '/',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  validateRequest(wasteBagCancellationListSchema),
  getAllWasteBagCancellation,
);

wasteBagCancellation.get(
  '/count',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  validateRequest(wasteBagCancellationCountSchema),
  countWasteBagCancellation,
);

// Super admin dicek di controller.
wasteBagCancellation.post(
  '/trigger-auto-acknowledge',
  authenticate,
  rateLimitter,
  authorizeRoles(onlySuperAdmin),
  validateRequest(triggerAutoAcknowledgeSchema),
  triggerAutoAcknowledgeWasteBagCancellation,
);

// Harus sebelum '/:id'.
wasteBagCancellation.get(
  '/history',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  validateRequest(wasteBagCancellationHistorySchema),
  getWasteBagCancellationHistory,
);

wasteBagCancellation.get(
  '/:id',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  getWasteBagCancellationDetail,
);

wasteBagCancellation.patch(
  '/:id/acknowledge',
  authenticate,
  rateLimitter,
  authorizeRoles(allRead),
  acknowledgeWasteBagCancellation,
);

export default wasteBagCancellation;
