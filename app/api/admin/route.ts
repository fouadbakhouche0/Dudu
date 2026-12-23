import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries, orders, qualityRecords, reviews } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { checkRequest, fail, ok, readJson } from "@/lib/security";
import { clean } from "@/lib/validation";

const ORDER_STATUS = ["pending_payment", "paid", "payment_failed", "cancelled"];
const REVIEW_STATUS = ["pending", "approved", "rejected"];
const PERMISSION = ["none", "pending", "granted"];

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  if (!(await requireAdmin())) return fail("unauthorized", 401);
  const b = await readJson(req);
  if (!b) return fail("bad_request");
  const id = Number(b.id);

  switch (b.action) {
    case "order_status": {
      if (!ORDER_STATUS.includes(String(b.status)) || typeof b.id !== "string") return fail("bad_request");
      await db.update(orders).set({ status: String(b.status), updatedAt: new Date() }).where(eq(orders.id, b.id));
      return ok();
    }
    case "order_delivery": {
      // Owner enters the delivery fee after getting a verified carrier quote.
      const fee = Number(b.feeDZD);
      if (typeof b.id !== "string" || !Number.isFinite(fee) || fee < 0 || fee > 10_000_000) return fail("bad_request");
      await db
        .update(orders)
        .set({ deliveryFee: Math.round(fee * 100), deliveryNote: clean(b.note, 200) || null, updatedAt: new Date() })
        .where(eq(orders.id, b.id));
      return ok();
    }
    case "review_status": {
      if (!REVIEW_STATUS.includes(String(b.status)) || !Number.isInteger(id)) return fail("bad_request");
      await db.update(reviews).set({ status: String(b.status) }).where(eq(reviews.id, id));
      return ok();
    }
    case "inquiry_handled": {
      if (!Number.isInteger(id)) return fail("bad_request");
      await db.update(inquiries).set({ handled: b.handled === true }).where(eq(inquiries.id, id));
      return ok();
    }
    case "quality_create": {
      const labName = clean(b.labName, 150);
      const analysisType = clean(b.analysisType, 150);
      const analysisDate = clean(b.analysisDate, 20);
      const documentNumber = clean(b.documentNumber, 100);
      if (!labName || !analysisType || !/^\d{4}-\d{2}-\d{2}$/.test(analysisDate) || !documentNumber)
        return fail("bad_request");
      await db.insert(qualityRecords).values({
        labName,
        analysisType,
        analysisDate,
        documentNumber,
        proofRef: clean(b.proofRef, 300),
        logoPermission: PERMISSION.includes(String(b.logoPermission)) ? String(b.logoPermission) : "none",
        internalNotes: clean(b.internalNotes, 1000) || null,
        isPublic: false,
      });
      return ok();
    }
    case "quality_update": {
      if (!Number.isInteger(id)) return fail("bad_request");
      const [rec] = await db.select().from(qualityRecords).where(eq(qualityRecords.id, id)).limit(1);
      if (!rec) return fail("bad_request");
      const permission = PERMISSION.includes(String(b.logoPermission)) ? String(b.logoPermission) : rec.logoPermission;
      const proofRef = b.proofRef !== undefined ? clean(b.proofRef, 300) : rec.proofRef;
      const wantsPublic = b.isPublic === undefined ? rec.isPublic : b.isPublic === true;
      // Publication guard: proof + document number + granted permission are all mandatory.
      if (wantsPublic && (!proofRef || !rec.documentNumber || permission !== "granted"))
        return fail("publish_blocked", 422);
      await db
        .update(qualityRecords)
        .set({ logoPermission: permission, proofRef, isPublic: permission === "granted" && proofRef ? wantsPublic : false })
        .where(eq(qualityRecords.id, id));
      return ok();
    }
    case "quality_delete": {
      if (!Number.isInteger(id)) return fail("bad_request");
      await db.delete(qualityRecords).where(eq(qualityRecords.id, id));
      return ok();
    }
    default:
      return fail("bad_request");
  }
}
