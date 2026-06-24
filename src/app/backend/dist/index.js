"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const categories_routes_1 = __importDefault(require("./routes/categories.routes"));
const products_routes_1 = __importDefault(require("./routes/products.routes"));
const inventory_routes_1 = __importDefault(require("./routes/inventory.routes"));
const customers_routes_1 = __importDefault(require("./routes/customers.routes"));
const suppliers_routes_1 = __importDefault(require("./routes/suppliers.routes"));
const purchases_routes_1 = __importDefault(require("./routes/purchases.routes"));
const sales_routes_1 = __importDefault(require("./routes/sales.routes"));
const payments_routes_1 = __importDefault(require("./routes/payments.routes"));
const suspended_bills_routes_1 = __importDefault(require("./routes/suspended-bills.routes"));
const shifts_routes_1 = __importDefault(require("./routes/shifts.routes"));
const reports_routes_1 = __importDefault(require("./routes/reports.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', users_routes_1.default);
app.use('/api/categories', categories_routes_1.default);
app.use('/api/products', products_routes_1.default);
app.use('/api/inventory', inventory_routes_1.default);
app.use('/api/customers', customers_routes_1.default);
app.use('/api/suppliers', suppliers_routes_1.default);
app.use('/api/purchases', purchases_routes_1.default);
app.use('/api/sales', sales_routes_1.default);
app.use('/api/payments', payments_routes_1.default);
app.use('/api/suspended-bills', suspended_bills_routes_1.default);
app.use('/api/shifts', shifts_routes_1.default);
app.use('/api/reports', reports_routes_1.default);
app.use('/api/dashboard', dashboard_routes_1.default);
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.listen(PORT, () => {
    console.log(`POS Backend running on port ${PORT}`);
    // Pre-warm the DB connection in the background (non-blocking)
    (async () => {
        try {
            const { PrismaClient } = await Promise.resolve().then(() => __importStar(require('@prisma/client')));
            const warmup = new PrismaClient({ errorFormat: 'minimal' });
            // Set a timeout for the query (5 seconds)
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('DB warmup timeout')), 5000));
            await Promise.race([warmup.$queryRaw `SELECT 1`, timeoutPromise]).catch(() => { });
            await warmup.$disconnect();
        }
        catch (e) {
            // Silently fail - database might not be running yet
        }
    })();
});
exports.default = app;
//# sourceMappingURL=index.js.map