-- MedVault tests for 0001_medvault_core.sql
-- Run in a STAGING project only, AFTER 0001. Everything runs inside a transaction that is rolled back,
-- so no test data is kept. Success = a NOTICE saying ALL TESTS PASSED. Failure = an error naming the test.
-- STATUS: written, never executed.
begin;

do $$
declare
  a constant text := '{"sub":"11111111-1111-1111-1111-111111111111"}';
  b constant text := '{"sub":"22222222-2222-2222-2222-222222222222"}';
  ws_a uuid; ws_b uuid; type_id uuid; rec uuid; n int; ok boolean; v int; rv1 bigint; rv2 bigint;
begin
  -- T1: user A creates a workspace and a record
  perform set_config('request.jwt.claims', a, true);
  execute 'set local role authenticated';
  ws_a := medvault.create_workspace('Test A');
  select id into type_id from medvault.record_types where workspace_id = ws_a and key = 'disease';
  if type_id is null then raise exception 'T1 FAILED: seeded record type missing'; end if;
  insert into medvault.records(workspace_id, record_type_id, title) values (ws_a, type_id, 'Test record') returning id into rec;
  select count(*) into n from medvault.record_types where workspace_id = ws_a;
  if n <> 9 then raise exception 'T1 FAILED: expected 9 record types, got %', n; end if;

  -- T2: user B cannot see A's data
  perform set_config('request.jwt.claims', b, true);
  select count(*) into n from medvault.records where workspace_id = ws_a;
  if n <> 0 then raise exception 'T2 FAILED: B can read A records (%)', n; end if;
  select count(*) into n from medvault.workspaces where id = ws_a;
  if n <> 0 then raise exception 'T2 FAILED: B can see A workspace'; end if;

  -- T3: B cannot write into A's workspace
  ok := false;
  begin
    insert into medvault.records(workspace_id, record_type_id, title) values (ws_a, type_id, 'Intruder');
  exception when others then ok := true; end;
  if not ok then raise exception 'T3 FAILED: B inserted into A workspace'; end if;

  -- T4: B cannot update A's record (silently 0 rows)
  update medvault.records set title = 'Hacked' where id = rec;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'T4 FAILED: B updated A record'; end if;

  -- T5: A cannot hard-delete (no DELETE privilege)
  perform set_config('request.jwt.claims', a, true);
  ok := false;
  begin
    delete from medvault.records where id = rec;
  exception when others then ok := (sqlstate = '42501'); end;
  if not ok then raise exception 'T5 FAILED: hard delete by user was not blocked by privileges'; end if;

  -- T6: A can soft delete and restore; row_version increments
  select row_version into rv1 from medvault.records where id = rec;
  update medvault.records set deleted_at = now() where id = rec;
  select row_version into rv2 from medvault.records where id = rec;
  if rv2 <= rv1 then raise exception 'T6 FAILED: row_version did not increment'; end if;
  update medvault.records set deleted_at = null where id = rec;

  -- T7: snapshot creates an immutable version
  v := medvault.snapshot_record(rec, 'test');
  if v <> 1 then raise exception 'T7 FAILED: expected version 1, got %', v; end if;

  -- T8: favorites can be removed (exempt table)
  insert into medvault.favorites(user_id, record_id) values ('11111111-1111-1111-1111-111111111111', rec);
  delete from medvault.favorites where record_id = rec;

  -- T9: privileged role still cannot hard-delete (trigger, not RLS)
  execute 'reset role';
  ok := false;
  begin
    delete from medvault.records where id = rec;
  exception when others then ok := (sqlstate = 'P0001'); end;
  if not ok then raise exception 'T9 FAILED: trigger did not block hard delete for owner role'; end if;

  -- T10: truncate blocked
  ok := false;
  begin
    truncate medvault.record_versions;
  exception when others then ok := (sqlstate = 'P0001'); end;
  if not ok then raise exception 'T10 FAILED: truncate not blocked by trigger'; end if;

  -- T11: append-only tables cannot be updated
  ok := false;
  begin
    update medvault.record_versions set change_note = 'tampered' where record_id = rec;
  exception when others then ok := (sqlstate = 'P0001'); end;
  if not ok then raise exception 'T11 FAILED: record_versions was updatable'; end if;
  ok := false;
  begin
    update medvault.audit_logs set action = 'tampered';
  exception when others then ok := (sqlstate = 'P0001'); end;
  if not ok then raise exception 'T11 FAILED: audit_logs was updatable'; end if;

  -- T12: audit trail recorded the record changes
  select count(*) into n from medvault.audit_logs where table_name = 'records' and row_id = rec::text;
  if n < 2 then raise exception 'T12 FAILED: expected audit rows, got %', n; end if;

  raise notice 'ALL TESTS PASSED (12 groups)';
end $$;

rollback;
