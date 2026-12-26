import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'couple-cooking-test-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
delete process.env.WX_APPID;
delete process.env.WX_SECRET;

interface ApiResult {
  status: number;
  success: boolean;
  message?: string;
  // 测试里直接按响应结构断言，不重复声明每个接口的类型
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

let server: Server;
let baseUrl = '';
let userSeq = 0;

async function call(token: string, method: string, url: string, body?: unknown): Promise<ApiResult> {
  const res = await fetch(`${baseUrl}${url}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, ...(await res.json() as Omit<ApiResult, 'status'>) };
}

async function login(): Promise<{ token: string; userId: number }> {
  const res = await call('', 'POST', '/auth/wechat-login', { code: `user-${++userSeq}` });
  assert.equal(res.status, 200);
  return { token: res.data.token, userId: res.data.user.userId };
}

/** 两个已绑定的用户和他们空间里的菜品 ID */
async function createCouple() {
  const a = await login();
  const b = await login();
  const { data } = await call(a.token, 'POST', '/couple/create');
  assert.equal((await call(b.token, 'POST', '/couple/bind', { inviteCode: data.inviteCode })).status, 200);
  const dishes = await call(a.token, 'GET', '/dishes');
  return { a, b, dishIds: dishes.data.map((d: { dishId: number }) => d.dishId) as number[] };
}

async function createOrder(token: string, roleMode: string, dishIds: number[]): Promise<number> {
  const res = await call(token, 'POST', '/orders', {
    role_mode: roleMode,
    items: dishIds.map((id) => ({ dish_id: id, quantity: 1 })),
  });
  assert.equal(res.status, 201, res.message);
  return res.data.orderId;
}

before(async () => {
  const { runMigrations } = await import('../migrations/migrate');
  const { default: app } = await import('../app');
  runMigrations();
  runMigrations(); // 重复执行不应报错
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  const { closeDb } = await import('../db');
  closeDb();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('每个新建的情侣空间都有带步骤的默认菜品', async () => {
  for (let i = 0; i < 2; i++) {
    const { a, dishIds } = await createCouple();
    assert.equal(dishIds.length, 8);
    for (const id of dishIds) {
      const detail = await call(a.token, 'GET', `/dishes/${id}`);
      assert.ok(detail.data.steps.length > 0, `${detail.data.name} 没有步骤`);
    }
  }
});

test('完整流程：下单 → 提交 → 确认 → 买菜 → 做饭 → 完成 → 历史', async () => {
  const { a, b, dishIds } = await createCouple();
  const orderId = await createOrder(a.token, 'self_order_partner_cook', dishIds.slice(0, 1));

  // 小程序只能发 PUT，PATCH 保留兼容
  for (const method of ['PUT', 'PATCH']) {
    const updated = await call(a.token, method, `/orders/${orderId}/items`, {
      items: [{ dish_id: dishIds[0], quantity: 2 }, { dish_id: dishIds[1], quantity: 1 }],
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.items.length, 2);
    assert.equal(updated.data.shoppingItems.length, 2);
  }

  assert.equal((await call(a.token, 'POST', `/orders/${orderId}/submit`)).data.status, 'pending_confirm');
  assert.equal((await call(b.token, 'GET', '/orders/current')).data.orderId, orderId);
  assert.equal((await call(b.token, 'POST', `/orders/${orderId}/confirm`)).data.status, 'waiting_shopping');

  const added = await call(b.token, 'POST', `/orders/${orderId}/shopping-items`, { name: ' 酱油 ' });
  assert.equal(added.data.name, '酱油');
  assert.ok(added.data.createdAt);
  const itemUrl = `/shopping-items/${added.data.itemId}`;
  assert.equal((await call(b.token, 'PUT', `${itemUrl}/check`, { checked: true })).data.checked, true);
  assert.equal((await call(b.token, 'PUT', itemUrl, { name: '生抽' })).data.name, '生抽');
  const list = await call(a.token, 'GET', `/orders/${orderId}/shopping-list`);
  assert.deepEqual(
    list.data.map((i: { name: string; checked: boolean }) => [i.name, i.checked]).at(-1),
    ['生抽', true],
  );
  assert.equal((await call(b.token, 'DELETE', itemUrl)).status, 200);

  assert.equal((await call(b.token, 'POST', `/orders/${orderId}/start-cooking`)).data.status, 'cooking');
  const cooking = await call(b.token, 'GET', `/orders/${orderId}/cooking-steps`);
  const steps = cooking.data.dishes.flatMap((d: { steps: { stepId: number }[] }) => d.steps);
  assert.equal(steps.length, cooking.data.progress.total);
  let last: ApiResult | undefined;
  for (const step of steps) {
    assert.ok(!last?.data.allStepsDone);
    last = await call(b.token, 'PUT', `/cooking-steps/${step.stepId}/check`, { checked: true });
    assert.ok(last.data.checkedAt);
  }
  assert.equal(last?.data.allStepsDone, true);

  const done = await call(a.token, 'POST', `/orders/${orderId}/complete`);
  assert.equal(done.data.status, 'completed');
  assert.ok(done.data.completedAt);
  assert.equal((await call(a.token, 'GET', '/orders/current')).data, null);

  const second = await createOrder(b.token, 'together', [dishIds[2]]);
  for (const action of ['submit', 'confirm', 'start-cooking', 'complete']) {
    assert.equal((await call(b.token, 'POST', `/orders/${second}/${action}`)).status, 200);
  }
  const history = await call(b.token, 'GET', '/orders/history');
  assert.deepEqual(
    history.data.map((o: { orderId: number; items: unknown[] }) => [o.orderId, o.items.length]),
    [[second, 1], [orderId, 2]],
  );
  assert.equal(history.data[1].items[0].quantity, 2);
});

test('只有做饭的人能确认接单和开始做饭', async () => {
  const { a, b, dishIds } = await createCouple();
  const orderId = await createOrder(a.token, 'self_order_partner_cook', dishIds.slice(0, 1));
  await call(a.token, 'POST', `/orders/${orderId}/submit`);

  assert.equal((await call(a.token, 'POST', `/orders/${orderId}/confirm`)).status, 403);
  assert.equal((await call(b.token, 'POST', `/orders/${orderId}/confirm`)).status, 200);
  assert.equal((await call(a.token, 'POST', `/orders/${orderId}/start-cooking`)).status, 403);
  assert.equal((await call(b.token, 'POST', `/orders/${orderId}/start-cooking`)).status, 200);
});

test('点餐者和做饭者由服务端推导，忽略客户端传入的用户 ID', async () => {
  const { a, b } = await createCouple();
  const res = await call(a.token, 'POST', '/orders', {
    role_mode: 'partner_order_self_cook', diner_user_id: 9999, cook_user_id: 9999,
  });
  assert.equal(res.data.dinerUserId, b.userId);
  assert.equal(res.data.cookUserId, a.userId);
});

test('空订单不能提交，取消后可以重新下单', async () => {
  const { a, b } = await createCouple();
  const orderId = await createOrder(a.token, 'together', []).catch(() => 0);
  assert.equal(orderId, 0, 'items 为空数组应被拒绝');

  const draft = await call(a.token, 'POST', '/orders', { role_mode: 'together' });
  assert.equal((await call(a.token, 'POST', `/orders/${draft.data.orderId}/submit`)).status, 400);

  const conflict = await call(b.token, 'POST', '/orders', { role_mode: 'together' });
  assert.equal(conflict.status, 400);
  assert.equal(conflict.data.orderId, draft.data.orderId);

  assert.equal((await call(b.token, 'POST', `/orders/${draft.data.orderId}/cancel`)).data.status, 'cancelled');
  assert.equal((await call(b.token, 'POST', `/orders/${draft.data.orderId}/cancel`)).status, 400);
  assert.equal((await call(b.token, 'POST', '/orders', { role_mode: 'together' })).status, 201);
});

test('菜品无效时下单整体回滚，重复菜品合并数量', async () => {
  const { a, dishIds } = await createCouple();
  const other = await createCouple();

  const bad = await call(a.token, 'POST', '/orders', {
    role_mode: 'together',
    items: [{ dish_id: dishIds[0], quantity: 1 }, { dish_id: other.dishIds[0], quantity: 1 }],
  });
  assert.equal(bad.status, 400);
  assert.equal((await call(a.token, 'GET', '/orders/current')).data, null);

  const merged = await call(a.token, 'POST', '/orders', {
    role_mode: 'together',
    items: [{ dish_id: dishIds[0], quantity: 1 }, { dish_id: dishIds[0], quantity: 2 }],
  });
  assert.equal(merged.data.items.length, 1);
  assert.equal(merged.data.items[0].quantity, 3);
});

test('角色切换：只能由另一半批准，且按发起人视角更新', async () => {
  const { a, b, dishIds } = await createCouple();
  const orderId = await createOrder(a.token, 'self_order_partner_cook', dishIds.slice(0, 1));
  const url = `/orders/${orderId}/role-switch`;

  // b 说「TA点我做」就是当前分工，不算切换
  const same = await call(b.token, 'POST', `${url}/request`, { requested_role_mode: 'partner_order_self_cook' });
  assert.equal(same.status, 400);

  // b 说「我点TA做」是真正的对调；指定自己为确认人无效
  const request = await call(b.token, 'POST', `${url}/request`, {
    requested_role_mode: 'self_order_partner_cook', to_user_id: b.userId,
  });
  assert.equal(request.status, 201);
  assert.equal(request.data.toUserId, a.userId);
  assert.equal((await call(b.token, 'POST', `${url}/confirm`)).status, 403);

  const approved = await call(a.token, 'POST', `${url}/confirm`);
  assert.equal(approved.data.order.dinerUserId, b.userId);
  assert.equal(approved.data.order.cookUserId, a.userId);
  assert.equal(approved.data.order.roleMode, 'partner_order_self_cook', '以创建者 a 的视角存储');
});

test('开始做饭后不能切换角色，未处理的请求自动失效', async () => {
  const { a, dishIds } = await createCouple();
  const orderId = await createOrder(a.token, 'self_order_self_cook', dishIds.slice(0, 1));
  await call(a.token, 'POST', `/orders/${orderId}/role-switch/request`, { requested_role_mode: 'together' });
  await call(a.token, 'POST', `/orders/${orderId}/submit`);
  await call(a.token, 'POST', `/orders/${orderId}/confirm`);
  const cooking = await call(a.token, 'POST', `/orders/${orderId}/start-cooking`);
  assert.equal(cooking.data.pendingRoleSwitchRequest, null);

  const late = await call(a.token, 'POST', `/orders/${orderId}/role-switch/request`, { requested_role_mode: 'together' });
  assert.equal(late.status, 400);
});

test('双方都创建了空间时仍能互相绑定；邀请码不区分大小写', async () => {
  const a = await login();
  const b = await login();
  const c = await login();
  const spaceA = await call(a.token, 'POST', '/couple/create');
  const spaceB = await call(b.token, 'POST', '/couple/create');

  assert.equal((await call(a.token, 'POST', '/couple/bind', { inviteCode: spaceA.data.inviteCode })).status, 400);
  const bound = await call(b.token, 'POST', '/couple/bind', { inviteCode: ` ${spaceA.data.inviteCode.toLowerCase()}` });
  assert.equal(bound.data.coupleSpaceId, spaceA.data.coupleSpaceId);
  assert.equal((await call(a.token, 'GET', '/couple/current')).data.partner.userId, b.userId);
  assert.equal((await call(b.token, 'GET', '/couple/current')).data.partner.userId, a.userId);

  // 已停用的空间和已满的空间都不能再加入
  assert.equal((await call(c.token, 'POST', '/couple/bind', { inviteCode: spaceB.data.inviteCode })).status, 404);
  assert.equal((await call(c.token, 'POST', '/couple/bind', { inviteCode: spaceA.data.inviteCode })).status, 400);
  assert.equal((await call(a.token, 'POST', '/couple/bind', { inviteCode: spaceB.data.inviteCode })).status, 400);
});

test('另一半未加入时不能选择需要对方的模式', async () => {
  const { token } = await login();
  await call(token, 'POST', '/couple/create');
  assert.equal((await call(token, 'POST', '/orders', { role_mode: 'self_order_partner_cook' })).status, 400);
  assert.equal((await call(token, 'POST', '/orders', { role_mode: 'self_order_self_cook' })).status, 201);
});

test('不能访问其他情侣空间的数据', async () => {
  const { a, dishIds } = await createCouple();
  const outsider = await createCouple();
  const orderId = await createOrder(a.token, 'together', dishIds.slice(0, 1));
  const { data: order } = await call(a.token, 'GET', `/orders/${orderId}`);

  const token = outsider.a.token;
  assert.equal((await call(token, 'GET', `/orders/${orderId}`)).status, 404);
  assert.equal((await call(token, 'POST', `/orders/${orderId}/cancel`)).status, 404);
  assert.equal((await call(token, 'GET', `/dishes/${dishIds[0]}`)).status, 404);
  assert.equal((await call(token, 'DELETE', `/shopping-items/${order.shoppingItems[0].itemId}`)).status, 404);
  assert.equal(
    (await call(token, 'PUT', `/cooking-steps/${order.cookingSteps[0].stepId}/check`, { checked: true })).status,
    404,
  );
});

test('无请求体、未知路由、未认证都返回 JSON 错误而不是 500', async () => {
  const { token } = await login();
  assert.equal((await call(token, 'POST', '/couple/bind')).status, 400);
  assert.equal((await call('', 'POST', '/auth/wechat-login')).status, 400);
  assert.equal((await call(token, 'GET', '/nope')).success, false);
  assert.equal((await call('bad-token', 'GET', '/user/profile')).status, 401);
});

test('配置微信凭证后用 code 换取真实 openid', async (t) => {
  const { config } = await import('../config');
  config.wxAppId = 'app';
  config.wxSecret = 'secret';
  t.after(() => {
    config.wxAppId = '';
    config.wxSecret = '';
  });

  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, 'fetch', (async (input, init) => {
    const url = new URL(String(input));
    if (url.hostname !== 'api.weixin.qq.com') return realFetch(input, init);
    return Response.json(
      url.searchParams.get('js_code') === 'expired' ? { errcode: 40029, errmsg: 'invalid code' } : { openid: 'wx-openid' },
    );
  }) as typeof fetch);

  // 每次登录的 code 都不同，但应当是同一个用户
  const first = await call('', 'POST', '/auth/wechat-login', { code: 'code-1' });
  const second = await call('', 'POST', '/auth/wechat-login', { code: 'code-2' });
  assert.equal(first.data.user.openid, 'wx-openid');
  assert.equal(first.data.user.userId, second.data.user.userId);
  assert.equal((await call('', 'POST', '/auth/wechat-login', { code: 'expired' })).status, 400);
});
