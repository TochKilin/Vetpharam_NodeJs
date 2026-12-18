-- Seed roles & permissions (safe to re-run). Run in pgAdmin on vetpharma_db.
INSERT INTO roles (name, description, status, created_by, created_at)
SELECT n, n, true, 'system', now() FROM unnest(ARRAY['admin','pharmacist','cashier']) n
WHERE NOT EXISTS (SELECT 1 FROM roles r WHERE r.name = n);

INSERT INTO permissions (name, description, status, created_by, created_at)
SELECT r || '.' || a, r || '.' || a, true, 'system', now()
FROM unnest(ARRAY['users','roles','permissions','brands','categories','suppliers','products','purchase_orders','sales','stock']) r,
     unnest(ARRAY['read','create','update','delete']) a
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.name = r || '.' || a);

-- cashier: read products/stock, create/read sales (role_permissions has roled_id AND role_id)
INSERT INTO role_permissions (roled_id, role_id, permission_id)
SELECT r.id, r.id, p.id FROM roles r, permissions p
WHERE r.name='cashier' AND p.name IN ('products.read','sales.read','sales.create','stock.read')
  AND NOT EXISTS (SELECT 1 FROM role_permissions x WHERE x.role_id=r.id AND x.permission_id=p.id);

-- After registering your first user, make them admin (replace 1 with the user id):
-- INSERT INTO user_roles (user_id, role_id) VALUES (1, (SELECT id FROM roles WHERE name='admin'));
