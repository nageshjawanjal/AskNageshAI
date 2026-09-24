import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

function nextFrame() {
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

export async function downloadResumePdf(
  resumeElement,
  filename = 'Nagesh-Jaunjal-Resume.pdf'
) {
  if (!resumeElement) {
    throw new Error('Resume element not found.');
  }

  const original = {
    width: resumeElement.style.width,
    minWidth: resumeElement.style.minWidth,
    maxWidth: resumeElement.style.maxWidth,
    height: resumeElement.style.height,
    minHeight: resumeElement.style.minHeight,
    transform: resumeElement.style.transform,
    transformOrigin: resumeElement.style.transformOrigin,
    margin: resumeElement.style.margin,
    boxShadow: resumeElement.style.boxShadow,
  };

  try {
    /*
     * Force the actual A4 desktop resume geometry even when the
     * download is triggered from an iPhone.
     */
    resumeElement.style.width = '794px';
    resumeElement.style.minWidth = '794px';
    resumeElement.style.maxWidth = '794px';
    resumeElement.style.height = 'auto';
    resumeElement.style.minHeight = '1123px';
    resumeElement.style.transform = 'none';
    resumeElement.style.transformOrigin = 'top left';
    resumeElement.style.margin = '0';
    resumeElement.style.boxShadow = 'none';

    await nextFrame();

    const canvas = await html2canvas(resumeElement, {
      backgroundColor: '#ffffff',
      scale: Math.min(2, window.devicePixelRatio || 1.5),
      useCORS: true,
      allowTaint: false,
      logging: false,
      imageTimeout: 15000,
    });

    if (!canvas.width || !canvas.height) {
      throw new Error('Unable to capture resume content.');
    }

    /*
     * Work entirely in A4 proportions.
     *
     * The canvas is sliced into exact A4-height pages instead of
     * allowing Safari/Chrome to decide where the pages should break.
     */
    const pagePixelHeight = Math.floor(
      canvas.width * (A4_HEIGHT_MM / A4_WIDTH_MM)
    );

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    let offsetY = 0;
    let pageIndex = 0;

    while (offsetY < canvas.height) {
      const sliceHeight = Math.min(
        pagePixelHeight,
        canvas.height - offsetY
      );

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;

      const context = pageCanvas.getContext('2d');

      if (!context) {
        throw new Error('Unable to prepare PDF page.');
      }

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      context.drawImage(
        canvas,
        0,
        offsetY,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight
      );

      const imageData = pageCanvas.toDataURL('image/jpeg', 0.94);

      const pageHeightMm =
        (sliceHeight / canvas.width) * A4_WIDTH_MM;

      if (pageIndex > 0) {
        pdf.addPage('a4', 'portrait');
      }

      pdf.addImage(
        imageData,
        'JPEG',
        0,
        0,
        A4_WIDTH_MM,
        pageHeightMm,
        undefined,
        'FAST'
      );

      offsetY += sliceHeight;
      pageIndex += 1;
    }

    pdf.save(filename);
  } finally {
    /*
     * Restore the normal responsive browser preview.
     */
    resumeElement.style.width = original.width;
    resumeElement.style.minWidth = original.minWidth;
    resumeElement.style.maxWidth = original.maxWidth;
    resumeElement.style.height = original.height;
    resumeElement.style.minHeight = original.minHeight;
    resumeElement.style.transform = original.transform;
    resumeElement.style.transformOrigin = original.transformOrigin;
    resumeElement.style.margin = original.margin;
    resumeElement.style.boxShadow = original.boxShadow;
  }
}
