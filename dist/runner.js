// Each run gets a fresh interpreter. Terminating its worker also stops tight Python loops.
window.startPython = function startPython(code, stdin, onOutput, onFinish) {
  let worker;
  let finished = false;
  function finish(error) {
    if (finished) return;
    finished = true;
    worker?.terminate();
    onFinish(error);
  }
  try {
    worker = new Worker(new URL('python-worker.js', document.baseURI));
    worker.onmessage = ({ data }) => {
      if (data.type === 'output') onOutput(data.text);
      if (data.type === 'done') finish(data.error);
    };
    worker.onerror = event => {
      event.preventDefault();
      finish(event.message || 'Python could not start.');
    };
    worker.postMessage({ code, stdin });
  } catch (error) {
    queueMicrotask(() => finish(error.message));
  }
  return () => finish('Stopped');
};
