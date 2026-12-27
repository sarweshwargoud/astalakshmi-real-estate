import { createClient } from "@supabase/supabase-js";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { intake, split } from "../server/validation.mjs";

const catalogue = [
  "properties",
  "business_settings",
  "completed_deals",
  "testimonials",
];
const editable = [
  ...catalogue,
  "property_submissions",
  "enquiries",
  "site_visits",
  "transactions",
  "transaction_payments",
  "loan_enquiries",
];
const tables = [...editable, "activity_logs", "commissions"];
const fail = (code, message) => {
  throw Object.assign(new Error(message), { http: code });
};
const checked = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const flat = ({ data, ...r }) => ({ ...data, ...r });
async function read(req) {
  if (req.body)
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  let n = 0,
    chunks = [];
  for await (const b of req) {
    n += b.length;
    if (n > 4300000) fail(413, "Photos too large");
    chunks.push(b);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
async function encode(url) {
  if (!/^data:image\/(webp|jpeg|png);base64,/.test(url))
    fail(400, "Invalid photo");
  try {
    const img = sharp(Buffer.from(url.split(",")[1], "base64"), {
      limitInputPixels: 20000000,
    });
    if (!["webp", "jpeg", "png"].includes((await img.metadata()).format))
      throw Error();
    return await img
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    fail(400, "Invalid photo");
  }
}
/** @param {any} req @param {any} res @param {{session:string,password:string,call:Function}|null} [demo] */
export async function handle(req, res, demo = null) {
  const send = (data, status = 200) => {
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  try {
    const {
      SUPABASE_URL: url,
      SUPABASE_PUBLISHABLE_KEY: key,
      SUPABASE_SECRET_KEY: secret,
      SITE_URL,
      RATE_SALT,
    } = process.env;
    if (!demo && !(url && key && secret && SITE_URL && RATE_SALT))
      fail(503, "Server configuration required");
    const make = (key, token) =>
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: token ? { Authorization: "Bearer " + token } : {} },
      });
    const service = demo ? null : make(secret);
    const post = req.method === "POST";
    if (!post && req.method !== "GET") fail(405, "Unsupported method");
    if (post) {
      const origin = req.headers.origin;
      if (
        !req.headers["content-type"]?.startsWith("application/json") ||
        !origin ||
        (demo ? new URL(origin).host !== req.headers.host : origin !== SITE_URL)
      )
        fail(403, "Invalid origin");
    }
    const {
      action,
      table,
      record = {},
      photos = [],
      assets = [],
      password,
      email,
    } = post ? await read(req) : { action: "public" };
    const cookie = (token) =>
      res.setHeader(
        "Set-Cookie",
        "estate=" +
          token +
          "; HttpOnly; SameSite=Strict; Path=/; Max-Age=" +
          (token ? 3500 : 0) +
          (demo ? "" : "; Secure"),
      );
    const token = req.headers.cookie?.match(/(?:^|; )estate=([^;]+)/)?.[1];
    if (action === "logout") {
      cookie("");
      return send({ ok: true });
    }
    const isPublic = action === "public",
      submit = action === "submit";
    if (submit || action === "login") {
      const ip = demo
        ? req.socket.remoteAddress
        : req.headers["x-real-ip"] ||
          req.headers["x-vercel-forwarded-for"] ||
          req.socket.remoteAddress;
      const k = createHash("sha256")
        .update(action + ip + RATE_SALT)
        .digest("hex");
      const hits = demo
        ? (
            await demo.call("service_role", "select rate_check($1) as n", [k])
          )[0].n
        : checked(await service.rpc("rate_check", { k }));
      if (hits > (demo ? 60 : 10))
        fail(429, "Too many attempts. Try again in 10 minutes.");
    }
    let db = demo ? null : make(key);
    const admin = async (access) => {
      if (demo) return !!access && access === demo.session;
      if (!access) return false;
      const { data, error } = await db.auth.getUser(access);
      if (error || !data.user) return false;
      db = make(key, access);
      return !!checked(
        await db
          .from("profiles")
          .select("is_admin")
          .eq("id", data.user.id)
          .maybeSingle(),
      )?.is_admin;
    };
    if (action === "login") {
      if (typeof password !== "string" || typeof email !== "string")
        fail(400, "Check sign in details");
      const access = demo
        ? password === demo.password
          ? demo.session
          : null
        : (await db.auth.signInWithPassword({ email, password })).data.session
            ?.access_token;
      if (!(await admin(access))) fail(401, "Check your admin credentials");
      cookie(access);
      return send({ ok: true });
    }
    if (!isPublic && !submit && !(await admin(token)))
      fail(401, "Admin sign in required");
    const role = isPublic ? "anon" : submit ? "service_role" : "authenticated";
    if (isPublic || action === "dashboard") {
      const result = { demo: !!demo };
      await Promise.all(
        (isPublic ? catalogue : tables).map(async (t) => {
          const rows = demo
            ? await demo.call(
                role,
                "select * from " +
                  t +
                  " order by created_at desc,id" +
                  (t === "activity_logs" ? " limit 200" : ""),
              )
            : await (async () => {
                const all = [];
                for (let i = 0; ; i += 500) {
                  const page = checked(
                    await db
                      .from(t)
                      .select("*")
                      .order("created_at", { ascending: false })
                      .order("id")
                      .range(i, t === "activity_logs" ? 199 : i + 499),
                  );
                  all.push(...page);
                  if (page.length < 500) break;
                }
                return all;
              })();
          result[t] = rows.map(flat);
          if (!demo && t === "property_submissions")
            for (const r of result[t]) {
              if (r.images?.length)
                r.previews = checked(
                  await service.storage
                    .from("estate-review")
                    .createSignedUrls(r.images, 900),
                ).map((x) => x.signedUrl);
            }
        }),
      );
      return send(result);
    }
    if (!editable.includes(table)) fail(400, "Unknown record type");
    if (action === "delete") {
      if (!["properties", "testimonials", "completed_deals"].includes(table))
        fail(403, "Cannot delete");
      const id = z.uuid().parse(record.id);
      if (demo)
        await demo.call(role, "delete from " + table + " where id=$1", [id]);
      else checked(await db.from(table).delete().eq("id", id));
      return send({ ok: true });
    }
    if (!submit && action !== "save") fail(400, "Invalid action");
    if (submit && !Object.hasOwn(intake, table)) fail(403, "Invalid form");
    const value = submit
      ? intake[table].parse(record)
      : z.record(z.string(), z.unknown()).parse(record);
    delete value.previews;
    if (table === "transaction_payments" && !value.transaction_id)
      fail(400, "Select a transaction");
    const id = submit ? null : value.id && z.uuid().parse(value.id);
    if (
      !Array.isArray(photos) ||
      photos.length > 8 ||
      (submit && table !== "property_submissions" && photos.length)
    )
      fail(400, "Invalid photos");
    if (photos.length) {
      value.images = [];
      for (const photo of photos) {
        if (!submit && !photo.startsWith("data:")) {
          if (!/^\/(?!\/)|^https:\/\//.test(photo))
            fail(400, "Invalid image URL");
          value.images.push(photo);
          continue;
        }
        const bytes = await encode(photo);
        if (demo)
          value.images.push(
            "data:image/webp;base64," + bytes.toString("base64"),
          );
        else {
          const bucket = service.storage.from(
              submit ? "estate-review" : "estate-public",
            ),
            name = randomUUID() + ".webp";
          checked(
            await bucket.upload(name, bytes, { contentType: "image/webp" }),
          );
          value.images.push(
            submit ? name : bucket.getPublicUrl(name).data.publicUrl,
          );
        }
      }
    }
    if (table === "business_settings" && photos.length) {
      if (
        !Array.isArray(assets) ||
        assets.length !== photos.length ||
        assets.some((k) => !["logo", "portrait"].includes(k))
      )
        fail(400, "Invalid settings");
      assets.forEach((k, i) => (value[k] = value.images[i]));
      delete value.images;
    }
    if (
      table === "properties" &&
      value.published &&
      Object.values(value).includes("Verified") &&
      !value.evidence?.trim()
    )
      fail(400, "Supporting references required");
    if (
      !submit &&
      ["properties", "completed_deals"].includes(table) &&
      value.published &&
      !value.images?.length
    )
      fail(400, "Add a property photo before publishing");
    const row = split(table, value);
    let result;
    if (demo) {
      const keys = Object.keys(row),
        args = Object.values(row),
        params = keys.map((_, i) => "$" + (i + 1));
      const sql = id
        ? "update " +
          table +
          " set " +
          keys.map((k, i) => k + "=" + params[i]).join(",") +
          " where id=$" +
          args.push(id)
        : "insert into " +
          table +
          "(" +
          keys.join(",") +
          ") values(" +
          params.join(",") +
          ")";
      result = (await demo.call(role, sql + " returning id", args))[0];
    } else {
      const query = (submit ? service : db).from(table);
      result = checked(
        await (id ? query.update(row).eq("id", id) : query.insert(row))
          .select("id")
          .single(),
      );
    }
    if (!result) fail(404, "Record unavailable");
    return send({ id: result.id });
  } catch (e) {
    if (e instanceof z.ZodError)
      return send({ error: "Please check " + e.issues[0].path.join(" ") }, 400);
    if (!e.http) console.error("Estate request error", e.code || e.name);
    send(
      {
        error: e.http
          ? e.message
          : "Unable to complete request. Check the fields and try again.",
      },
      e.http || 400,
    );
  }
}
export default function handler(req, res) {
  return handle(req, res);
}
