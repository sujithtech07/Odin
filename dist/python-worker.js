self.onmessage = async ({ data }) => {
  let output = '';
  let length = 0;
  let scheduled = false;
  function flush() {
    if (output) self.postMessage({ type: 'output', text: output });
    output = '';
    scheduled = false;
  }
  function write(text) {
    length += text.length;
    if (length > 100000) throw new Error('Output exceeded 100,000 characters.');
    output += text;
    if (!scheduled) {
      scheduled = true;
      setTimeout(flush, 0);
    }
  }
  try {
    const directory = new URL('./python/', self.location.href).href;
    importScripts(directory + 'pyodide.js');
    const python = await loadPyodide({ indexURL: directory });
    const input = new TextEncoder().encode(data.stdin.replace(/\r\n?/g, '\n'));
    let offset = 0;
    python.setStdin({ read(buffer) {
      const count = Math.min(buffer.length, input.length - offset);
      buffer.set(input.subarray(offset, offset + count));
      offset += count;
      return count;
    } });
    function stream() {
      const decoder = new TextDecoder();
      return { write(buffer) {
        write(decoder.decode(buffer, { stream: true }));
        return buffer.length;
      } };
    }
    python.setStdout(stream());
    python.setStderr(stream());
    const result = await python.runPythonAsync(data.code, { filename: 'practice.py' });
    if (result?.destroy) result.destroy();
    python.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()');
    flush();
    self.postMessage({ type: 'done', error: null });
  } catch (error) {
    flush();
    self.postMessage({ type: 'done', error: String(error.message || error) });
  }
};
