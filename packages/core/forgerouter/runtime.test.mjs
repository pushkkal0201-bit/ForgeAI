/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planRoutedSession } from './runtime.mjs';

function config(sensitivity='public', locality='remote') {
  return { version:1,
    task:{id:'fix-code',kind:'coding',sensitivity,estimatedInputTokens:4000,
      estimatedOutputTokens:1000,requiredCapabilities:['code']},
    models:[{id:'real-model',provider:'configured-provider',locality,
      contextTokens:32000,capabilities:['code']}],
    policy:{allowRemoteForSensitive: sensitivity === 'public' ? false : true},
  };
}
test('preview does not start a provider process and remote requires consent', () => {
  const missing = planRoutedSession(config());
  assert.equal(missing.allowed, false);
  assert.match(missing.reason, /--allow-remote/);
  const accepted = planRoutedSession(config(), { approveRemote:true });
  assert.equal(accepted.allowed, true);
  assert.equal(accepted.decision.executed, false);
  assert.equal(accepted.launch.approvalMode, 'default');
  assert.equal(accepted.launch.args.includes('--model'), true);
  assert.equal(accepted.launch.args.includes('real-model'), true);
  assert.equal(accepted.launch.args.includes('--yolo'), false);
});
test('sensitive cloud requires two explicit approvals', () => {
  assert.equal(planRoutedSession(config('confidential'), {
    approveRemote: true,
  }).allowed, false);
  const result = planRoutedSession(config('confidential'), {
    approveRemote:true,approveSensitiveRemote:true,
  });
  assert.equal(result.allowed, true);
  assert.equal(result.launch.transfersDataToProvider, true);
});
test('local launch requires no remote approval and preserves file safety', () => {
  const result = planRoutedSession(config('confidential','local'),{
    promptFile:'prompt.txt',
  });
  assert.equal(result.allowed, true);
  assert.equal(result.launch.approvalMode, 'plan');
  assert.ok(result.launch.args.includes('json'));
  assert.equal(result.launch.transfersDataToProvider, false);
});
test('model selection no eligible candidate fails closed', () => {
  const data=config('confidential','remote');
  data.policy.allowRemoteForSensitive=false;
  const res=planRoutedSession(data,{approveRemote:true,approveSensitiveRemote:true});
  assert.equal(res.allowed,false);
  assert.equal(res.launch,null);
});
