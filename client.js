window.__ModuleLoader__.load({
  id: 'dsh-session-delete-menu',
  factory: require => ({
    name: 'session-delete-menu-client',
    inject: ['contextMenus', 'slots'],
    apply(ctx) {
      const { createElement: h, useEffect, useRef, useState, useSyncExternalStore } = require('react');
      const listeners = new Set();
      let target = null;
      const setTarget = next => { target = next; for (const listener of listeners) listener(); };
      const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
      const failure = {
        busy: '这条对话仍有任务或被其他窗口占用。请等任务结束后再试。',
        'live-session': '当前无法安全关闭这条对话，请重启 DSH 后再试。',
        'not-found': '找不到这条对话。它可能已被移走。',
        'unsupported-storage': '当前存储格式不支持删除这条对话。',
        forbidden: '当前连接没有删除权限。',
      };
      function Confirm({ item }) {
        const dialog = useRef(null);
        const sending = useRef(false);
        const [busy, setBusy] = useState(false);
        const [error, setError] = useState('');
        const cancel = () => { if (!sending.current) setTarget(null); };
        useEffect(() => {
          const element = dialog.current;
          element.showModal();
          return () => element.close();
        }, []);
        async function remove() {
          if (sending.current) return;
          sending.current = true;
          setBusy(true);
          setError('');
          try {
            const res = await fetch('/_dsh-session-delete-menu?id=' + encodeURIComponent(item.sessionId), {
              method: 'POST', credentials: 'same-origin', headers: { 'x-dsh-session-delete': 'confirmed' },
            });
            const data = await res.json().catch(() => ({ code: res.status === 401 || res.status === 403 ? 'forbidden' : 'failed' }));
            if (!res.ok || data.ok !== true) throw Error(failure[data.code] ?? '删除失败，请重试。');
            setTarget(null);
            ctx.contextMenus.notify('对话已删除，记录已移到本地备份。', true);
          } catch (reason) {
            setError(reason instanceof Error ? reason.message : '删除失败，请重试。');
          } finally {
            sending.current = false;
            setBusy(false);
          }
        }
        return h('dialog', { ref: dialog, className: 'dsh-delete-confirm', 'aria-labelledby': 'dsh-delete-title',
          'aria-describedby': 'dsh-delete-desc', onCancel: event => { event.preventDefault(); cancel(); } },
          h('style', null, css),
          h('h2', { id: 'dsh-delete-title' }, '删除对话？'),
          h('p', { id: 'dsh-delete-desc' }, '“' + (item.displayTitle || '未命名对话') + '”将从列表移除，记录会保留在本地备份中。工作区文件不受影响。'),
          error && h('p', { role: 'alert', className: 'dsh-delete-error' }, error),
          h('div', { className: 'dsh-delete-actions' },
            h('button', { type: 'button', autoFocus: true, disabled: busy, onClick: cancel }, '取消'),
            h('button', { type: 'button', className: 'dsh-delete-button', disabled: busy, onClick: remove }, busy ? '删除中…' : '删除对话')));
      }
      function Overlay() {
        const item = useSyncExternalStore(subscribe, () => target);
        return item ? h(Confirm, { key: item.sessionId, item }) : null;
      }
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay', id: 'session-delete-menu.confirm',
      }, Overlay));
      ctx.effect(() => ctx.contextMenus.register({
        id: 'session-delete-menu', target: 'session', order: 900,
        resolve: item => /^session-[\da-f-]{36}$/i.test(item.sessionId) ? [{
          id: 'dsh-delete-session', label: '删除对话', danger: true, separatorBefore: true, afterContent: true,
          run: () => { if (!target) setTarget(item); },
        }] : [],
      }));
    },
  }),
});

const css = `
.dsh-delete-confirm{box-sizing:border-box;width:min(calc(100vw - 32px),420px);max-width:100%;padding:22px;border:1px solid var(--dsw-alias-border-default,#dcdcdc);border-radius:16px;color:CanvasText;background:Canvas;box-shadow:0 14px 52px #0004;font:inherit}
.dsh-delete-confirm::backdrop{background:#0005}
.dsh-delete-confirm h2{margin:0 0 10px;font-size:17px;font-weight:600}
.dsh-delete-confirm p{margin:0;font-size:14px;line-height:1.55;overflow-wrap:anywhere}
.dsh-delete-confirm .dsh-delete-error{color:#bd3439;margin-top:10px}
.dsh-delete-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}
.dsh-delete-actions button{font:inherit;font-size:13px;padding:6px 13px;border-radius:9px;border:1px solid var(--dsw-alias-border-default,#dcdcdc);color:CanvasText;background:Canvas;cursor:pointer}
.dsh-delete-actions button:focus-visible{outline:2px solid #5291ff;outline-offset:2px}
.dsh-delete-actions .dsh-delete-button{border-color:#b82e36;color:white;background:#b82e36}
.dsh-delete-actions button:disabled{cursor:default;opacity:.55}
`;
