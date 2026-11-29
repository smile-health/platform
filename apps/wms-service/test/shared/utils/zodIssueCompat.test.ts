import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { toValidationIssues, zod3TypeName } from '../../../src/shared/utils/zodIssueCompat';

const schema = z.object({
    body: z.object({
        sender: z.object({ name: z.string() }),
        weight: z.number(),
    }),
});

test('issue 422 tidak memantulkan input body ke klien', () => {
    const secret = 'isi-rahasia-dari-klien';
    const r = schema.safeParse({ body: { sender: secret, weight: 1 } }, { reportInput: true });
    assert.equal(r.success, false);
    const issues = toValidationIssues(r.error!.issues);
    assert.ok(issues.length > 0);
    // tanpa mapper, zod 4 memang memantulkan input saat reportInput aktif
    assert.equal(JSON.stringify(r.error!.issues).includes(secret), true);
    for (const issue of issues) {
        assert.equal('input' in issue, false);
        assert.equal(JSON.stringify(issue).includes(secret), false);
    }
});

test('issue invalid_type membawa received ala zod 3', () => {
    const r = schema.safeParse({ body: { sender: { name: 'a' }, weight: 'berat' } }, { reportInput: true });
    assert.equal(r.success, false);
    const [issue] = toValidationIssues(r.error!.issues);
    assert.equal(issue.code, 'invalid_type');
    assert.equal(issue.received, 'string');
    assert.deepEqual(issue.path, ['body', 'weight']);
});

test('nama tipe mengikuti zod 3', () => {
    assert.equal(zod3TypeName(undefined), 'undefined');
    assert.equal(zod3TypeName(null), 'null');
    assert.equal(zod3TypeName([]), 'array');
    assert.equal(zod3TypeName(Number.NaN), 'nan');
    assert.equal(zod3TypeName(new Date()), 'date');
    assert.equal(zod3TypeName({}), 'object');
});
