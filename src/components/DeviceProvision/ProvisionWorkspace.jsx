import { FastbootSession } from '../../../tools/device-runtime/device/fastboot';
import { ProvisionRuntime } from '../../../tools/device-runtime/device/runtime';
import { desktopDisks } from '../../lib/device/disk';
import { provision } from '../../lib/device/provision';
import Button from '../common/Button';
import ImagerPanel from './ImagerPanel';
import styles from './device.module.css';
import { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  Terminal,
  Usb,
  FolderOpen,
  HardDrive,
  RotateCcw,
  Download,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';

const clean = (text) =>
  String(text).replace(
    /\[(?:\/?(?:bold |bold|green|yellow|blue|red|cyan|white|dim|reset)\s*)+\]|\[\/\]/g,
    '',
  );
const formatBytes = (bytes) => `${(bytes / 1048576).toFixed(1)} MiB`;
const logClock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function phaseLabel(phase) {
  switch (phase) {
    case 'Download':
      return translate({
        id: 'tryruyi.device.downloading',
        message: '正在下载',
      });
    case 'Extract':
      return translate({
        id: 'tryruyi.device.extracting',
        message: '正在解包',
      });
    case 'SHA-256':
      return translate({
        id: 'tryruyi.device.verifying',
        message: '正在校验 SHA-256',
      });
    default:
      return phase;
  }
}

export default function ProvisionWorkspace({ graphical = false }) {
  const base = useBaseUrl('/');
  const { i18n } = useDocusaurusContext();
  const zh = i18n.currentLocale.startsWith('zh');
  const [run, setRun] = useState(0),
    [lines, setLines] = useState([]),
    [prompt, setPrompt] = useState(null),
    [answer, setAnswer] = useState('');
  const [catalog, setCatalog] = useState(null);
  const selectedImage = useRef(null);
  const [preparing, setPreparing] = useState(false);
  const [packageOptions, setPackageOptions] = useState(null);
  const [steps, setSteps] = useState(null);
  const [fastbootRequired, setFastbootRequired] = useState(true);
  const [diskRequired, setDiskRequired] = useState(false);
  const [diskTargets, setDiskTargets] = useState({});
  const [pickingDisk, setPickingDisk] = useState(false);
  const [panelStatus, setPanelStatus] = useState({});
  const [traceText, setTraceText] = useState('');
  const [traceOpen, setTraceOpen] = useState(false);
  const [debugEnabled, setDebugEnabled] = useState(false);
  const debugRef = useRef(false);
  const [copyStatus, setCopyStatus] = useState(null);
  const traceView = useRef(null),
    followTrace = useRef(true);
  const [complete, setComplete] = useState(false),
    [issue, setIssue] = useState(''),
    [directoryName, setDirectoryName] = useState(''),
    [pickingDirectory, setPickingDirectory] = useState(false),
    [transfer, setTransfer] = useState(null);
  const [, refresh] = useState(0);
  const session = useRef(null),
    previousRun = useRef(null),
    pending = useRef(null),
    directory = useRef(null),
    filePicker = useRef(null),
    scroll = useRef(null),
    input = useRef(null);
  const log = (text) =>
    setLines((list) => [...list.slice(-511), clean(text).slice(0, 8192)]);
  const settle = useCallback((value) => {
    const current = pending.current;
    if (!current) return;
    pending.current = null;
    setPrompt(null);
    setAnswer('');
    current.resolve(value);
  }, []);
  const selectSystem = useCallback(
    (image) => {
      if (image?.id === selectedImage.current?.id) return;
      selectedImage.current = image;
      setPackageOptions(null);
      if (image && pending.current?.kind === 'system') settle(image);
      else setRun((value) => value + 1);
    },
    [settle],
  );
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
    if (prompt?.kind === 'text') input.current?.focus({ preventScroll: true });
  }, [lines, prompt]);
  useEffect(() => {
    if (traceOpen && traceView.current && followTrace.current)
      traceView.current.scrollTop = traceView.current.scrollHeight;
  }, [traceOpen, traceText]);
  useEffect(() => {
    if (copyStatus !== 'copied') return;
    const timer = setTimeout(() => setCopyStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);
  useEffect(() => {
    const controller = new AbortController();
    const t = (cn, en) => (zh ? cn : en);
    const { signal } = controller;
    let activePanel = 'setup';
    const update = () => {
      if (!signal.aborted) refresh((value) => value + 1);
    };
    const output = (text) => {
      if (signal.aborted) return;
      if (graphical) {
        const panel = activePanel;
        const message = clean(text).slice(0, 8192);
        setPanelStatus((previous) => ({ ...previous, [panel]: message }));
      } else log(text);
    };
    const trace = (text) => {
      if (signal.aborted) return;
      const entry = `${logClock.format(Date.now())}  ${clean(text).slice(0, 8192)}\n`;
      setTraceText((previous) => {
        const all = previous + entry;
        const limit = 512 * 1024;
        if (all.length <= limit) return all;
        const start = all.indexOf('\n', all.length - limit + 64);
        return `[Earlier log entries omitted]\n${all.slice(start + 1)}`;
      });
    };
    const debugTrace = (message, extra) => {
      if (!debugRef.current) return;
      globalThis.console?.log?.(
        `[provision] ${message}`,
        ...(extra === undefined ? [] : [extra]),
      );
      trace(`[DBG] ${message}`);
    };
    const usb = new FastbootSession(update, output, signal, trace);
    usb.debugEnabled = debugRef.current;
    const runtime = new ProvisionRuntime({
      base,
      api: `${base}data/api/api_packages_index/`,
      log: output,
      signal,
      trace,
    });
    session.current = {
      usb,
      runtime,
      signal,
      writing: false,
      trace,
      debugTrace,
    };
    setTraceText('');
    setCopyStatus(null);
    followTrace.current = true;
    trace('ruyi device provision');
    const envSummary = `ua=${navigator.userAgent} | usb=${Boolean(navigator.usb)} | dirPicker=${Boolean(window.showDirectoryPicker)} | filePicker=${Boolean(window.showOpenFilePicker)} | opfs=${Boolean(navigator.storage?.getDirectory)} | wakeLock=${Boolean(navigator.wakeLock?.request)}`;
    debugTrace(`Env: ${envSummary}`);
    let keepAwake = false;
    let wakeLock = null;
    let wakeLockPending = false;
    let wakeLockRetry = false;
    let wakeLockTimer = null;
    const clearWakeLockTimer = () => {
      if (wakeLockTimer !== null) {
        clearTimeout(wakeLockTimer);
        wakeLockTimer = null;
      }
    };
    const releaseWakeLock = async () => {
      keepAwake = false;
      wakeLockRetry = false;
      clearWakeLockTimer();
      const current = wakeLock;
      wakeLock = null;
      if (current) await current.release().catch(() => {});
    };
    const acquireWakeLock = async () => {
      if (
        !keepAwake ||
        signal.aborted ||
        wakeLock ||
        !navigator.wakeLock?.request ||
        document.visibilityState !== 'visible'
      )
        return;
      if (wakeLockPending) {
        wakeLockRetry = true;
        return;
      }
      clearWakeLockTimer();
      wakeLockPending = true;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (!keepAwake || signal.aborted) {
          await sentinel.release().catch(() => {});
          return;
        }
        const acquiredAt = Date.now();
        wakeLock = sentinel;
        debugTrace('WakeLock: acquired');
        sentinel.addEventListener(
          'release',
          () => {
            if (wakeLock === sentinel) wakeLock = null;
            debugTrace('WakeLock: released');
            if (
              !keepAwake ||
              signal.aborted ||
              document.visibilityState !== 'visible'
            )
              return;
            if (Date.now() - acquiredAt >= 1000) {
              void acquireWakeLock();
            } else {
              clearWakeLockTimer();
              wakeLockTimer = setTimeout(() => {
                wakeLockTimer = null;
                void acquireWakeLock();
              }, 1000);
            }
          },
          { once: true },
        );
      } catch (error) {
        const detail = `${error?.name ?? 'Error'}: ${error?.message ?? String(error)}`;
        debugTrace(`WakeLock: failed (${detail})`);
      } finally {
        wakeLockPending = false;
        if (wakeLockRetry) {
          wakeLockRetry = false;
          if (
            keepAwake &&
            !signal.aborted &&
            !wakeLock &&
            document.visibilityState === 'visible'
          )
            void acquireWakeLock();
        }
      }
    };
    const enableWakeLock = () => {
      keepAwake = true;
      void acquireWakeLock();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void acquireWakeLock();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    setLines(graphical ? [] : ['$ ruyi device provision']);
    setPreparing(false);
    setPackageOptions(null);
    setSteps(null);
    setFastbootRequired(true);
    setDiskRequired(false);
    setDiskTargets({});
    setPickingDisk(false);
    setPanelStatus({});
    setComplete(false);
    setIssue('');
    setTransfer(null);
    setPrompt(null);
    setAnswer('');
    const wait = (kind, title, extra = {}) => {
      signal.throwIfAborted();
      return new Promise((resolve, reject) => {
        pending.current = { kind, resolve, reject };
        setPrompt({ kind, title, ...extra });
      });
    };
    let lastProgress = 0;
    const ui = {
      fastbootRequired: setFastbootRequired,
      diskRequired: setDiskRequired,
      log: output,
      trace,
      debug: () => debugRef.current,
      confirm: async (title) => {
        if (graphical) {
          const accepted = await wait('confirm', title);
          if (!accepted) output(t('已取消。', 'Cancelled.'));
          return accepted;
        }
        for (;;) {
          const value = await wait('text', `${title} (y/N)`);
          if (/^(y|yes)$/i.test(value)) return true;
          if (!value || /^(n|no)$/i.test(value)) return false;
          output(t('请输入 y 或 n。', 'Enter y or n.'));
        }
      },
      choose: async (title, choices) => {
        output(title);
        output(
          choices.map((label, index) => `  ${index + 1}. ${label}`).join('\n'),
        );
        for (;;) {
          const value = await wait(
            'text',
            `${t('请选择', 'Choice')} (1–${choices.length})`,
          );
          if (
            /^\d+$/.test(value) &&
            Number(value) >= 1 &&
            Number(value) <= choices.length
          )
            return Number(value) - 1;
          output(t('请输入列表中的编号。', 'Enter a number from the list.'));
        }
      },
      directory: async () => {
        if (graphical) setPreparing(true);
        enableWakeLock();
        return (
          directory.current ??
          (await wait(
            'directory',
            t(
              '请在侧栏选择存放镜像的本地目录。',
              'Choose a local image directory in the sidebar.',
            ),
          ))
        );
      },
      device: async () => {
        if (!usb.device?.opened)
          await wait(
            'device',
            t(
              '请在侧栏连接目标开发板。',
              'Connect the target board in the sidebar.',
            ),
          );
        usb.acceptSelection = false;
        usb.changed();
      },
      progress: (value) => {
        if (
          !signal.aborted &&
          (!value ||
            !value.bytes ||
            value.bytes === value.total ||
            Date.now() - lastProgress > 120)
        ) {
          setTransfer(value);
          lastProgress = Date.now();
        }
      },
      flashing: () => {
        enableWakeLock();
        session.current.writing = true;
        update();
      },
      localFile: async (spec, mirrors) =>
        await wait(
          'file',
          mirrors.length
            ? t(
                `请用侧栏的镜像链接下载 ${spec.name}，然后选择本地文件继续。`,
                `Download ${spec.name} using the mirror link in the sidebar, then select the local file to continue.`,
              )
            : t(
                `请选择本地文件 ${spec.name} 继续。`,
                `Select the local file ${spec.name} to continue.`,
              ),
          { spec, mirrors },
        ),
      selectDisk: async (slot) => {
        const host = desktopDisks();
        if (!host)
          throw Error(t('没有写盘宿主。', 'No disk host is available.'));
        for (;;) {
          let disks = [];
          let error = '';
          try {
            disks = await host.listDisks();
            if (!Array.isArray(disks)) throw Error('Invalid disk list');
          } catch (problem) {
            signal.throwIfAborted();
            error = problem.message || String(problem);
            trace(`Disk list: ${error}`);
          }
          const target = await wait(
            'disk',
            t('选择目标磁盘', 'Select the target disk'),
            { slot, disks, error },
          );
          if (target?.refresh) continue;
          if (!target) return null;
          setDiskTargets((previous) => ({ ...previous, [slot]: target }));
          return target;
        }
      },
    };
    if (graphical) {
      ui.selectSystem = async (catalog, vendors) => {
        signal.throwIfAborted();
        setCatalog({ catalog, vendors });
        const image = selectedImage.current ?? (await wait('system', ''));
        activePanel = 'prepare';
        return image;
      };
      ui.preparePackages = (options) => {
        signal.throwIfAborted();
        setPackageOptions(options);
        return wait('packages', '');
      };
      ui.review = (items) => {
        signal.throwIfAborted();
        activePanel = 'flash';
        setSteps(items);
      };
    }
    const execute = () =>
      provision({ runtime, usb, ui, signal, locale: zh ? 'zh_CN' : 'en_US' });
    const start = async (previous) => {
      await previous;
      signal.throwIfAborted();
      if (!navigator.locks) return execute();
      return navigator.locks.request(
        'ruyi-device-provision',
        { ifAvailable: true },
        (lock) => {
          signal.throwIfAborted();
          if (!lock)
            throw Error(
              t(
                '另一个页面已打开刷写向导。请关闭它后重试。',
                'Another tab is running the provisioner. Close it and retry.',
              ),
            );
          return execute();
        },
      );
    };
    let closing;
    const closeUsb = () => (closing ??= usb.dispose());
    previousRun.current = start(previousRun.current)
      .catch((error) => {
        trace(`ERROR: ${error.message ?? error}`);
        output(`${t('已停止', 'Stopped')}: ${error.message ?? error}`);
      })
      .finally(async () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        await releaseWakeLock();
        runtime.dispose();
        await closeUsb();
        if (!signal.aborted) {
          setComplete(true);
          setPrompt(null);
          setTransfer(null);
        }
      });
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controller.abort();
      void releaseWakeLock();
      pending.current?.reject(Error('Session closed'));
      pending.current = null;
      void closeUsb();
    };
  }, [run, base, zh, graphical]);
  async function copyTrace() {
    try {
      await navigator.clipboard.writeText(traceText);
      setCopyStatus('copied');
    } catch {
      if (!traceView.current) return;
      const range = document.createRange();
      range.selectNodeContents(traceView.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCopyStatus('manual');
    }
  }
  function toggleDebugLog() {
    const next = !debugRef.current;
    debugRef.current = next;
    setDebugEnabled(next);
    if (session.current?.usb) session.current.usb.debugEnabled = next;
    if (next) {
      const envSummary = `ua=${navigator.userAgent} | usb=${Boolean(navigator.usb)} | dirPicker=${Boolean(window.showDirectoryPicker)} | filePicker=${Boolean(window.showOpenFilePicker)} | opfs=${Boolean(navigator.storage?.getDirectory)} | wakeLock=${Boolean(navigator.wakeLock?.request)}`;
      session.current?.debugTrace('Debug logging enabled');
      session.current?.debugTrace(`Env: ${envSummary}`);
    } else {
      session.current?.trace('[DBG] Debug logging disabled');
      globalThis.console?.log?.('[provision] Debug logging disabled');
    }
  }
  const report = (error, message) => {
    const detail = `${error?.name ?? 'Error'}: ${error?.message ?? String(error)}`;
    session.current?.debugTrace(`${message} ${detail}`, error);
    if (error.name !== 'AbortError' && error.name !== 'NotFoundError') {
      setIssue(`${message} ${error.message ?? String(error)}`);
    }
  };
  const expectedFile = prompt?.kind === 'file' ? prompt.spec.name : '';
  const extension = expectedFile.match(/\.[a-z0-9_+-]{1,15}$/i)?.[0];
  function acceptImage(file) {
    if (!file || pending.current?.kind !== 'file') return;
    if (file.name !== expectedFile) {
      setIssue(
        translate(
          {
            id: 'tryruyi.device.fileNameMismatch',
            message: '所选文件是 {selected}。请选择 {expected}。',
          },
          { selected: file.name, expected: expectedFile },
        ),
      );
      return;
    }
    setIssue('');
    settle(file);
  }
  async function selectImage() {
    session.current?.debugTrace(
      `selectImage: expected=${expectedFile} ext=${extension ?? 'none'} picker=${Boolean(window.showOpenFilePicker)}`,
    );
    if (!window.showOpenFilePicker || !extension) {
      filePicker.current?.click();
      return;
    }
    const request = pending.current;
    try {
      const [handle] = await window.showOpenFilePicker({
        id: 'ruyi-image-files',
        startIn: 'downloads',
        excludeAcceptAllOption: true,
        types: [
          {
            description: expectedFile,
            accept: { 'application/octet-stream': [extension] },
          },
        ],
      });
      const file = await handle.getFile();
      session.current?.debugTrace(
        `selectImage picked: name=${file.name} size=${file.size} type=${file.type || 'none'}`,
      );
      if (pending.current === request) acceptImage(file);
    } catch (error) {
      if (pending.current === request)
        report(
          error,
          translate({
            id: 'tryruyi.device.filePickerError',
            message: '无法打开镜像文件。',
          }),
        );
    }
  }
  async function selectDirectory() {
    if (pickingDirectory) return;
    setPickingDirectory(true);
    session.current?.debugTrace('selectDirectory: start');
    try {
      const selected = await window.showDirectoryPicker({
        mode: 'readwrite',
        id: 'ruyi-images',
      });
      session.current?.debugTrace(
        `selectDirectory picked: name=${selected.name} kind=${selected.kind}`,
      );
      directory.current = selected;
      setDirectoryName(selected.name);
      setIssue('');
      if (pending.current?.kind === 'directory') settle(selected);
    } catch (error) {
      report(
        error,
        translate({
          id: 'tryruyi.device.directoryError',
          message: '无法打开镜像目录。',
        }),
      );
    } finally {
      setPickingDirectory(false);
    }
  }
  async function connect() {
    const usb = session.current?.usb;
    if (!usb) return;
    session.current?.debugTrace(
      `connect: click (acceptSelection=${usb.acceptSelection}, selecting=${usb.selecting})`,
    );
    try {
      await usb.select();
      setIssue('');
      if (usb.device?.opened && pending.current?.kind === 'device')
        settle(usb.device);
    } catch (error) {
      report(
        error,
        translate({
          id: 'tryruyi.device.connectionError',
          message: '无法连接开发板。',
        }),
      );
    }
  }
  async function chooseTargetDisk(disk) {
    if (prompt?.kind !== 'disk' || pickingDisk) return;
    const { slot } = prompt;
    setPickingDisk(true);
    setIssue('');
    try {
      const target = await desktopDisks().chooseDisk(slot, disk.id);
      if (!target) throw Error('The selected disk is no longer available');
      settle(target);
    } catch (error) {
      report(
        error,
        translate({
          id: 'tryruyi.device.diskSelectError',
          message: '无法选择目标磁盘。',
        }),
      );
    } finally {
      setPickingDisk(false);
    }
  }
  const usb = session.current?.usb,
    online = Boolean(usb?.device?.opened);
  return (
    <>
      <header className={styles.header}>
        <h1>{graphical ? 'Ruyi Imager' : 'ruyi device provision'}</h1>
        <p>
          {translate({
            id: 'tryruyi.device.description',
            message: '选择开发板和系统镜像，通过 USB 安装到设备。',
          })}
        </p>
      </header>
      <div className={styles.grid}>
        {graphical ? (
          <ImagerPanel
            prompt={prompt}
            catalog={catalog}
            hasImage={Boolean(selectedImage.current)}
            preparing={preparing}
            packageOptions={packageOptions}
            steps={steps}
            panelStatus={panelStatus}
            complete={complete}
            writing={session.current?.writing}
            restart={() => {
              selectedImage.current = null;
              setPackageOptions(null);
              setCatalog(null);
              setRun((value) => value + 1);
            }}
            settle={settle}
            selectSystem={selectSystem}
          />
        ) : (
          <section
            className={styles.console}
            aria-label={translate({
              id: 'tryruyi.device.terminalLabel',
              message: '交互终端',
            })}
          >
            <div className={styles.bar}>
              <span>
                <Terminal size={17} />{' '}
                {translate({ id: 'tryruyi.device.terminal', message: '终端' })}
              </span>
              <button
                onClick={() => setRun((value) => value + 1)}
                disabled={!complete && session.current?.writing}
              >
                <RotateCcw size={14} />
                {translate({
                  id: 'tryruyi.device.restart',
                  message: '重新开始',
                })}
              </button>
            </div>
            <div
              ref={scroll}
              className={styles.output}
              role="log"
              lang={zh ? 'zh-Hans' : 'en'}
              aria-live="polite"
            >
              {lines.map((line, index) => (
                <div key={index}>{line}</div>
              ))}
              {prompt && <div className={styles.current}>{prompt.title}</div>}
            </div>
            <form
              className={styles.command}
              onSubmit={(event) => {
                event.preventDefault();
                if (prompt?.kind === 'text') {
                  log(`${prompt.title} ${answer}`);
                  settle(answer.trim());
                }
              }}
            >
              <span aria-hidden="true">❯</span>
              <input
                ref={input}
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                disabled={prompt?.kind !== 'text'}
                aria-label={translate({
                  id: 'tryruyi.device.terminalInput',
                  message: '终端输入',
                })}
                autoComplete="off"
                spellCheck="false"
              />
              <button disabled={prompt?.kind !== 'text'}>
                {translate({ id: 'tryruyi.device.enter', message: '输入' })} ↵
              </button>
            </form>
          </section>
        )}
        <aside className={styles.aside}>
          {diskRequired && (
            <section>
              <h2>
                <HardDrive size={20} />{' '}
                {translate({
                  id: 'tryruyi.device.diskTitle',
                  message: '目标磁盘',
                })}
              </h2>
              {Object.entries(diskTargets).map(([slot, target]) => (
                <div className={styles.status} key={slot}>
                  <i data-online="true" />
                  {target.label}
                </div>
              ))}
              {prompt?.kind === 'disk' && (
                <>
                  <p>
                    {translate({
                      id: 'tryruyi.device.diskSelect',
                      message: '选择要写入的磁盘',
                    })}
                    {prompt.slot === 'disk' ? '' : ` · ${prompt.slot}`}
                  </p>
                  {prompt.error ? (
                    <p className={styles.error} role="alert">
                      {prompt.error}
                    </p>
                  ) : prompt.disks.length ? (
                    <div className={styles.diskList}>
                      {prompt.disks.map((disk) => (
                        <Button
                          key={disk.id}
                          variant="secondary"
                          size="sm"
                          disabled={pickingDisk}
                          onClick={() => chooseTargetDisk(disk)}
                        >
                          {disk.label}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <p>
                      {translate({
                        id: 'tryruyi.device.diskEmpty',
                        message: '未检测到可移动磁盘或 SD 读卡器。',
                      })}
                    </p>
                  )}
                  <div className={styles.diskActions}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={pickingDisk}
                      onClick={() => {
                        setIssue('');
                        settle({ refresh: true });
                      }}
                    >
                      {translate({
                        id: 'tryruyi.device.diskRefresh',
                        message: '刷新',
                      })}
                    </Button>
                  </div>
                </>
              )}
              {!prompt && !Object.keys(diskTargets).length && (
                <p>
                  {translate({
                    id: 'tryruyi.device.diskWaiting',
                    message: '镜像准备完成后可选择目标磁盘。',
                  })}
                </p>
              )}
            </section>
          )}
          {fastbootRequired && (
            <section>
              <h2>
                <Usb size={20} /> Fastboot
              </h2>
              <div className={styles.status}>
                <i data-online={online} />
                {!navigator.usb
                  ? translate({
                      id: 'tryruyi.device.usbUnavailable',
                      message: '浏览器不支持 WebUSB',
                    })
                  : online
                    ? usb.label
                    : usb?.lastDevice
                      ? translate({
                          id: 'tryruyi.device.reconnecting',
                          message:
                            '等待设备重新连接。重启后 USB 名称或 ID 可能变化。若未自动重连，请点击“连接开发板”，选择这块板新出现的设备。',
                        })
                      : translate({
                          id: 'tryruyi.device.disconnected',
                          message: '未连接开发板',
                        })}
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={
                  !navigator.usb ||
                  complete ||
                  !usb?.acceptSelection ||
                  usb?.selecting
                }
                onClick={connect}
              >
                {translate({
                  id: 'tryruyi.device.connect',
                  message: '连接开发板',
                })}
              </Button>
            </section>
          )}
          <section>
            <h2>
              <FolderOpen size={20} />
              {translate({
                id: 'tryruyi.device.directory',
                message: '镜像目录',
              })}
            </h2>
            <p>
              {directoryName
                ? `${directoryName}/RuyiImages/`
                : translate({
                    id: 'tryruyi.device.directoryHint',
                    message: '选择本机目录保存下载包和解包后的分区文件。',
                  })}
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={
                pickingDirectory ||
                !window.showDirectoryPicker ||
                (Boolean(directoryName) &&
                  !complete &&
                  prompt?.kind !== 'directory')
              }
              onClick={selectDirectory}
            >
              {translate({
                id: 'tryruyi.device.chooseDirectory',
                message: '选择目录',
              })}
            </Button>
          </section>
          {transfer && (
            <section>
              <h2>
                <Download size={20} />
                {phaseLabel(transfer.phase)}
              </h2>
              <p>{transfer.name}</p>
              <progress
                max={transfer.percent === undefined ? transfer.total : 100}
                value={transfer.percent ?? (transfer.bytes || undefined)}
                aria-label={phaseLabel(transfer.phase)}
              />
              <small>
                {transfer.percent === undefined
                  ? formatBytes(transfer.total)
                  : `${transfer.percent}%`}
              </small>
            </section>
          )}
          {prompt?.kind === 'file' && (
            <section>
              <h2>
                {translate({
                  id: 'tryruyi.device.imageFile',
                  message: '选择镜像文件',
                })}
              </h2>
              <p>{prompt.spec.name}</p>
              {prompt.mirrors.map((url) => (
                <a
                  className={styles.downloadLink}
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {translate(
                    {
                      id: 'tryruyi.device.downloadFrom',
                      message: '从 {host} 下载',
                    },
                    { host: new URL(url).hostname },
                  )}
                </a>
              ))}
              <Button variant="secondary" size="sm" onClick={selectImage}>
                {translate({
                  id: 'tryruyi.device.chooseFile',
                  message: '选择本地文件',
                })}
              </Button>
              <input
                ref={filePicker}
                hidden
                type="file"
                accept={extension}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (file) {
                    session.current?.debugTrace(
                      `selectImage(input) picked: name=${file.name} size=${file.size} type=${file.type || 'none'}`,
                    );
                  }
                  acceptImage(file);
                }}
              />
            </section>
          )}
          {issue && (
            <p role="alert" className={styles.error}>
              {issue}
            </p>
          )}
          <details
            className={styles.traceCard}
            onToggle={(event) => setTraceOpen(event.currentTarget.open)}
          >
            <summary>
              {translate({
                id: 'tryruyi.device.flashLog',
                message: '刷写日志',
              })}
            </summary>
            {traceOpen && (
              <>
                <div className={styles.traceActions}>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!traceText}
                    onClick={copyTrace}
                  >
                    {translate({
                      id: 'tryruyi.device.copyLog',
                      message: '复制日志',
                    })}
                  </Button>
                  {graphical && (
                    <Button
                      variant={debugEnabled ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={toggleDebugLog}
                    >
                      {debugEnabled
                        ? translate({
                            id: 'tryruyi.device.disableDebugLog',
                            message: '关闭调试',
                          })
                        : translate({
                            id: 'tryruyi.device.enableDebugLog',
                            message: '开启调试',
                          })}
                    </Button>
                  )}
                  <span role="status">
                    {copyStatus === 'copied' &&
                      translate({
                        id: 'tryruyi.device.copiedLog',
                        message: '已复制',
                      })}
                    {copyStatus === 'manual' &&
                      translate({
                        id: 'tryruyi.device.copyLogManually',
                        message: '请手动复制已选中的日志。',
                      })}
                  </span>
                </div>
                <pre
                  ref={traceView}
                  tabIndex={0}
                  onScroll={(event) => {
                    const view = event.currentTarget;
                    followTrace.current =
                      view.scrollHeight - view.scrollTop - view.clientHeight <
                      4;
                  }}
                >
                  {traceText}
                </pre>
              </>
            )}
          </details>
        </aside>
      </div>
    </>
  );
}
