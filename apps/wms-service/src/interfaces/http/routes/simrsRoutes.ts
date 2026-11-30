import { Router } from 'express';
import { authenticate } from '../middlewares/authorization';
import rateLimitter from '../middlewares/rateLimitter';
import { getSimrsDailyTransactions } from '../controllers/simrsController';

const simrsRoutes = Router();

// Role/fasyankes access is enforced in GetSimrsDailyTransactionsUseCase (super_admin: all
// fasyankes; manager & sanitarian: own fasyankes only).
simrsRoutes.get(
  '/daily-transactions/:fasyankesCode',
  authenticate,
  rateLimitter,
  getSimrsDailyTransactions,
);

export default simrsRoutes;
