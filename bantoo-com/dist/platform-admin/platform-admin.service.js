"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformAdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../auth/user/entities/user.entity");
const audit_service_1 = require("../audit/audit.service");
const billing_service_1 = require("../billing/billing.service");
const clamp = (n, min, max, def) => {
    const v = parseInt(n, 10);
    return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
};
const csvCell = (v) => {
    let s = v === null || v === undefined ? '' : v instanceof Date ? v.toISOString() : String(v);
    if (/^[=+\-@]/.test(s))
        s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
};
let PlatformAdminService = class PlatformAdminService {
    constructor(ds, audit, billing) {
        this.ds = ds;
        this.audit = audit;
        this.billing = billing;
        this.logger = new common_1.Logger('PlatformAdmin');
        this.PURCHASES = `(
      SELECT id, "userId", CASE WHEN type='sms' THEN 'sms' ELSE 'whatsapp' END AS kind, credits, NULL::varchar AS plan, amount,
             status, NULL::varchar AS "paymentMethod", "cinetpayTransactionId", "paidAt", "createdAt" FROM credit_packs
      UNION ALL
      SELECT id, "userId", 'subscription', NULL::int, plan, amount, status, "paymentMethod", "cinetpayTransactionId", "paidAt", "createdAt" FROM subscriptions
    ) t JOIN "user" u ON u.id::text = t."userId"::text`;
    }
    async onApplicationBootstrap() {
        const emails = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
        if (!emails.length)
            return;
        try {
            const r = await this.ds.query(`UPDATE "user" SET "isPlatformAdmin" = true WHERE LOWER(email) = ANY($1) AND "isPlatformAdmin" = false`, [emails]);
            const n = Array.isArray(r) ? r[1] : 0;
            if (n)
                this.logger.log(`${n} compte(s) promu(s) administrateur(s) via ADMIN_EMAILS`);
        }
        catch (e) {
            this.logger.error(`ADMIN_EMAILS : ${e?.message}`);
        }
    }
    async overview(daysRaw) {
        const days = clamp(daysRaw, 7, 90, 30);
        const q = (sql, p = []) => this.ds.query(sql, p);
        const [[users], byPlan, [msg], byChannel, [camp], [rev], revByKind, daily, top, recent] = await Promise.all([
            q(`SELECT COUNT(*)::int total,
                COUNT(*) FILTER (WHERE status <> 'inactive')::int active,
                COUNT(*) FILTER (WHERE status = 'inactive')::int suspended,
                COUNT(*) FILTER (WHERE "createdAt" >= now() - interval '7 days')::int "new7",
                COUNT(*) FILTER (WHERE "createdAt" >= now() - interval '30 days')::int "new30",
                COUNT(*) FILTER (WHERE "lastLoginAt" >= now() - interval '30 days')::int "active30",
                COUNT(*) FILTER (WHERE "isPlatformAdmin")::int admins,
                COALESCE(SUM("smsCredits"),0)::bigint "smsBalance",
                COALESCE(SUM("whatsappCredits"),0)::bigint "waBalance"
           FROM "user"`),
            q(`SELECT plan, COUNT(*)::int count FROM "user" GROUP BY plan ORDER BY count DESC`),
            q(`SELECT COUNT(*)::int total,
                COUNT(*) FILTER (WHERE status = 'sent')::int sent,
                COUNT(*) FILTER (WHERE status = 'failed')::int failed,
                COUNT(*) FILTER (WHERE status = 'pending')::int pending
           FROM "message"`),
            q(`SELECT c.type AS channel, COUNT(*)::int total, COUNT(*) FILTER (WHERE m.status = 'sent')::int sent
           FROM "message" m JOIN "campagn" c ON c.id = m."campagnId" GROUP BY c.type`),
            q(`SELECT COUNT(*)::int total, COUNT(*) FILTER (WHERE status = 'scheduled')::int scheduled FROM "campagn"`),
            q(`SELECT COALESCE(SUM(amount),0)::bigint total,
                COALESCE(SUM(amount) FILTER (WHERE "paidAt" >= now() - interval '30 days'),0)::bigint last30,
                COUNT(*)::int orders
           FROM (SELECT amount, "paidAt" FROM credit_packs WHERE status='paid'
                 UNION ALL SELECT amount, "paidAt" FROM subscriptions WHERE status='paid') t`),
            q(`SELECT kind, COALESCE(SUM(amount),0)::bigint total, COALESCE(SUM(credits),0)::bigint credits, COUNT(*)::int orders FROM (
            SELECT CASE WHEN type='sms' THEN 'sms' ELSE 'whatsapp' END kind, amount, credits FROM credit_packs WHERE status='paid'
            UNION ALL SELECT 'subscription', amount, 0 FROM subscriptions WHERE status='paid') t GROUP BY kind`),
            q(`SELECT to_char(d, 'YYYY-MM-DD') AS day,
                (SELECT COUNT(*)::int FROM "user" u WHERE u."createdAt"::date = d) "newUsers",
                (SELECT COALESCE(SUM(amount),0)::bigint FROM (
                    SELECT amount, "paidAt" FROM credit_packs WHERE status='paid'
                    UNION ALL SELECT amount, "paidAt" FROM subscriptions WHERE status='paid') p WHERE p."paidAt"::date = d) revenue,
                (SELECT COUNT(*)::int FROM "message" m WHERE m."createdAt"::date = d AND m.status='sent') "messagesSent"
           FROM generate_series(now()::date - $1::int, now()::date, interval '1 day') d
          ORDER BY d`, [days - 1]),
            q(`SELECT u.id, u.name, u.email, COALESCE(SUM(t.amount),0)::bigint "totalSpent", COUNT(t.*)::int orders FROM "user" u
           JOIN (SELECT "userId", amount FROM credit_packs WHERE status='paid'
                 UNION ALL SELECT "userId", amount FROM subscriptions WHERE status='paid') t ON t."userId" = u.id
          GROUP BY u.id ORDER BY "totalSpent" DESC LIMIT 5`),
            this.purchasesQuery({ limit: 8, page: 1 }),
        ]);
        const n = (v) => Number(v ?? 0);
        return {
            days,
            users: { ...users, smsBalance: n(users.smsBalance), waBalance: n(users.waBalance) },
            byPlan,
            messages: msg,
            byChannel,
            campaigns: camp,
            revenue: { total: n(rev.total), last30: n(rev.last30), orders: rev.orders },
            revenueByKind: revByKind.map((r) => ({ ...r, total: n(r.total), credits: n(r.credits) })),
            daily: daily.map((d) => ({ ...d, revenue: n(d.revenue) })),
            topBuyers: top.map((t) => ({ ...t, totalSpent: n(t.totalSpent) })),
            recentPurchases: recent.items,
        };
    }
    async users(f) {
        const page = clamp(f.page, 1, 100000, 1);
        const limit = clamp(f.limit, 1, 100, 20);
        const where = ['TRUE'];
        const p = [];
        if (f.q?.trim()) {
            p.push(`%${f.q.trim().toLowerCase().replace(/[%_]/g, '')}%`);
            where.push(`(LOWER(u.name) LIKE $${p.length} OR LOWER(u.email) LIKE $${p.length})`);
        }
        if (f.status === 'active')
            where.push(`u.status <> 'inactive'`);
        if (f.status === 'inactive')
            where.push(`u.status = 'inactive'`);
        if (f.plan && f.plan in billing_service_1.PLANS) {
            p.push(f.plan);
            where.push(`u.plan = $${p.length}`);
        }
        const order = { spent: '"totalSpent" DESC', recent: 'u."createdAt" DESC', login: 'u."lastLoginAt" DESC NULLS LAST', messages: '"messagesCount" DESC' }[f.sort ?? ''] ?? 'u."createdAt" DESC';
        const [{ n }] = await this.ds.query(`SELECT COUNT(*)::int n FROM "user" u WHERE ${where.join(' AND ')}`, p);
        const rows = await this.ds.query(`SELECT u.id, u.name, u.email, u.status, u.plan, u."smsCredits", u."whatsappCredits", u."planExpiresAt",
              u."createdAt", u."lastLoginAt", u."isPlatformAdmin", u."twoFactorEnabled",
              (SELECT c.name FROM company_members cm JOIN companies c ON c.id = cm."companyId" WHERE cm."userId" = u.id LIMIT 1) AS "companyName",
              (SELECT COUNT(*)::int FROM "campagn" WHERE "userId" = u.id) AS "campaignsCount",
              (SELECT COUNT(*)::int FROM "message" m JOIN "campagn" c ON c.id = m."campagnId" WHERE c."userId" = u.id) AS "messagesCount",
              (SELECT COALESCE(SUM(a),0)::bigint FROM (SELECT amount a FROM credit_packs WHERE "userId" = u.id AND status='paid'
                      UNION ALL SELECT amount FROM subscriptions WHERE "userId" = u.id AND status='paid') x) AS "totalSpent"
         FROM "user" u WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ${limit} OFFSET ${(page - 1) * limit}`, p);
        return { items: rows.map((r) => ({ ...r, totalSpent: Number(r.totalSpent) })), total: n, page, limit };
    }
    async userDetail(id) {
        const [user] = await this.ds.query(`SELECT u.id, u.name, u.email, u.status, u.plan, u."smsCredits", u."whatsappCredits", u."planExpiresAt", u."autoRenew",
              u."createdAt", u."lastLoginAt", u."isPlatformAdmin", u."twoFactorEnabled", u."googleId" IS NOT NULL AS "viaGoogle",
              co.name AS "companyName", co.phone AS "companyPhone", co.email AS "companyEmail"
         FROM "user" u
         LEFT JOIN company_members cm ON cm."userId" = u.id
         LEFT JOIN companies co ON co.id = cm."companyId"
        WHERE u.id = $1`, [id]);
        if (!user)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        const [stats, purchases, activity, campaigns] = await Promise.all([
            this.ds.query(`SELECT (SELECT COUNT(*)::int FROM "campagn" WHERE "userId" = $1) campaigns,
                (SELECT COUNT(*)::int FROM "contact" WHERE "userId" = $1) contacts,
                (SELECT COUNT(*)::int FROM "message" m JOIN "campagn" c ON c.id = m."campagnId" WHERE c."userId" = $1) messages,
                (SELECT COUNT(*)::int FROM "message" m JOIN "campagn" c ON c.id = m."campagnId" WHERE c."userId" = $1 AND m.status='sent') sent,
                (SELECT COUNT(*)::int FROM "message" m JOIN "campagn" c ON c.id = m."campagnId" WHERE c."userId" = $1 AND m.status='failed') failed`, [id]).then((r) => r[0]),
            this.purchasesQuery({ userId: id, limit: 50, page: 1 }),
            this.ds.query(`SELECT id, action, meta, ip, created FROM audit_logs WHERE "userId" = $1 ORDER BY created DESC LIMIT 50`, [id]),
            this.ds.query(`SELECT id, name, type, status, "createdAt", (SELECT COUNT(*)::int FROM "message" WHERE "campagnId" = c.id) AS messages
                       FROM "campagn" c WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 10`, [id]),
        ]);
        return { user, stats, purchases: purchases.items, totalSpent: purchases.summary.paidAmount, activity, campaigns };
    }
    async target(id, adminId, allowSelf = false) {
        if (!allowSelf && id === adminId)
            throw new common_1.BadRequestException('Action impossible sur votre propre compte');
        const u = await this.ds.getRepository(user_entity_1.User).findOne({ where: { id } });
        if (!u)
            throw new common_1.NotFoundException('Utilisateur introuvable');
        return u;
    }
    async setStatus(adminId, id, status, reason) {
        const u = await this.target(id, adminId);
        await this.ds.getRepository(user_entity_1.User).update(id, {
            status, ...(status === 'inactive' ? { tokenVersion: () => '"tokenVersion" + 1' } : {}),
        });
        await this.audit.log(adminId, status === 'inactive' ? 'admin.user.suspend' : 'admin.user.activate', { targetId: id, email: u.email, reason: reason ?? null });
        return { id, status };
    }
    async adjustCredits(adminId, id, channel, amount, reason) {
        const u = await this.target(id, adminId, true);
        if (amount > 0)
            await this.billing.refundCredits(id, channel, amount);
        else if (!(await this.billing.checkAndDeductCredits(id, channel, -amount))) {
            throw new common_1.BadRequestException('Retrait supérieur au solde du client');
        }
        await this.audit.log(adminId, 'admin.credits.adjust', { targetId: id, email: u.email, channel, amount, reason });
        const [row] = await this.ds.query(`SELECT "smsCredits", "whatsappCredits" FROM "user" WHERE id = $1`, [id]);
        return row;
    }
    async setPlan(adminId, id, plan, expiresAt) {
        if (!(plan in billing_service_1.PLANS))
            throw new common_1.BadRequestException('Plan invalide');
        const u = await this.target(id, adminId, true);
        const exp = expiresAt ? new Date(expiresAt) : null;
        if (exp && isNaN(exp.getTime()))
            throw new common_1.BadRequestException("Date d'expiration invalide");
        await this.ds.getRepository(user_entity_1.User).update(id, { plan: plan, planExpiresAt: exp });
        await this.audit.log(adminId, 'admin.user.plan', { targetId: id, email: u.email, from: u.plan, to: plan, expiresAt: exp });
        return { id, plan, planExpiresAt: exp };
    }
    async setAdmin(adminId, id, value) {
        const u = await this.target(id, adminId);
        await this.ds.getRepository(user_entity_1.User).update(id, { isPlatformAdmin: value });
        await this.audit.log(adminId, value ? 'admin.user.promote' : 'admin.user.demote', { targetId: id, email: u.email });
        return { id, isPlatformAdmin: value };
    }
    async recheckPurchase(adminId, id) {
        const r = await this.billing.finalizeById(id);
        await this.audit.log(adminId, 'admin.purchase.recheck', { purchaseId: id, result: r.status });
        return r;
    }
    purchasesWhere(f) {
        const where = ['TRUE'];
        const p = [];
        if (f.type && ['sms', 'whatsapp', 'subscription'].includes(f.type)) {
            p.push(f.type);
            where.push(`t.kind = $${p.length}`);
        }
        if (f.status && ['pending', 'paid', 'failed', 'cancelled'].includes(f.status)) {
            p.push(f.status);
            where.push(`t.status = $${p.length}`);
        }
        if (f.userId) {
            p.push(f.userId);
            where.push(`t."userId"::text = $${p.length}`);
        }
        if (f.q?.trim()) {
            p.push(`%${f.q.trim().toLowerCase().replace(/[%_]/g, '')}%`);
            where.push(`(LOWER(u.name) LIKE $${p.length} OR LOWER(u.email) LIKE $${p.length})`);
        }
        if (f.from && !isNaN(Date.parse(f.from))) {
            p.push(f.from);
            where.push(`t."createdAt" >= $${p.length}::timestamptz`);
        }
        if (f.to && !isNaN(Date.parse(f.to))) {
            p.push(f.to);
            where.push(`t."createdAt" < ($${p.length}::date + 1)`);
        }
        return { where: where.join(' AND '), p };
    }
    async purchasesQuery(f) {
        const page = clamp(f.page, 1, 100000, 1);
        const limit = clamp(f.limit, 1, 200, 20);
        const { where, p } = this.purchasesWhere(f);
        const [summary] = await this.ds.query(`SELECT COUNT(*)::int total,
              COALESCE(SUM(t.amount) FILTER (WHERE t.status='paid'),0)::bigint "paidAmount",
              COUNT(*) FILTER (WHERE t.status='paid')::int "paidCount",
              COUNT(*) FILTER (WHERE t.status='pending')::int "pendingCount",
              COALESCE(SUM(t.credits) FILTER (WHERE t.status='paid' AND t.kind='sms'),0)::bigint "smsCredits",
              COALESCE(SUM(t.credits) FILTER (WHERE t.status='paid' AND t.kind='whatsapp'),0)::bigint "waCredits"
         FROM ${this.PURCHASES} WHERE ${where}`, p);
        const items = await this.ds.query(`SELECT t.id, t.kind, t.credits, t.plan, t.amount::int AS amount, t.status, t."paymentMethod", t."cinetpayTransactionId",
              t."paidAt", t."createdAt", u.id AS "userId", u.name AS "userName", u.email AS "userEmail"
         FROM ${this.PURCHASES} WHERE ${where} ORDER BY t."createdAt" DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`, p);
        return {
            items, total: summary.total, page, limit,
            summary: { ...summary, paidAmount: Number(summary.paidAmount), smsCredits: Number(summary.smsCredits), waCredits: Number(summary.waCredits) },
        };
    }
    async purchasesCsv(f) {
        const all = await this.purchasesQuery({ ...f, page: 1, limit: 200 });
        const rows = [...all.items];
        for (let pg = 2; rows.length < all.total && pg <= 50; pg++)
            rows.push(...(await this.purchasesQuery({ ...f, page: pg, limit: 200 })).items);
        const head = ['Date', 'Client', 'Email', 'Type', 'Détail', 'Montant (FCFA)', 'Statut', 'Mode de paiement', 'Payé le', 'Référence'];
        const lines = rows.map((r) => [
            r.createdAt, r.userName, r.userEmail, r.kind === 'subscription' ? 'Abonnement' : r.kind === 'sms' ? 'Pack SMS' : 'Pack WhatsApp',
            r.kind === 'subscription' ? r.plan : `${r.credits} crédits`, r.amount, r.status, r.paymentMethod, r.paidAt, r.id,
        ].map(csvCell).join(','));
        return '\uFEFF' + [head.map(csvCell).join(','), ...lines].join('\r\n');
    }
    async activity(f) {
        const page = clamp(f.page, 1, 100000, 1);
        const limit = clamp(f.limit, 1, 200, 30);
        const where = ['TRUE'];
        const p = [];
        if (f.action) {
            p.push(`${f.action.replace(/[%_]/g, '')}%`);
            where.push(`a.action LIKE $${p.length}`);
        }
        if (f.userId) {
            p.push(f.userId);
            where.push(`a."userId" = $${p.length}`);
        }
        if (f.q?.trim()) {
            p.push(`%${f.q.trim().toLowerCase().replace(/[%_]/g, '')}%`);
            where.push(`(LOWER(u.name) LIKE $${p.length} OR LOWER(u.email) LIKE $${p.length} OR a.ip LIKE $${p.length})`);
        }
        if (f.from && !isNaN(Date.parse(f.from))) {
            p.push(f.from);
            where.push(`a.created >= $${p.length}::timestamptz`);
        }
        if (f.to && !isNaN(Date.parse(f.to))) {
            p.push(f.to);
            where.push(`a.created < ($${p.length}::date + 1)`);
        }
        const from = `audit_logs a LEFT JOIN "user" u ON u.id::text = a."userId"`;
        const [{ n }] = await this.ds.query(`SELECT COUNT(*)::int n FROM ${from} WHERE ${where.join(' AND ')}`, p);
        const items = await this.ds.query(`SELECT a.id, a.action, a.meta, a.ip, a."userAgent", a.created, a."userId", u.name AS "userName", u.email AS "userEmail"
         FROM ${from} WHERE ${where.join(' AND ')} ORDER BY a.created DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`, p);
        return { items, total: n, page, limit };
    }
    async activityActions() {
        const rows = await this.ds.query(`SELECT DISTINCT action FROM audit_logs ORDER BY action`);
        return rows.map((r) => r.action);
    }
};
exports.PlatformAdminService = PlatformAdminService;
exports.PlatformAdminService = PlatformAdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource,
        audit_service_1.AuditService,
        billing_service_1.BillingService])
], PlatformAdminService);
//# sourceMappingURL=platform-admin.service.js.map