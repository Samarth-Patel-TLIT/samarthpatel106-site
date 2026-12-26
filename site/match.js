(() => {
  'use strict';

  // Only curated text leaves the matcher. A label without evidence is a gap.
  const terms = new Map();
  function add(label, aliases, ev, where) {
    const entry = ev ? { label, ev, where } : { label };
    for (const alias of aliases.split('|')) terms.set(alias, entry);
  }

  const wk = 'Wolters Kluwer';
  const personal = 'Personal projects';

  // Employment evidence from the combined resume and role history.
  // Keep figures attached to the work measured, never to the posting's tenure.
  add('Windows Server', 'windows server|windows servers|windows administration',
    'Administered Windows Server and managed DNS, DHCP and VPN services.', 'OCLC');
  add('Active Directory', 'active directory|windows ad|ad ds|ad|group policy|group policies|gpo|gpos',
    'Manage Active Directory users, groups and service accounts. Work with Group Policy.', wk);
  add('Entra ID', 'entra|entra id|azure ad|azuread|azure active directory|aad',
    'Manage Microsoft Entra ID provisioning and access controls.', wk);
  add('Single sign-on (SSO)', 'sso|single sign on|single signon',
    'Integrated Five9, Salesforce and NinjaOne with Entra ID for single sign-on.', wk);
  add('Intune / MDM', 'intune|microsoft endpoint manager|mdm|mobile device management|endpoint management|device management|device enrollment|device compliance',
    'Configured Microsoft Intune for device enrollment and compliance policies.', wk);
  add('Microsoft 365', 'microsoft 365|office 365|m365|o365|microsoft365|office365',
    'Administer Microsoft 365 alongside Entra ID and Intune.', wk);
  add('Azure', 'azure|azure vm|azure vms|azure virtual machine|azure virtual machines|azure compute|azure networking|azure storage|vnet|vnets|azure vnet|azure vnets|azure virtual network|azure virtual networks|virtual network|virtual networks',
    'Provision Azure VMs, configure virtual networks (VNets), attach storage and troubleshoot connectivity.', wk);
  add('Microsoft certification', 'az 104|az104|az 900|az900|ai 900|ai900|azure administrator associate|azure certification|azure certified',
    'Azure Administrator Associate (AZ-104), AZ-900 and AI-900.', 'Microsoft');
  add('VMware', 'vmware|vsphere|esxi|vcenter|vcsa|vmotion|v motion|drs|ha/drs|distributed resource scheduler',
    'Upgraded ESXi and vCenter from 7.x to 8.x on an 8-host cluster running 180+ VMs. Moved workloads with vMotion and validated each host. I manage HA and DRS settings.', wk);
  add('Virtualization', 'virtualization|virtualisation', 'Managed VMware hosts and virtual machines, including vMotion migrations during an eight-host upgrade.', wk);
  add('High availability', 'ha|high availability', 'Manage HA and DRS settings in VMware vSphere.', wk);
  add('VM templates and snapshots', 'vm templates|vm snapshots|virtual machine templates|virtual machine snapshots',
    'Built and sized VMware virtual machines and maintained templates and snapshots.', 'Verizon');
  add('Linux / RHEL', 'linux|rhel|red hat|red hat linux|red hat enterprise linux|centos|cent os',
    'Led the migration of 65+ servers from RHEL 7 to RHEL 8. Previously supported RHEL and CentOS at Verizon.', 'Wolters Kluwer · Verizon');
  add('Unix', 'unix|solaris|aix',
    'Supported a fleet of 15,000+ Unix and Linux servers, including Solaris and AIX systems.', 'Verizon');
  add('Ansible', 'ansible|red hat ansible|ansible automation platform|red hat ansible automation platform|ansible playbooks',
    'Automated patching, package installation and service checks with Ansible, cutting manual maintenance time by 40%.', wk);
  add('PowerShell', 'powershell|power shell|pwsh',
    'Automate Windows administration with PowerShell.', wk);
  add('Bash', 'bash|shell scripting|shell scripts|shell script',
    'Used Bash scripts for patching, configuration and health checks.', 'Verizon');
  add('Patch management', 'patch management|patch compliance|patching|wsus|pdq|pdq deploy|windows updates|windows server update services',
    'Maintained at least 98% patch compliance across 250+ endpoints and Windows servers. Packaged apps in PDQ Deploy and ran monthly updates with WSUS.', wk);
  add('SCCM / MECM', 'sccm|mecm|system center configuration manager|microsoft endpoint configuration manager',
    'Managed SCCM deployments and Windows software updates.', 'Verizon · OCLC');
  add('Endpoint security', 'defender for endpoint|microsoft defender for endpoint|microsoft defender|mde|crowdstrike|crowdstrike falcon|edr|endpoint security|endpoint protection|endpoint detection and response',
    'Maintain Microsoft Defender for Endpoint and CrowdStrike Falcon.', wk);
  add('Vulnerability management', 'rapid7|vulnerability management|vulnerability remediation|vulnerabilities|cve|cves',
    'Remediate vulnerabilities identified by Rapid7 and prepare control evidence for audits.', wk);
  add('Zero trust access', 'zscaler|zpa|zero trust');
  add('Compliance & audit', 'hitrust|soc 1|soc 2|soc1|soc2|soc controls|soc audits|audited environments|access reviews',
    'Produce HITRUST and SOC control evidence and conduct access reviews.', wk);
  add('Monitoring', 'monitoring|zabbix|site24x7|site 24x7|site24×7|nagios|nagios xi|hp operations manager|openmanage|openmanage enterprise|open manage enterprise',
    'Use Zabbix and Site24x7 for monitoring and Dell OpenManage Enterprise for hardware checks. Investigated Nagios XI and HP Operations Manager alerts at Verizon.', 'Wolters Kluwer · Verizon');
  add('ITSM / change control', 'servicenow|service now|jira|change management|change control|itsm',
    'Use ServiceNow and Jira. Coordinated maintenance windows with application owners and validated hosts during upgrades.', wk);
  add('Storage', 'storage|nas|san|san storage|san zoning|powerstore|datastore|datastores|lun|luns|storage area network|network attached storage',
    'Migrated 45 TB to Dell PowerStore 500T without service disruption. Configured SAN zoning, provisioned LUNs and datastores, and monitored SAN and NAS capacity.', wk);
  add('Data center & hardware', 'data center|data centers|datacenter|datacenters|data centre|bare metal|server hardware|rack and stack|rack & stack|racking|raid|physical servers',
    'Installed physical servers, configured RAID and out-of-band management, and replaced failed components.', 'OCLC');
  add('DNS / DHCP', 'dns|dhcp', 'Administered DNS and DHCP services.', 'OCLC');
  add('VPN', 'vpn|vpns', 'Manage VPN access and troubleshoot connectivity incidents.', 'Wolters Kluwer · OCLC');
  add('Certificates / TLS', 'ssl|tls|certificate management|certificate renewals|certificate lifecycle',
    'Renew and validate TLS certificates for HTTPS, SMTP and mailbox services.', wk);
  add('Incident response', 'incident response|incident management|on call|root cause analysis|production support|l2 support|l3 support|tier 2 support|tier 3 support',
    'Provide Level 2/3 production support and investigate incidents through root-cause resolution.', 'Wolters Kluwer · Verizon');
  add('Provisioning', 'red hat satellite|kickstart|pxe|server provisioning|vm provisioning|virtual machine provisioning|virtual machines|virtual machine|vms|server builds|os deployment|os imaging',
    'Built VMware virtual machines and standardized RHEL builds with Red Hat Satellite and Kickstart at Verizon. Deployed operating systems over PXE at OCLC.', 'Verizon · OCLC');
  add('RMM', 'ninjaone|ninja one|ninja rmm|ninjarmm|rmm|remote monitoring and management|remote monitoring & management',
    'Deployed NinjaOne for monitoring, patching and remote management.', wk);
  add('Mail systems', 'zimbra|mail servers',
    'Administer Zimbra on RHEL 8 and maintain TLS certificates for mail services.', wk);
  add('Documentation', 'documentation|runbook|runbooks|sops',
    'Document incident fixes in runbooks and server build procedures for repeat installations.', 'Wolters Kluwer · OCLC');
  add('Backups', 'backup|backups|veeam|tape backup|tape backups|n able cove|nable cove|cove data protection|n able cove data protection|nable cove data protection',
    'Manage production backups with Veeam and tape at Wolters Kluwer. Managed N-able Cove Data Protection backups at OCLC.', 'Wolters Kluwer · OCLC');

  // Project work is separate from employment. No inference about tenure.
  add('Terraform', 'terraform|hashicorp terraform', 'Defined an Azure Static Web App and custom domain for this personal site in Terraform.', personal);
  add('Azure Static Web Apps', 'azure static web app|azure static web apps', 'Configured this portfolio’s Azure Static Web App and custom domain in Terraform.', personal);
  add('Git', 'git|github|version control', 'Use Git and GitHub for the portfolio, with preview deployments on pull requests.', personal);
  add('Python', 'python|python3', 'Built a Python alerting service and configured systemd to manage the process on Linux.', personal);
  add('Docker', 'docker|containers|containerization|containerisation|containerized|containerised',
    'Run Docker services behind Caddy on Ubuntu.', personal);
  add('AI agents', 'ai agents|ai agent|anthropic|n8n|llm|llms',
    'Built n8n workflows that connect APIs and AI models and a Python service that analyzes charts through the Anthropic API.', personal);
  add('Next.js / TypeScript', 'next.js|nextjs|typescript', 'Built and run a Next.js and TypeScript web app.', personal);
  add('PostgreSQL', 'postgres|postgresql', 'Built a domain reporting application with PostgreSQL and TypeScript.', personal);

  // Recognize specific requests without crediting a related product or activity.
  add('Azure DevOps', 'azure devops|azuredevops|azure dev ops|azure pipelines|azure repos|azure boards|azure artifacts');
  add('Azure Virtual Desktop', 'azure virtual desktop|avd');
  add('Azure Backup', 'azure backup|azure backups');
  add('Azure Monitor', 'azure monitor|azure monitoring|azure log analytics|log analytics|application insights|azure application insights');
  add('Azure AD Connect', 'azure ad connect|azure active directory connect|entra connect|entra id connect');
  add('Entra Domain Services', 'azure ad ds|azure active directory domain services|entra domain services');
  add('Azure AD B2C', 'azure ad b2c|azure active directory b2c');
  add('Defender for Cloud', 'azure defender|defender for cloud|microsoft defender for cloud');
  add('Defender for Identity', 'defender for identity|microsoft defender for identity');
  add('Defender for Office 365', 'defender for office 365|microsoft defender for office 365');
  add('Windows Autopilot', 'autopilot|windows autopilot');
  add('Datadog', 'datadog');
  add('SolarWinds', 'solarwinds');
  add('Grafana', 'grafana');
  add('Prometheus', 'prometheus');
  add('AWS', 'aws|amazon web services|ec2|aws backup|aws storage');
  add('Google Cloud', 'google cloud|gcp');
  add('Kubernetes', 'kubernetes|k8s|aks|eks|gke|azure kubernetes service|azure kubernetes services');
  add('OpenShift', 'openshift|red hat openshift');
  add('Bicep / ARM templates', 'bicep|azure bicep|arm template|arm templates');
  add('GitHub Actions', 'github actions', 'GitHub Actions checks my Terraform changes and deploys the portfolio to Azure Static Web Apps.', personal);
  add('GitLab', 'gitlab|git lab');
  add('GitOps', 'gitops|git ops');
  add('Jenkins', 'jenkins');
  add('CI/CD', 'ci/cd|ci cd|cicd|continuous integration|continuous delivery|continuous deployment', 'Built a GitHub Actions pipeline to validate Terraform, preview portfolio changes on pull requests and deploy to Azure on merge.', personal);
  add('Hyper-V', 'hyper v|hyperv');
  add('Nutanix', 'nutanix');
  add('Citrix / VDI', 'citrix|vdi');
  add('SQL Server', 'sql server|mssql|azure sql|azure sql database');
  add('MySQL', 'mysql');
  add('Oracle Database', 'oracle database|oracle db');
  add('Network engineering', 'cisco|palo alto|fortinet|fortigate|meraki|bgp|ospf|ccna|ccnp|firewall|firewalls');
  add('Disaster recovery', 'disaster recovery|dr|drp|zerto|azure site recovery|site recovery|vmware site recovery manager|srm');
  add('Business continuity', 'business continuity|bcp');
  add('Commvault', 'commvault');
  add('Rubrik', 'rubrik');
  add('Cohesity', 'cohesity');
  add('Veritas', 'veritas');
  add('BigFix', 'bigfix');
  add('SIEM', 'splunk|siem|microsoft sentinel|azure sentinel');
  add('Puppet', 'puppet');
  add('Chef', 'chef');
  add('Exchange', 'exchange server|exchange online|microsoft exchange');
  add('Okta', 'okta');
  add('Jamf', 'jamf');
  add('macOS', 'macos|mac os');
  add('ITIL', 'itil');
  add('Security certifications', 'cissp|security+|comptia|cism|cysa+');
  add('Red Hat certification', 'rhcsa|rhce');

  // Compile once. Longest phrases consume the whole name (e.g. Azure Active
  // Directory), leaving separate mentions of Azure or Active Directory intact.
  const alternatives = [...terms.keys()]
    .sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^$()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp('\\b(?:' + alternatives.join('|') + ')(?!\\w)', 'gi');
  const ambiguous = new Set(['ad', 'ha', 'dr', 'san']);

  window.matchRole = function matchRole(text) {
    const hits = [], gaps = [], seen = new Set();
    if (typeof text !== 'string') return { hits, gaps };
    // A repository URL or contact address isn't a requirement. Preserve case
    // for short acronyms that also occur in ordinary prose and place names.
    const input = text
      .replace(/\S+/g, token => /https?:\/\/|www\.|\.(?:com|org|net|io)\b|@/i.test(token) ? ' ' : token)
      .replace(/[\s\u2010-\u2015-]+/g, ' ').replace(/ *\/ */g, '/');
    for (const match of input.matchAll(pattern)) {
      const alias = match[0].toLowerCase();
      if (ambiguous.has(alias) && match[0] !== alias.toUpperCase()) continue;
      const entry = terms.get(alias);
      if (seen.has(entry)) continue;
      seen.add(entry);
      (entry.ev ? hits : gaps).push({ ...entry });
    }
    return { hits, gaps };
  };
})();
