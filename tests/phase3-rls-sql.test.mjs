import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sql = readFileSync(new URL("../supabase/migrations/20261230053823_phase3_erp_crud.sql", import.meta.url), "utf8");

test("all SQL function bodies use paired dollar delimiters", () => {
  assert.doesNotMatch(sql, /\bas \$(?!\$)/i, "function bodies must open with a paired $$ delimiter");
  assert.doesNotMatch(sql, /\n\$;\n/);
  const functions = [...sql.matchAll(/create or replace function ([\s\S]*?)\n\$\$;/gi)];
  assert.equal(functions.length, 4, "expected the permission helper and three trigger functions");
  assert.match(sql, /erp_has_record_permission\([\s\S]*?as \$\$[\s\S]*?\$\$;/i);
  assert.match(sql, /erp_guard_record_mutation\(\)[\s\S]*?as \$\$[\s\S]*?\$\$;/i);
  assert.match(sql, /erp_audit_record\(\)[\s\S]*?as \$\$[\s\S]*?\$\$;/i);
});

test("auditor and department roles are restricted to their assigned department", () => {
  assert.match(sql, /ur\.role_key in \('dept_head', 'academic_coordinator', 'auditor'\)[\s\S]*?ur\.department_id = _department_id/);
  assert.doesNotMatch(sql, /'document_officer', 'auditor'/);
});

test("trainees are limited to their linked Auth identity", () => {
  assert.match(sql, /ur\.role_key = 'trainee' and _subject_user_id = auth\.uid\(\)/);
  assert.match(sql, /create unique index if not exists erp_student_auth_link_unique_idx/);
});
