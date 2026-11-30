import { Router } from 'express';
import { authenticate } from '../middlewares/authorization';
import rateLimitter from '../middlewares/rateLimitter';
import { authorizeRoles, allRead } from '../middlewares/authorizeRoles';
import { getAllWasteStatus } from '../controllers/wasteStatusController';

const wasteStatusRoutes = Router();

wasteStatusRoutes.get('', authenticate, rateLimitter, authorizeRoles(allRead), getAllWasteStatus);

export default wasteStatusRoutes;
