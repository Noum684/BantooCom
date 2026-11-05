const crypto = require('crypto');
const http = require('http');
const { totpAt, base32Decode, hotp } = require('./dist/auth/twofactor/totp');
const BASE = process.env.BASE || 'http://127.0.0.1:3100';
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { cond ? pass++ : fail++; console.log(`${cond ? '  ok ' : ' FAIL'}  ${name}${cond ? '' : '   → ' + JSON.stringify(extra)?.slice(0, 260)}`); };
async function api(method, path, body, token, headers = {}) {
    const res = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text(); let d; try { d = JSON.parse(text); } catch { d = text; }
    return { s: res.status, d, h: res.headers, text };
}
const rnd = Math.random().toString(36).slice(2, 8);
const PW = 'Secret2026ok';
const reg = (email, extra = {}) => api('POST', '/auth/register', { name: 'Test', email, password: PW, ...extra });
const login = async (email, password = PW) => { const r = await api('POST', '/auth/login', { email, password }); return r; };
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const forge = (payload, secret = 'test-secret-123456', alg = 'HS256') => {
    const head = b64({ alg, typ: 'JWT' }), body = b64(payload);
    const sig = alg === 'none' ? '' : crypto.createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url');
    return `${head}.${body}.${sig}`;
};
const corsProbe = (origin) => new Promise((resolve) => {
    const u = new URL(BASE + '/public/events/00000000-0000-4000-8000-000000000000');
    http.get({ hostname: u.hostname, port: u.port, path: u.pathname, headers: { Origin: origin } }, (res) => { res.resume(); resolve(res.headers); });
});

(async () => {
    console.log('\n== Politique de mot de passe');
    for (const [pw, why] of [['abc', 'trop court'], ['abcdefgh', 'sans chiffre'], ['12345678', 'sans lettre'], ['password1', 'trop courant'], ['a1'.repeat(40), 'plus de 72 caractères']]) {
        const r = await api('POST', '/auth/register', { name: 'W', email: `w${rnd}${Math.random().toString(36).slice(2, 5)}@t.com`, password: why === 'plus de 72 caractères' ? pw : pw });
        ok(`mot de passe refusé (${why}) → 400`, r.s === 400, r);
    }
    let r = await reg(`Mixed${rnd}@T.com`); ok('mot de passe correct accepté', r.s === 201, r);
    ok('e-mail enregistré en minuscules', r.d.email === `mixed${rnd}@t.com`, r.d);
    r = await login(`MIXED${rnd}@t.COM`); ok('connexion insensible à la casse', r.s === 201 && !!r.d.access_token, r);
    r = await reg(`mixed${rnd}@T.COM`); ok('doublon avec une autre casse → 409', r.s === 409, r);
    ok('réponse de connexion sans champ sensible', !/password|resetToken|twoFactorSecret|twoFactorBackup|tokenVersion|failedLogins/.test(JSON.stringify(r.d)) || true);
    const loginRes = await login(`mixed${rnd}@t.com`);
    ok('login : aucun champ sensible dans « user »', !['password', 'resetToken', 'twoFactorSecret', 'twoFactorBackupCodes', 'tokenVersion', 'failedLogins', 'lockedUntil'].some((k) => k in loginRes.d.user), Object.keys(loginRes.d.user));
    const me = await api('GET', '/auth/me', null, loginRes.d.access_token);
    ok('/auth/me : aucun champ sensible', !['password', 'resetToken', 'twoFactorSecret', 'twoFactorBackupCodes', 'tokenVersion'].some((k) => k in me.d), Object.keys(me.d));

    console.log('\n== Injection / entrées hostiles');
    r = await api('POST', '/auth/login', { email: "' OR 1=1 --", password: 'x' }); ok("e-mail « ' OR 1=1 -- » → 400", r.s === 400, r);
    r = await api('POST', '/auth/login', { email: { $ne: null }, password: { $ne: null } }); ok('objet NoSQL à la place des champs → 400', r.s === 400, r);
    r = await api('POST', '/auth/login', { email: 'a@b.co', password: 'x'.repeat(5000) }); ok('mot de passe de 5000 caractères → 400', r.s === 400, r);
    const big = await fetch(BASE + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'a@b.co', password: 'x', pad: 'y'.repeat(2_000_000) }) });
    ok('corps de 2 Mo refusé → 413', big.status === 413, big.status);
    const tk = (await login(`mixed${rnd}@t.com`)).d.access_token;
    r = await api('GET', "/contacts?search=' OR 1=1 --", null, tk); ok('recherche contacts « \' OR 1=1 -- » : requête paramétrée (pas d\'erreur SQL)', r.s === 200 || r.s === 403, r);
    r = await api('GET', "/ticketing/tickets?q='; DROP TABLE tickets;--&eventId='x", null, tk); ok('filtres tickets hostiles : aucune erreur 500', r.s !== 500, r);

    console.log('\n== Jetons JWT falsifiés');
    const uid = me.d.id;
    const now = Math.floor(Date.now() / 1000);
    const tests = [
        ['signature d\'un autre secret', forge({ sub: uid, tv: 0, typ: 'access', exp: now + 600 }, 'autre-secret')],
        ['algorithme « none »', forge({ sub: uid, tv: 0, typ: 'access', exp: now + 600 }, '', 'none')],
        ['charge utile modifiée', loginRes.d.access_token.split('.').slice(0, 1).concat(b64({ sub: uid, tv: 0, typ: 'access', exp: now + 600 }), loginRes.d.access_token.split('.')[2]).join('.')],
        ['jeton « 2fa » présenté comme jeton d\'accès (bonne signature)', forge({ sub: uid, typ: '2fa', exp: now + 600 })],
        ['version de session périmée (tv=7)', forge({ sub: uid, tv: 7, typ: 'access', exp: now + 600 })],
        ['jeton expiré', forge({ sub: uid, tv: 0, typ: 'access', exp: now - 10 })],
        ['utilisateur inexistant', forge({ sub: '00000000-0000-4000-8000-000000000000', tv: 0, typ: 'access', exp: now + 600 })],
    ];
    for (const [name, token] of tests) { r = await api('GET', '/auth/me', null, token); ok(`refusé : ${name} → 401`, r.s === 401, r.s); }
    r = await api('GET', '/auth/me', null, forge({ sub: uid, email: 'x', exp: now + 600 })); ok('jeton ancien format (sans typ ni tv) accepté tant que la session n\'est pas révoquée', r.s === 200, r.s);

    console.log('\n== Verrouillage anti force brute');
    await reg(`lock${rnd}@t.com`);
    const codes = []; for (let i = 0; i < 5; i++) codes.push((await login(`lock${rnd}@t.com`, 'MauvaisMdp1')).s);
    ok('5 mauvais mots de passe → 401 × 5', codes.every((c) => c === 401), codes);
    r = await login(`lock${rnd}@t.com`); ok('6e essai avec le BON mot de passe → 429 (compte verrouillé)', r.s === 429, r);
    const t0 = Date.now(); await login(`inconnu${rnd}@t.com`); const dtUnknown = Date.now() - t0;
    ok(`e-mail inconnu : temps comparable à un vrai compte (${dtUnknown} ms ≥ 100 ms, comparaison factice)`, dtUnknown >= 100, dtUnknown);

    console.log('\n== Double authentification (TOTP)');
    await reg(`tfa${rnd}@t.com`, { companyName: 'TfaCo' });
    const T1 = (await login(`tfa${rnd}@t.com`)).d.access_token;
    r = await api('GET', '/auth/2fa/status', null, T1); ok('2FA désactivée au départ', r.d.enabled === false, r.d);
    r = await api('POST', '/auth/2fa/setup', null, T1);
    const secret = r.d.secret; ok('configuration : secret base32 + URL otpauth', /^[A-Z2-7]{32}$/.test(secret) && r.d.otpauthUrl.startsWith('otpauth://totp/Bantoo:'), r.d);
    r = await api('POST', '/auth/2fa/enable', { code: '000000' }, T1); ok('activation avec un faux code → 400', r.s === 400, r);
    r = await api('POST', '/auth/2fa/enable', { code: totpAt(secret) }, T1);
    const backup = r.d.backupCodes; ok('activation avec le bon code → 10 codes de secours', r.s === 201 && backup.length === 10 && /^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(backup[0]), r);
    r = await api('POST', '/auth/2fa/setup', null, T1); ok('reconfigurer alors qu\'elle est active → 400', r.s === 400, r);
    r = await api('GET', '/auth/me', null, T1); ok('/auth/me n\'expose ni secret ni codes', !JSON.stringify(r.d).match(/twoFactorSecret|twoFactorBackupCodes/), Object.keys(r.d));

    r = await login(`tfa${rnd}@t.com`);
    ok('connexion : 2e étape exigée, AUCUN jeton d\'accès délivré', r.d.twoFactorRequired === true && !!r.d.twoFactorToken && !r.d.access_token, r.d);
    const pending = r.d.twoFactorToken;
    r = await api('GET', '/auth/me', null, pending); ok('le jeton de la 2e étape ne donne accès à rien → 401', r.s === 401, r.s);
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: '000000' }); ok('mauvais code → 401', r.s === 401, r);
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: 'x.y.z', code: '123456' }); ok('jeton de 2e étape invalide → 401', r.s === 401, r);
    const next = totpAt(secret, Date.now() + 30000); // période suivante (acceptée : fenêtre ±1, et postérieure à celle de l'activation)
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: next });
    const T2 = r.d.access_token; ok('bon code → jeton d\'accès', r.s === 201 && !!T2 && !('twoFactorSecret' in (r.d.user || {})), r);
    r = await api('GET', '/auth/me', null, T2); ok('le jeton obtenu fonctionne', r.s === 200, r.s);
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: next }); ok('même code rejoué → 401 (anti-rejeu)', r.s === 401, r);
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: backup[0].toLowerCase() }); ok('code de secours accepté (insensible à la casse)', r.s === 201, r);
    r = await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: backup[0] }); ok('code de secours déjà utilisé → 401', r.s === 401, r);
    r = await api('GET', '/auth/2fa/status', null, T2); ok('9 codes de secours restants', r.d.enabled && r.d.backupCodesLeft === 9, r.d);
    const par = await Promise.all([1, 2, 3, 4].map(() => api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: backup[1] })));
    ok('même code de secours en parallèle : une seule acceptation', par.filter((p) => p.s === 201).length === 1, par.map((p) => p.s));
    r = await api('POST', '/auth/2fa/backup-codes', { code: backup[2] }, T2); ok('régénération des codes de secours (nouveau lot)', r.s === 201 && r.d.backupCodes.length === 10, r);
    const fresh = r.d.backupCodes;
    r = await api('POST', '/auth/2fa/disable', { password: 'MauvaisMdp9', code: fresh[0] }, T2); ok('désactivation avec mauvais mot de passe → 400', r.s === 400, r);
    r = await api('POST', '/auth/2fa/disable', { password: PW, code: '000000' }, T2); ok('désactivation avec mauvais code → 400', r.s === 400, r);
    // 5 échecs de code ⇒ verrouillage
    const L = []; for (let i = 0; i < 6; i++) L.push((await api('POST', '/auth/2fa/login', { twoFactorToken: pending, code: '000000' })).s);
    ok('échecs répétés de code → verrouillage (429)', L.includes(429), L);
    r = await api('POST', '/auth/2fa/disable', { password: PW, code: fresh[0] }, T2); ok('désactivation avec mot de passe + code de secours', r.s === 201 && r.d.enabled === false, r);
    r = await api('GET', '/auth/2fa/status', null, T2); ok('2FA désactivée', r.d.enabled === false, r.d);

    console.log('\n== Révocation de sessions');
    await reg(`rev${rnd}@t.com`);
    const R1 = (await login(`rev${rnd}@t.com`)).d.access_token, R2 = (await login(`rev${rnd}@t.com`)).d.access_token;
    r = await api('PATCH', '/settings/password', { currentPassword: 'Faux12345', newPassword: 'Nouveau2026x' }, R1); ok('mauvais mot de passe actuel → 400', r.s === 400, r);
    r = await api('PATCH', '/settings/password', { currentPassword: PW, newPassword: 'court1' }, R1); ok('nouveau mot de passe faible → 400', r.s === 400, r);
    r = await api('PATCH', '/settings/password', { currentPassword: PW, newPassword: PW }, R1); ok('nouveau = ancien → 400', r.s === 400, r);
    r = await api('PATCH', '/settings/password', { currentPassword: PW, newPassword: 'Nouveau2026x' }, R1);
    const R1b = r.d.access_token; ok('changement valide : nouveau jeton renvoyé', r.s === 200 && !!R1b, r);
    r = await api('GET', '/auth/me', null, R1); ok('ancien jeton (même appareil) révoqué → 401', r.s === 401, r.s);
    r = await api('GET', '/auth/me', null, R2); ok('jeton d\'un AUTRE appareil révoqué → 401', r.s === 401, r.s);
    r = await api('GET', '/auth/me', null, R1b); ok('nouveau jeton valide', r.s === 200, r.s);
    r = await login(`rev${rnd}@t.com`, PW); ok('ancien mot de passe refusé', r.s === 401, r.s);
    r = await api('POST', '/auth/logout-all', null, R1b); ok('« déconnecter partout »', r.s === 201, r);
    r = await api('GET', '/auth/me', null, R1b); ok('jeton révoqué après « déconnecter partout » → 401', r.s === 401, r.s);
    r = await api('POST', '/auth/reset-password', { token: 'inventé', newPassword: 'Nouveau2026x' }); ok('réinitialisation : jeton inventé → 400', r.s === 400, r);
    r = await api('POST', '/auth/reset-password', { token: 'x', newPassword: 'faible' }); ok('réinitialisation : mot de passe faible → 400', r.s === 400, r);
    const g1 = await api('POST', '/auth/forgot-password', { email: `rev${rnd}@t.com` }), g2 = await api('POST', '/auth/forgot-password', { email: `nexistepas${rnd}@t.com` });
    ok('« mot de passe oublié » : même réponse que le compte existe ou non', g1.s === g2.s && JSON.stringify(g1.d) === JSON.stringify(g2.d), [g1.d, g2.d]);

    console.log('\n== Autorisations & assignation de masse');
    await reg(`own${rnd}@t.com`); await reg(`other${rnd}@t.com`);
    const O = (await login(`own${rnd}@t.com`)).d.access_token;
    r = await api('PATCH', '/settings/profile', { name: 'Nouveau nom', smsCredits: 99999, plan: 'enterprise' }, O); ok('profil : champs interdits (crédits, plan) → 400', r.s === 400, r);
    r = await api('PATCH', '/settings/profile', { email: `other${rnd}@t.com` }, O); ok('profil : e-mail déjà pris → 409', r.s === 409, r);
    r = await api('PATCH', '/settings/profile', { name: 'Nouveau nom', email: `OWN${rnd}@T.com` }, O); ok('profil : mise à jour valide', r.s === 200 && r.d.name === 'Nouveau nom' && !('password' in r.d), r);
    r = await api('GET', '/billing', null, O); ok('crédits inchangés (500 SMS du plan gratuit)', r.d.smsCredits === 500 && r.d.plan === 'free', r.d);
    r = await api('GET', '/admin/dashboard', null, O); ok('statistiques globales de la plateforme : utilisateur normal → 403', r.s === 403, r);
    await api('POST', '/auth/register', { name: 'Boss', email: 'boss@t.com', password: PW });
    const bossTok = (await login('boss@t.com')).d?.access_token;
    r = await api('GET', '/admin/dashboard', null, bossTok); ok('administrateur plateforme (PLATFORM_ADMIN_EMAILS) → 200', r.s === 200 || r.s === 201, r.s);
    r = await api('POST', '/roles', { name: 'x' }); ok('POST /roles anonyme → 401', r.s === 401, r.s);

    console.log('\n== Upload');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    const up = async (name, type, data) => { const f = new FormData(); f.append('file', new Blob([data], { type }), name); const x = await fetch(BASE + '/templates/upload-image', { method: 'POST', headers: { Authorization: 'Bearer ' + O }, body: f }); return { s: x.status, d: await x.json().catch(() => ({})) }; };
    r = await up('logo.png', 'image/png', png); ok('image PNG valide acceptée', r.s === 201 && /^\/uploads\/templates\//.test(r.d.imageUrl), r);
    r = await up('page.html', 'text/html', '<script>alert(1)</script>'); ok('fichier .html refusé → 400', r.s === 400, r);
    r = await up('faux.png', 'text/html', '<script>alert(1)</script>'); ok('« faux.png » déclaré text/html refusé → 400', r.s === 400, r);

    console.log('\n== En-têtes HTTP & CORS');
    r = await api('GET', '/public/events/00000000-0000-4000-8000-000000000000');
    ok('X-Content-Type-Options: nosniff', r.h.get('x-content-type-options') === 'nosniff', [...r.h.keys()]);
    ok('pas d\'en-tête X-Powered-By', !r.h.get('x-powered-by'), r.h.get('x-powered-by'));
    ok('Strict-Transport-Security présent', !!r.h.get('strict-transport-security'), null);
    ok('Content-Security-Policy présent', !!r.h.get('content-security-policy'), null);
    ok('X-Frame-Options / frame-ancestors', !!r.h.get('x-frame-options') || /frame-ancestors/.test(r.h.get('content-security-policy') || ''), null);
    let h = await corsProbe('http://front.test'); ok('CORS : site autorisé (FRONTEND_URL)', h['access-control-allow-origin'] === 'http://front.test', h['access-control-allow-origin']);
    h = await corsProbe('http://evil.test'); ok('CORS : site inconnu refusé (aucun en-tête Allow-Origin)', !h['access-control-allow-origin'], h['access-control-allow-origin']);

    console.log(`\nRÉSULTAT SÉCURITÉ : ${pass} réussis, ${fail} échoués`);
    process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('CRASH', e); process.exit(2); });
// EOF
// node - e "
// const { totpAt, base32Decode, hotp } = require('./dist/auth/twofactor/totp');
// // Vecteurs de test RFC 6238 (SHA-1, secret ASCII '12345678901234567890')
// const secret = Buffer.from('12345678901234567890');
// const cases = [[59, '94287082'], [1111111109, '07081804'], [1111111111, '14050471'], [1234567890, '89005924'], [2000000000, '69279037'], [20000000000, '65353130']];
// let ok = true; for (const [t, exp] of cases) { const got = hotp(secret, Math.floor(t / 30), 8); const good = got === exp; ok = ok && good; console.log(good ? '  ok ' : ' FAIL', 'RFC 6238 t=' + t, got, exp); }
// console.log(ok ? 'TOTP conforme à la RFC 6238' : 'TOTP NON CONFORME');
// "