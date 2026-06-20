import { pdfjsWorker } from 'pdfjs-dist/build/pdf.worker.entry';

export default new Worker(new URL('pdfjs-dist/build/pdf.worker.js', import.meta.url), {
  type: 'module',
});
