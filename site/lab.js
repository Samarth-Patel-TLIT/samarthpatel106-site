(() => {
  'use strict';

  function mount() {
    const root = document.getElementById('lab-content');
    if (!root) return;

    const choices = [
      ['pause', 'Pause', 'M8 5v14M16 5v14'],
      ['proceed', 'Proceed', 'M4 12h16m-7-7 7 7-7 7'],
      ['rollback', 'Roll back', 'M9 4 4 9l5 5M4 9h10a6 6 0 0 1 0 12h-3']
    ];

    const degraded = {
      pause: ['Pause the rollout.',
        'ESX-01 can still reach storage, but one more path failure would cut it off. Keep ESX-02 available while you restore and test both paths.'],
      proceed: ['Keep ESX-02 in service.',
        'Moving its virtual machines could put more work on a host with just one storage path. Pause until ESX-01 has redundancy again.'],
      rollback: ['Check the path first.',
        'The timing alone doesn’t prove the upgrade caused the fault. Pause and check the adapter, switch and array before deciding whether to revert ESX-01.']
    };
    const recovered = {
      pause: ['The hold can now be lifted.',
        'Both paths passed the I/O test and the remaining hosts have room for the workload. The checks that blocked this change now pass.'],
      proceed: ['Proceed one host at a time.',
        'Redundancy and capacity are confirmed. Move the virtual machines, put ESX-02 in maintenance mode, then upgrade it. Repeat the path checks before ESX-03.'],
      rollback: ['Keep the upgrade.',
        'ESX-01 passed both path tests on the new version. Rolling it back would require another maintenance window without addressing a remaining fault.']
    };

    // All markup and outcomes come from this local scenario.
    const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"
      fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"
      stroke-linejoin="round"><path d="${d}"/></svg>`;

    function host(number, stage, fault) {
      return `<div class="lab-host${fault ? ' lab-fault' : ''}">
        <strong>ESX-0${number}</strong>
        <span>${stage}</span>
        <svg class="lab-unit" viewBox="0 0 120 44" aria-hidden="true">
          <path d="M3 21 18 4h84l15 17" fill="#e1eaff" stroke="#7994c4" stroke-width="1.5"/>
          <path d="M23 9h74M20 13h80M17 17h86" stroke="#a9bde2" stroke-width="1.5"/>
          <rect x="2" y="20" width="116" height="23" rx="4" fill="#14284c"/>
          <path d="M9 25v13m102-13v13" stroke="#90a6ca" stroke-width="3"/>
          <path d="M17 28h52m-52 7h52" stroke="#bdd0ef" stroke-width="4" stroke-dasharray="11 3"/>
          <path d="M76 26v11m4-11v11m4-11v11" stroke="#607ba8" stroke-width="2"/>
          <circle cx="94" cy="31.5" r="3" fill="#7defcf"/>
          <circle cx="103" cy="31.5" r="3" fill="${fault ? '#ffc052' : '#7defcf'}"/>
        </svg>
        <b>${fault ? 1 : 2}/2 paths</b>
        <svg class="lab-wires" viewBox="0 0 56 44" aria-hidden="true">
          <path d="M12 0v44" stroke="currentColor" stroke-width="2.5"/>
          ${fault
            ? `<path d="M44 0v13m0 18v13" stroke="#9a4700" stroke-width="2.5" stroke-dasharray="5 3"/>
               <path d="m39 17 10 10m0-10L39 27" stroke="#9a4700" stroke-width="3"/>`
            : '<path d="M44 0v44" stroke="currentColor" stroke-width="2.5"/>'}
          <path d="M12 0h.1M44 0h.1M12 44h.1M44 44h.1" stroke="currentColor" stroke-linecap="round" stroke-width="7"/>
        </svg>
      </div>`;
    }

    function diagram(healthy, showRecovery) {
      return `<figure class="lab-map${showRecovery ? ' lab-reconnected' : ''}">
        <div class="lab-nodes">
          ${host(1, 'Upgraded', !healthy)}
          ${host(2, 'Next', false)}
          ${host(3, 'Queued', false)}
        </div>
        <div class="lab-storage">
          ${icon('M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0')}
          Shared datastore <strong>Online</strong>
        </div>
        <figcaption id="lab-condition" class="${healthy ? 'lab-ok' : 'lab-warning'}">${healthy
          ? 'ESX-01 · Both storage paths active'
          : 'ESX-01 · Path B down. Path A still carries I/O.'}</figcaption>
      </figure>`;
    }

    let pathsVerified = false;

    function render(healthy = false, choice = null, focus = true) {
      pathsVerified = healthy;
      const answer = choice && (healthy ? recovered : degraded)[choice];
      const prompt = healthy
        ? ['Ready for ESX-02 now?', 'After a simulated repair, both paths pass read and write tests. Capacity and live migration checks pass too.']
        : ['Your call', 'The first VMware ESXi upgrade is complete. Taking ESX-02 offline means moving its virtual machines to the other hosts.'];
      const [title, detail] = answer || prompt;

      root.innerHTML = `
        <div class="lab-meta"><span>Fictional simulation</span><span>60 sec</span></div>
        ${!answer && !healthy ? `<p class="lab-intro">${detail}</p>` : ''}
        ${diagram(healthy, healthy && !answer)}
        <div class="lab-review">
          <h3 tabindex="-1" aria-describedby="${answer || healthy ? 'lab-detail' : 'lab-condition'}">${title}</h3>
          ${answer || healthy ? `<p id="lab-detail">${detail}</p>` : ''}
          <div class="lab-controls">
            ${answer ? '' : choices.map(([action, label, path]) =>
              `<button type="button" data-lab="${action}">${icon(path)}${label}</button>`).join('')}
            ${answer && !healthy
              ? '<button type="button" data-lab="verify">Verify path recovery</button>' : ''}
            ${answer || healthy ? '<button type="button" data-lab="retry">Try again</button>' : ''}
          </div>
        </div>`;
      if (focus) root.querySelector('h3').focus();
    }

    root.addEventListener('click', event => {
      const button = event.target.closest('button[data-lab]');
      if (!button) return;
      const action = button.dataset.lab;
      if (action === 'retry') render();
      else if (action === 'verify') render(true);
      else render(pathsVerified, action);
    });

    const reset = () => render(false, null, false);
    root.closest('dialog')?.addEventListener('close', reset);
    reset();
  }

  if (document.getElementById('lab-content')) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
