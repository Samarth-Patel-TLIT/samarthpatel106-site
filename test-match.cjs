'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'site/match.js'), 'utf8'), context);
const { matchRole } = context.window;
let checks = 0;

function check(text, hits = [], gaps = []) {
  const result = structuredClone(matchRole(text));
  assert.deepEqual(Object.keys(result), ['hits', 'gaps']);
  assert.deepEqual(result.hits.map(h => h.label), hits, String(text).slice(0, 100));
  assert.deepEqual(result.gaps, gaps.map(label => ({ label })));
  for (const hit of result.hits) {
    assert.deepEqual(Object.keys(hit), ['label', 'ev', 'where']);
    assert.ok(hit.ev && hit.where);
    assert.doesNotMatch(hit.ev, /\byears?\b|credentials|key storage|protected health|\bPHI\b|<script/i);
  }
  checks++;
  return result.hits;
}

for (const input of [null, undefined, 4, {}, ['Azure'], '', '10+ years of experience']) check(input);
check('An ad in San Diego for Dr. Smith. This adds digital skills, dispatch and a track record.');
check('https://github.com/team/azure-terraform github.com/example/python azure@example.org');
check('Windows AD, AD DS, Active Directory, GPOs', ['Active Directory']);
check('Azure AD / Azure Active Directory / Entra ID', ['Entra ID']);
check('Azure DevOps, Azure Pipelines and Azure Repos', [], ['Azure DevOps']);
check('Azure DevOps, Azure, Azure AD and Windows AD', ['Azure', 'Entra ID', 'Active Directory'], ['Azure DevOps']);
check('Azure AD Connect, Azure AD B2C', [], ['Azure AD Connect', 'Azure AD B2C']);
check('Azure AD DS, Microsoft Defender for Office 365, AWS Backup', [],
  ['Entra Domain Services', 'Defender for Office 365', 'AWS']);
check('VM templates and VM snapshots, PXE, Kickstart', ['VM templates and snapshots', 'Provisioning']);
check('VNet, VNets, Azure storage, Azure VMs', ['Azure']);
check('Azure Monitor, Azure Backup, Azure Site Recovery, DR, business continuity', [],
  ['Azure Monitor', 'Azure Backup', 'Disaster recovery', 'Business continuity']);
check('Azure Kubernetes Service, Red Hat OpenShift, AWS, GCP', [], ['Kubernetes', 'OpenShift', 'AWS', 'Google Cloud']);
check('Veeam backups, DR, Cohesity and Rubrik', ['Backups'], ['Disaster recovery', 'Cohesity', 'Rubrik']);
check('Microsoft Defender for Cloud, Defender for Identity, Autopilot, BigFix', [],
  ['Defender for Cloud', 'Defender for Identity', 'Windows Autopilot', 'BigFix']);
check('Datadog, SolarWinds, Splunk, Prometheus, Grafana', [], ['Datadog', 'SolarWinds', 'SIEM', 'Prometheus', 'Grafana']);
check('GitLab, GitOps, Jenkins', [], ['GitLab', 'GitOps', 'Jenkins']);
const personal = check('7+ years Terraform, GitHub Actions, CI / CD, CI-CD, continuous integration, GitHub, Docker, Python',
  ['Terraform', 'GitHub Actions', 'CI/CD', 'Git', 'Docker', 'Python']);
assert.ok(personal.every(h => h.where === 'Personal projects'));
assert.match(personal[0].ev, /Azure Static Web App.*personal site/);
assert.match(personal[2].ev, /GitHub Actions.*preview.*merge/);
check('Azure Static Web Apps', ['Azure Static Web Apps']);
check('AZ‑104, Windows\nServer, PowerShell, SCCM, Intune, HITRUST',
  ['Microsoft certification', 'Windows Server', 'PowerShell', 'SCCM / MECM', 'Intune / MDM', 'Compliance & audit']);
for (const term of ['HA / DRS', 'ha/drs', 'vMotion', 'Distributed Resource Scheduler', 'ESXi/vCenter', 'vSphere']) {
  assert.match(check(term, ['VMware'])[0].ev, /8-host.*180\+.*vMotion.*HA.*DRS/);
}
for (const term of ['N‑able Cove', 'Cove Data Protection', 'tape backups', 'Veeam']) {
  assert.match(check(term, ['Backups'])[0].ev, /Veeam.*tape.*Cove/);
}
for (const term of ['Zabbix', 'Site24x7', 'Nagios XI', 'HP Operations Manager', 'Dell OpenManage Enterprise']) {
  assert.ok(check(term, ['Monitoring'])[0].ev.includes(term));
}
check('Device compliance, NinjaOne RMM, MDE, EDR, CrowdStrike Falcon, Rapid7',
  ['Intune / MDM', 'RMM', 'Endpoint security', 'Vulnerability management']);
const metrics = check('SAN/NAS, LUNs, RHEL, AIX, Ansible, WSUS, PDQ Deploy, patch compliance',
  ['Storage', 'Linux / RHEL', 'Unix', 'Ansible', 'Patch management']);
[/45 TB.*without service disruption/, /65\+.*RHEL 7.*RHEL 8/, /15,000\+ Unix and Linux/, /40%/, /at least 98%.*250\+/]
  .forEach((pattern, i) => assert.match(metrics[i].ev, pattern));
const first = matchRole('Terraform AWS');
first.hits[0].ev = 'changed';
first.gaps[0].label = 'changed';
assert.deepEqual(check('Terraform AWS', ['Terraform'], ['AWS'])[0], personal[0]);
check(' '.repeat(14995) + 'Azure', ['Azure']);
check('x'.repeat(14994) + ' Azure', ['Azure']);
assert.deepEqual(Object.keys(context), ['window']);
assert.deepEqual(Object.keys(context.window), ['matchRole']);
check('High availability', ['High availability']);
check('Virtualization', ['Virtualization']);
check('VMware virtualization with HA', ['VMware','Virtualization','High availability']);
console.log(checks, 'role matcher checks passed');
