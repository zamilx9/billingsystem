import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare function getSuspendedBills(req: AuthRequest, res: Response): Promise<void>;
export declare function suspendBill(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function resumeBill(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=suspended-bills.controller.d.ts.map