import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare function getPurchases(req: Request, res: Response): Promise<void>;
export declare function createPurchase(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=purchases.controller.d.ts.map