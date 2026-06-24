-- CreateIndex
CREATE INDEX "cashier_shifts_cashier_id_shift_closed_idx" ON "cashier_shifts"("cashier_id", "shift_closed");

-- CreateIndex
CREATE INDEX "cashier_shifts_closed_by_idx" ON "cashier_shifts"("closed_by");

-- CreateIndex
CREATE INDEX "cashier_shifts_start_time_idx" ON "cashier_shifts"("start_time");

-- CreateIndex
CREATE INDEX "cashier_shifts_shift_closed_idx" ON "cashier_shifts"("shift_closed");

-- CreateIndex
CREATE INDEX "categories_name_idx" ON "categories"("name");

-- CreateIndex
CREATE INDEX "customers_is_active_idx" ON "customers"("is_active");

-- CreateIndex
CREATE INDEX "customers_customer_name_idx" ON "customers"("customer_name");

-- CreateIndex
CREATE INDEX "customers_created_at_idx" ON "customers"("created_at");

-- CreateIndex
CREATE INDEX "inventory_logs_product_id_created_at_idx" ON "inventory_logs"("product_id", "created_at");

-- CreateIndex
CREATE INDEX "inventory_logs_performed_by_idx" ON "inventory_logs"("performed_by");

-- CreateIndex
CREATE INDEX "inventory_logs_action_type_idx" ON "inventory_logs"("action_type");

-- CreateIndex
CREATE INDEX "inventory_logs_created_at_idx" ON "inventory_logs"("created_at");

-- CreateIndex
CREATE INDEX "password_reset_logs_user_id_idx" ON "password_reset_logs"("user_id");

-- CreateIndex
CREATE INDEX "password_reset_logs_reset_by_idx" ON "password_reset_logs"("reset_by");

-- CreateIndex
CREATE INDEX "password_reset_logs_created_at_idx" ON "password_reset_logs"("created_at");

-- CreateIndex
CREATE INDEX "payments_sale_id_idx" ON "payments"("sale_id");

-- CreateIndex
CREATE INDEX "payments_payment_method_idx" ON "payments"("payment_method");

-- CreateIndex
CREATE INDEX "payments_created_by_idx" ON "payments"("created_by");

-- CreateIndex
CREATE INDEX "payments_payment_date_idx" ON "payments"("payment_date");

-- CreateIndex
CREATE INDEX "price_change_logs_product_id_idx" ON "price_change_logs"("product_id");

-- CreateIndex
CREATE INDEX "price_change_logs_changed_by_idx" ON "price_change_logs"("changed_by");

-- CreateIndex
CREATE INDEX "price_change_logs_changed_at_idx" ON "price_change_logs"("changed_at");

-- CreateIndex
CREATE INDEX "products_is_active_idx" ON "products"("is_active");

-- CreateIndex
CREATE INDEX "products_category_id_idx" ON "products"("category_id");

-- CreateIndex
CREATE INDEX "products_product_name_idx" ON "products"("product_name");

-- CreateIndex
CREATE INDEX "products_current_stock_idx" ON "products"("current_stock");

-- CreateIndex
CREATE INDEX "products_reorder_level_idx" ON "products"("reorder_level");

-- CreateIndex
CREATE INDEX "products_expiry_date_idx" ON "products"("expiry_date");

-- CreateIndex
CREATE INDEX "products_created_by_idx" ON "products"("created_by");

-- CreateIndex
CREATE INDEX "products_created_at_idx" ON "products"("created_at");

-- CreateIndex
CREATE INDEX "purchase_items_purchase_id_idx" ON "purchase_items"("purchase_id");

-- CreateIndex
CREATE INDEX "purchase_items_product_id_idx" ON "purchase_items"("product_id");

-- CreateIndex
CREATE INDEX "purchases_supplier_id_idx" ON "purchases"("supplier_id");

-- CreateIndex
CREATE INDEX "purchases_payment_status_idx" ON "purchases"("payment_status");

-- CreateIndex
CREATE INDEX "purchases_created_by_idx" ON "purchases"("created_by");

-- CreateIndex
CREATE INDEX "purchases_created_at_idx" ON "purchases"("created_at");

-- CreateIndex
CREATE INDEX "sale_items_sale_id_idx" ON "sale_items"("sale_id");

-- CreateIndex
CREATE INDEX "sale_items_product_id_idx" ON "sale_items"("product_id");

-- CreateIndex
CREATE INDEX "sales_customer_id_idx" ON "sales"("customer_id");

-- CreateIndex
CREATE INDEX "sales_cashier_id_created_at_idx" ON "sales"("cashier_id", "created_at");

-- CreateIndex
CREATE INDEX "sales_shift_id_idx" ON "sales"("shift_id");

-- CreateIndex
CREATE INDEX "sales_payment_status_idx" ON "sales"("payment_status");

-- CreateIndex
CREATE INDEX "sales_cancellation_status_created_at_idx" ON "sales"("cancellation_status", "created_at");

-- CreateIndex
CREATE INDEX "sales_cancelled_by_idx" ON "sales"("cancelled_by");

-- CreateIndex
CREATE INDEX "sales_created_at_idx" ON "sales"("created_at");

-- CreateIndex
CREATE INDEX "stock_alerts_product_id_idx" ON "stock_alerts"("product_id");

-- CreateIndex
CREATE INDEX "stock_alerts_resolved_idx" ON "stock_alerts"("resolved");

-- CreateIndex
CREATE INDEX "stock_alerts_alert_type_idx" ON "stock_alerts"("alert_type");

-- CreateIndex
CREATE INDEX "stock_alerts_created_at_idx" ON "stock_alerts"("created_at");

-- CreateIndex
CREATE INDEX "suppliers_supplier_name_idx" ON "suppliers"("supplier_name");

-- CreateIndex
CREATE INDEX "suppliers_phone_idx" ON "suppliers"("phone");

-- CreateIndex
CREATE INDEX "suppliers_email_idx" ON "suppliers"("email");

-- CreateIndex
CREATE INDEX "suppliers_created_at_idx" ON "suppliers"("created_at");

-- CreateIndex
CREATE INDEX "suspended_bills_cashier_id_created_at_idx" ON "suspended_bills"("cashier_id", "created_at");

-- CreateIndex
CREATE INDEX "suspended_bills_customer_id_idx" ON "suspended_bills"("customer_id");

-- CreateIndex
CREATE INDEX "suspended_bills_expires_at_idx" ON "suspended_bills"("expires_at");

-- CreateIndex
CREATE INDEX "suspended_bills_created_at_idx" ON "suspended_bills"("created_at");

-- CreateIndex
CREATE INDEX "users_role_is_active_idx" ON "users"("role", "is_active");

-- CreateIndex
CREATE INDEX "users_created_at_idx" ON "users"("created_at");
