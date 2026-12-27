import '@testing-library/jest-dom/vitest';

// jsdom's URL.createObjectURL depends on internal Blob implementation details
// that changed in jsdom 30+ and throws "Cannot read properties of undefined
// (reading '_buffer')". Real browsers always provide a working implementation,
// so stub it for the jsdom test environment.
let objectUrlCounter = 0;
Object.defineProperty(URL, 'createObjectURL', {
  value: (blob: Blob) => {
    void blob;
    objectUrlCounter += 1;
    return `blob:mock-object-url-${objectUrlCounter}`;
  },
  writable: true,
  configurable: true,
});
Object.defineProperty(URL, 'revokeObjectURL', {
  value: () => undefined,
  writable: true,
  configurable: true,
});

// Prevent jsdom navigation errors from anchor clicks in export tests
const originalClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function click(this: HTMLAnchorElement) {
  if (this.href?.startsWith('blob:')) {
    return;
  }
  return originalClick.call(this);
};

if (!Blob.prototype.text) {
  Object.defineProperty(Blob.prototype, 'text', {
    value: function text(this: Blob): Promise<string> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(this);
      });
    },
    writable: true,
    configurable: true,
  });
}
