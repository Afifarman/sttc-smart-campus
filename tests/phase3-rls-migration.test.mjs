import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../supabase/migrations/20261229150000_phase3_erp_crud.sql", import.meta.url), "utf8");
const actions = readFileSync(new URL("../src/app/erp/actions.ts", import.meta.url), "utf8");
const modules = readFileSync(new URL("../src/app/erp/module-config.ts", import.meta.url), "utf8");

test("guard trigger function uses valid dollar quoting", () => {
  assert.match(migration, /create or replace function private\.erp_guard_record_mutation\(\)[\s\S]*?as \$\$[\s\S]*?\$\$;/i);
  assert.doesNotMatch(migration, /as \$\s*begin/i);
});

test("every ERP table enables RLS", () => {
  for (const table of ["erp_institutes", "erp_roles", "erp_user_roles", "erp_role_permissions", "erp_records", "erp_audit_events"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security;`));
  }
});

test("all twelve defined roles are present in the permission matrix", () => {
  for (const role of ["super_admin", "institute_admin", "dept_head", "academic_coordinator", "trainer", "assessor", "accounts_officer", "stipend_officer", "inventory_officer", "document_officer", "auditor", "trainee"]) {
    assert.ok(migration.includes(`'${role}'`), `missing role ${role}`);
  }
});

test("role checks are bound to department, assigned user, or trainee identity", () => {
  assert.match(migration, /ur\.department_id = _department_id/);
  assert.match(migration, /_assigned_user_id = auth\.uid\(\)/);
  assert.match(migration, /_subject_user_id = auth\.uid\(\)/);
  assert.match(migration, /new\.department_id is distinct from old\.department_id/);
  assert.match(migration, /new\.assigned_user_id is distinct from old\.assigned_user_id/);
  assert.match(migration, /new\.subject_user_id is distinct from old\.subject_user_id/);
});

test("privileged record permission helper is not callable by anon or PUBLIC", () => {
  assert.match(migration, /revoke all on function private\.erp_has_record_permission\([\s\S]*?from public, anon;/i);
  assert.match(migration, /grant execute on function private\.erp_has_record_permission\([\s\S]*?to authenticated;/i);
  assert.doesNotMatch(migration, /grant execute on function private\.erp_has_permission/i);
  assert.doesNotMatch(migration, /raw_user_meta_data|user_metadata/i);
});

test("record UPDATE policy has both USING and WITH CHECK and hard DELETE is unavailable", () => {
  const updatePolicy = migration.slice(migration.indexOf('create policy "erp records scoped update"'), migration.indexOf("-- Hard delete"));
  assert.match(updatePolicy, /using \(/i);
  assert.match(updatePolicy, /with check \(/i);
  assert.match(migration, /grant select, insert, update on public\.erp_records to authenticated;/);
  assert.doesNotMatch(migration, /grant[^;]*delete on public\.erp_records/i);
});

test("audit rows retain the same row-scope fields as their source record", () => {
  assert.match(migration, /department_id,assigned_user_id,subject_user_id,[\s\S]*?target_row\.department_id,[\s\S]*?target_row\.assigned_user_id,[\s\S]*?target_row\.subject_user_id/);
  assert.match(migration, /private\.erp_has_record_permission\(institute_id,module_key,'read',department_id,assigned_user_id,subject_user_id\)/);
});

test("trainee profile linkage is unique and server-created records carry trusted scope", () => {
  assert.match(migration, /erp_student_auth_link_unique_idx/);
  assert.match(actions, /assigned_user_id: user\.id/);
  assert.match(actions, /department_id: departmentId/);
  assert.match(actions, /subject_user_id: linkedAuthUserId \|\| null/);
  assert.match(actions, /auth_user_id/);
  assert.match(modules, /auth_user_id/);
});
