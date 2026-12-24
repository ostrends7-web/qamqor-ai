class Frame extends AudioWorkletProcessor {
  constructor() {
    super();
    this.samples = new Float32Array(15600);
    this.n = 0;
  }
  process(input) {
    const samples = input[0]?.[0];
    if (samples)
      for (const a of samples) {
        this.samples[this.n++] = a;
        if (this.n === this.samples.length) {
          this.port.postMessage(this.samples);
          this.n = 0;
        }
      }
    return true;
  }
}
registerProcessor("qamqor-input", Frame);
