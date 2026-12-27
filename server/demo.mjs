import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
export const uid = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
export async function database(path) {
  const db = new PGlite(path);
  if (
    !(await db.query("select to_regclass('public.properties') as name")).rows[0]
      .name
  ) {
    await db.exec(`begin;
 create role anon;
 create role authenticated;
 create role service_role bypassrls;
 create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values('${uid}');
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to anon,authenticated,service_role;
 create schema storage;
 create table storage.buckets(id text,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
 ${fs.readFileSync("supabase/migrations/20261227142607_estate.sql", "utf8")}
 insert into profiles(id,is_admin) values('${uid}',true);
 ${fs.readFileSync("supabase/seed.sql", "utf8")}
 commit;`);
  }
  return db;
}
export function demo(dir = ".demo") {
  fs.mkdirSync(dir, { recursive: true });
  const pass = dir + "/admin-password.txt";
  if (!fs.existsSync(pass))
    fs.writeFileSync(pass, randomBytes(18).toString("base64url"));
  const session = randomBytes(32).toString("hex");
  const ready = database(dir + "/pg");
  return {
    session,
    password: fs.readFileSync(pass, "utf8").trim(),
    async call(role, sql, params = []) {
      const db = await ready;
      return db.transaction(async (tx) => {
        await tx.exec("set local role " + role);
        if (role === "authenticated")
          await tx.exec("set local request.jwt.claim.sub='" + uid + "'");
        return (await tx.query(sql, params)).rows;
      });
    },
  };
}
