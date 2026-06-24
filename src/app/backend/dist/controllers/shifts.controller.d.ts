import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare function getShifts(req: AuthRequest, res: Response): Promise<void>;
export declare function getShift(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function openShift(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
export declare function closeShift(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=shifts.controller.d.ts.map