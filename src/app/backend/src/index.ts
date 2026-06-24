import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import categoryRoutes from './routes/categories.routes';
import productRoutes from './routes/products.routes';
import inventoryRoutes from './routes/inventory.routes';
import customerRoutes from './routes/customers.routes';
import supplierRoutes from './routes/suppliers.routes';
import purchaseRoutes from './routes/purchases.routes';
import salesRoutes from './routes/sales.routes';
import paymentRoutes from './routes/payments.routes';
import suspendedBillRoutes from './routes/suspended-bills.routes';
import shiftRoutes from './routes/shifts.routes';
import reportRoutes from './routes/reports.routes';
import dashboardRoutes from './routes/dashboard.routes';
import prisma from './utils/prisma';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/suspended-bills', suspendedBillRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`POS Backend running on port ${PORT}`);
  
  // Pre-warm the DB connection in the background (non-blocking)
  (async () => {
    try {
      // Set a timeout for the query (5 seconds)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('DB warmup timeout')), 5000)
      );
      
      await Promise.race([prisma.$queryRaw`SELECT 1`, timeoutPromise]).catch(() => {});
    } catch (e) {
      // Silently fail - database might not be running yet
    }
  })();
});

export default app;
