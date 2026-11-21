/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRunPlan, dockerArgs, runBenchmarkPlan, isLocalDockerEndpoint } from './runner.mjs';

function fixture() {
  const revision='a'.repeat(40);
  return {version:1,suite:'example',datasetRef:'local:test',repository:'.',
    image:'node@sha256:'+'c'.repeat(64),baseline:'base',candidate:'new',
    tasks:[{id:'task-one',revision,revisions:{base:revision,new:'b'.repeat(40)},
      checks:[
        {name:'unit',kind:'acceptance',argv:['node','--test','app.test.js']},
        {name:'regress',kind:'regression',argv:['node','--test','regress.test.js']},
      ]}],
  };
}
test('dry-run does not use Docker or Git or mutate the checkout', async () => {
  const result=await runBenchmarkPlan(fixture());
  assert.equal(result.executed,false);
  assert.equal(result.checksPlanned,4);
  assert.equal(result.tasks.length,1);
});
test('requires pinned digests and Git commit revisions', () => {
  const mutable=fixture();mutable.image='node:latest';
  assert.throws(()=>validateRunPlan(mutable),/pinned image/);
  const bad=fixture();bad.tasks[0].revision='main';
  assert.throws(()=>validateRunPlan(bad),/pinned revisions/);
});
test('Docker checks disable network, privileged capability, and pulls', () => {
  const plan=fixture();
  const args=dockerArgs(plan.image,'/tmp/work',
    plan.tasks[0].checks[0],'forgebench-'+'f'.repeat(16));
  assert.ok(args.includes('none'));
  assert.ok(args.includes('--pull=never'));
  assert.ok(args.includes('--cap-drop'));
  assert.ok(args.includes('ALL'));
  assert.ok(args.includes('no-new-privileges'));
  assert.ok(args.includes('--read-only'));
  assert.ok(!args.includes('--privileged'));
  assert.ok(!args.includes('--network=host'));
  assert.deepEqual(args.slice(-3), ['node','--test','app.test.js']);
});
test('refuses manifests missing required regression checks', () => {
  const plan=fixture();plan.tasks[0].checks.pop();
  assert.throws(()=>validateRunPlan(plan),/2-20 checks/);
});

test('allows local Docker Desktop and Unix sockets but rejects remote contexts', () => {
  assert.equal(isLocalDockerEndpoint('unix:///var/run/docker.sock'), true);
  assert.equal(isLocalDockerEndpoint('npipe:////./pipe/dockerDesktopLinuxEngine'), true);
  assert.equal(isLocalDockerEndpoint('tcp://127.0.0.1:2375'), false);
  assert.equal(isLocalDockerEndpoint('ssh://build-host'), false);
});
