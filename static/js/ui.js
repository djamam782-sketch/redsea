function toast(msg, bad = false) {
  const t = $("#toast");
  t.innerHTML = `${icon(bad ? "alert" : "check")}<span>${esc(msg)}</span>`;
  t.classList.toggle("bad", bad);
  t.classList.add("show");
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.remove("show"), bad ? 5200 : 3600);
}

function confirmDialog({ title, text, ok = "Confirmer", danger = false }) {
  const d = $("#confirm-dialog");
  $("#cd-title").textContent = title;
  $("#cd-text").textContent = text;
  const okBtn = $("#cd-ok");
  okBtn.textContent = ok;
  okBtn.className = "btn " + (danger ? "danger-solid" : "");
  return new Promise(resolve => {
    const done = v => { d.close(); cleanup(); resolve(v); };
    const onOk = () => done(true);
    const onCancel = () => done(false);
    const onClose = () => { cleanup(); resolve(false); };
    const onBackdrop = e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) done(false);
    };
    function cleanup() {
      okBtn.removeEventListener("click", onOk);
      $("#cd-cancel").removeEventListener("click", onCancel);
      d.removeEventListener("cancel", onClose);
      d.removeEventListener("click", onBackdrop);
    }
    okBtn.addEventListener("click", onOk);
    $("#cd-cancel").addEventListener("click", onCancel);
    d.addEventListener("cancel", onClose);
    d.addEventListener("click", onBackdrop);
    d.showModal();
    $("#cd-cancel").focus();
  });
}

function setLoading(btn, on) {
  if (!btn) return;
  btn.disabled = on;
  btn.classList.toggle("is-loading", on);
  btn.setAttribute("aria-busy", String(on));
}
