import { Request, Response } from 'express';
export declare function getPagination(req: Request): {
    page: number;
    limit: number;
    skip: number;
    take: number;
};
export declare function setPaginationHeaders(res: Response, page: number, limit: number, total?: number): void;
//# sourceMappingURL=pagination.d.ts.map