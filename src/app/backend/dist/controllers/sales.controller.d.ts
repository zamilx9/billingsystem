import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare function getSales(req: AuthRequest, res: Response): Promise<void>;
export declare function getSale(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function createSale(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function cancelSale(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=sales.controller.d.ts.map