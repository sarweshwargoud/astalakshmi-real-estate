import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { database, uid } from "../server/demo.mjs";
import { handle } from "../api/estate.mjs";
test("database permissions, API review lifecycle, visits, fees, audit and demo cleanup", async () => {
  const db = await database(undefined);
  try {
    const demo = {
      session: "test",
      password: "local",
      call: (role: string, sql: string, args: any[] = []) =>
        db.transaction(async (tx) => {
          await tx.exec("set local role " + role);
          if (role === "authenticated")
            await tx.exec("set local request.jwt.claim.sub='" + uid + "'");
          return (await tx.query(sql, args)).rows;
        }),
    };
    await db.exec(
      "insert into properties(title,location,kind,price,area,unit,intent) values ('Private','Hyderabad','Villa',100,10,'sq. ft.','Buy')",
    );
    assert.equal(
      (await demo.call("anon", "select * from properties")).length,
      10,
    );
    assert.equal(
      (await demo.call("authenticated", "select * from properties")).length,
      11,
    );
    await assert.rejects(demo.call("anon", "select * from transactions"));
    await assert.rejects(
      demo.call("anon", "insert into enquiries default values"),
    );
    await db.exec("set role authenticated");
    assert.equal((await db.query("select * from properties")).rows.length, 10);
    assert.equal((await db.query("select * from transactions")).rows.length, 0);
    await assert.rejects(db.exec("insert into transactions(sale) values(100)"));
    await assert.rejects(db.exec("update profiles set is_admin=true"));
    await db.exec("reset role");
    async function invoke(body: any, admin = false, code = 200) {
      let result: any;
      const req = {
        method: "POST",
        body,
        socket: { remoteAddress: "::1" },
        headers: {
          "content-type": "application/json",
          host: "localhost",
          origin: "http://localhost",
          cookie: admin ? "estate=test" : "",
        },
      };
      const res = {
        statusCode: 0,
        setHeader() {},
        end(s: string) {
          result = JSON.parse(s);
        },
      };
      await handle(req, res, demo);
      assert.equal(res.statusCode, code, JSON.stringify(result).slice(0, 200));
      return result;
    }
    await invoke({ action: "dashboard" }, false, 401);
    await invoke(
      { action: "login", email: "a", password: "wrong" },
      false,
      401,
    );
    await invoke({ action: "login", email: "a", password: "local" });
    const record = { name: "Sample owner", phone: "9000000000", consent: true };
    const submit = (table: string, extra: object) =>
      invoke({ action: "submit", table, record: { ...record, ...extra } });
    await submit("enquiries", {
      service: "Schedule Visit",
      visit: "2099-05-02T10:00",
    });
    await submit("loan_enquiries", {
      employment: "Other",
      amount: 1000,
      preferred: "Plot",
      callback: "Morning",
    });
    const lot = {
      kind: "Residential plot",
      location: "Medchal",
      price: 500000,
      unit: "sq. yd.",
      area: 100,
    };
    await submit("property_submissions", {
      ...lot,
      intent: "Sell",
      privacy: true,
      contact: "Call",
    });
    await invoke(
      {
        action: "submit",
        table: "property_submissions",
        record: {
          ...record,
          ...lot,
          intent: "Sell",
          privacy: true,
          contact: "Call",
        },
        photos: ["data:image/jpeg;base64,AAAA"],
      },
      false,
      400,
    );
    const save = (table: string, record: any) =>
      invoke({ action: "save", table, record }, true);
    const property = {
      ...lot,
      title: "Private listing",
      intent: "Buy",
      images: ["/6.webp"],
      status: "Available",
    };
    const { id } = await save("properties", property);
    await save("properties", { id, ...property, published: true });
    assert.equal(
      (await demo.call("anon", "select * from properties")).length,
      11,
    );
    const tx = await save("transactions", {
      sale: 5000000,
      advance: 200000,
      property_id: id,
      sellerFee: 50000,
      buyerFee: 50000,
    });
    await save("transaction_payments", {
      transaction_id: tx.id,
      amount: 20000,
      status: "Received",
      purpose: "Commission",
    });
    const d = await invoke({ action: "dashboard" }, true);
    assert.equal(d.site_visits.length, 1);
    assert.equal(d.property_submissions[0].status, "Pending review");
    assert.equal(d.loan_enquiries.length, 1);
    assert.equal(+d.commissions[0].buyer, 50000);
    assert.ok(d.activity_logs.length > 0);
    await invoke(
      { action: "delete", table: "properties", record: { id } },
      true,
    );
    await db.exec(readFileSync("supabase/remove-demo.sql", "utf8"));
    assert.equal(
      (await demo.call("anon", "select * from properties")).length,
      0,
    );
    assert.equal(
      (await demo.call("authenticated", "select * from transactions")).length,
      1,
    );
  } finally {
    await db.close();
  }
});
