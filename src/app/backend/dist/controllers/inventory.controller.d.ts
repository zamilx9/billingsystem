import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare function getInventoryLogs(req: Request, res: Response): Promise<void>;
export declare function manualAdjustment(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=inventory.controller.d.ts.map