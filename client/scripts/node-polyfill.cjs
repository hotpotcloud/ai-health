// Node 22 compatibility shims required by vite-plugin-taro.
// Loaded via NODE_OPTIONS=--require in dev/build scripts.
if (typeof RegExp.escape !== 'function') {
  RegExp.escape = function (s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };
}

// Triggered by the mini-native-component plugin on Node 22.
if (typeof Error.isError !== 'function') {
  Error.isError = function (value) {
    return Object.prototype.toString.call(value) === '[object Error]';
  };
}
