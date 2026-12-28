-- Renaming keeps every account and its role.
ALTER TYPE "role_name" RENAME VALUE 'BRAND_MARKETING' TO 'BLOG_MANAGER';
ALTER TYPE "role_name" RENAME VALUE 'AGRONOMY' TO 'PRODUCT_MANAGER';
ALTER TYPE "content_status" RENAME VALUE 'AGRONOMY_APPROVED' TO 'APPROVED';

-- Product managers don't review content, so whatever is still waiting goes to the admins.
UPDATE "approval_requests" SET "required_role" = 'ADMIN' WHERE "status" = 'PENDING';

