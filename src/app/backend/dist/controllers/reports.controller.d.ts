import { Request, Response } from 'express';
export declare function dailySalesReport(req: Request, res: Response): Promise<void>;
export declare function monthlySalesReport(req: Request, res: Response): Promise<void>;
export declare function profitReport(req: Request, res: Response): Promise<void>;
export declare function inventoryReport(req: Request, res: Response): Promise<void>;
export declare function cashierReport(req: Request, res: Response): Promise<void>;
export declare function expiryReport(req: Request, res: Response): Promise<void>;
export declare function zReport(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=reports.controller.d.ts.map