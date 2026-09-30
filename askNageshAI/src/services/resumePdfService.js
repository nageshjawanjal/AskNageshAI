import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

const RESUME_WIDTH_PX = 794;
const RESUME_MIN_HEIGHT_PX = 1123;

/*
 * Hidden ATS text stream.
 *
 * The visible resume remains the image layer.
 * ATS text is deliberately rendered as a tiny, nearly invisible
 * single-column stream so PDF parsers cannot infer the visual
 * two-column layout from coordinates.
 */
const ATS_TEXT_FONT_SIZE_PT = 6;
const ATS_TEXT_LINE_HEIGHT_PT = 7;

function nextFrame() {
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

function cleanText(value = '') {
  return String(value)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Collect text from a specific DOM root.
 *
 * Text is extracted line-by-line from the rendered DOM.
 * Coordinates are retained only so we can preserve page ownership
 * where useful. The final ATS stream does NOT use these coordinates.
 */
function collectRootText(root) {
  if (!root) return [];

  const items = [];

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT
  );

  let node;

  while ((node = walker.nextNode())) {
    const rawText = node.textContent || '';

    if (!rawText.trim()) continue;

    const parent = node.parentElement;

    if (!parent) continue;

    if (
      parent.closest('[aria-hidden="true"]') ||
      parent.closest('script') ||
      parent.closest('style')
    ) {
      continue;
    }

    const computedStyle =
      window.getComputedStyle(parent);

    const lines = new Map();

    for (
      let index = 0;
      index < rawText.length;
      index += 1
    ) {
      const range = document.createRange();

      range.setStart(node, index);
      range.setEnd(node, index + 1);

      const rect =
        range.getBoundingClientRect();

      if (!rect.width || !rect.height) continue;

      const lineKey =
        Math.round(rect.top * 10) / 10;

      if (!lines.has(lineKey)) {
        lines.set(lineKey, {
          text: '',
          top: rect.top,
          height: rect.height,
        });
      }

      lines.get(lineKey).text += rawText[index];
    }

    lines.forEach(line => {
      const text = cleanText(line.text);

      if (!text) return;

      items.push({
        text,
        top: line.top,
        height: line.height,
        fontSize:
          parseFloat(computedStyle.fontSize) || 10,
        fontWeight:
          computedStyle.fontWeight || '400',
      });
    });
  }

  return items;
}

/**
 * Build a deliberate ATS reading order.
 *
 * IMPORTANT:
 * This order is independent of the visual two-column layout.
 */
function collectTextLayer(resumeElement) {
  const result = [];

  const addRoot = selector => {
    const root =
      resumeElement.querySelector(selector);

    if (!root) return;

    result.push(
      ...collectRootText(root)
    );
  };

  /*
   * 1. Header
   */
  addRoot('.resume-header');

  /*
   * 2. Contact
   */
  const sidebarSections =
    Array.from(
      resumeElement.querySelectorAll(
        '.resume-sidebar .resume-section'
      )
    );

  const findSidebarSection = title =>
    sidebarSections.find(section =>
      section
        .querySelector('h2')
        ?.textContent
        ?.trim()
        .toUpperCase() === title
    );

  const contact =
    findSidebarSection('CONTACT');

  if (contact) {
    result.push(
      ...collectRootText(contact)
    );
  }

  /*
   * 3. Main sections:
   *    Profile
   *    Work Experience
   *    AI Application Development
   *    Education
   */
  const mainSections =
    Array.from(
      resumeElement.querySelectorAll(
        '.resume-main .resume-section--main'
      )
    );

  mainSections.forEach(section => {
    result.push(
      ...collectRootText(section)
    );
  });

  /*
   * 4. Technical Skills
   */
  const technicalSkills =
    findSidebarSection('TECHNICAL SKILLS');

  if (technicalSkills) {
    result.push(
      ...collectRootText(technicalSkills)
    );
  }

  /*
   * 5. Languages
   */
  const languages =
    findSidebarSection('LANGUAGES');

  if (languages) {
    result.push(
      ...collectRootText(languages)
    );
  }

  return result;
}

/**
 * Add the ATS text as a deliberate single-column stream.
 *
 * The stream is placed on page 1 only.
 *
 * This is intentional:
 * - the visible resume remains unchanged on all pages
 * - ATS receives one continuous logical text stream
 * - physical two-column coordinates cannot interfere with parsing
 */
function createTextLayer({
  pdf,
  textItems,
}) {
  if (!textItems.length) return;

  const normalizedItems = [];

  textItems.forEach(item => {
    const previous =
      normalizedItems[normalizedItems.length - 1];

    if (
      previous &&
      previous.text === item.text
    ) {
      return;
    }

    normalizedItems.push(item);
  });

  pdf.setFont('helvetica', 'normal');
  /*
   * Use normal selectable PDF text.
   * Place it on the white resume content area so it does
   * not appear over the dark sidebar.
   */
  pdf.setFontSize(1);
  pdf.setTextColor(255, 255, 255);

  const pageCount = pdf.getNumberOfPages();

  /*
   * Use only the pages that already exist.
   * Never add a page from the ATS text layer.
   */
  const pageWidth = A4_WIDTH_MM;
  const pageHeight = A4_HEIGHT_MM;

  /*
   * Keep ATS text entirely inside the white/main resume area.
   * The sidebar occupies roughly the first 65mm of the page.
   */
  const marginX = 70;
  const marginY = 3;
  const columnGap = 3;

  const columnWidth =
    (pageWidth - marginX - 4 - columnGap) / 2;

  /*
   * Build the complete logical text stream first.
   * This preserves the ATS ordering already established
   * by the text-item collection logic.
   */
  const logicalLines = [];

  normalizedItems.forEach(item => {
    const wrapped = pdf.splitTextToSize(
      item.text,
      columnWidth
    );

    wrapped.forEach(line => {
      logicalLines.push(line);
    });
  });

  /*
   * Distribute the logical stream across the existing pages:
   *
   * Page 1 -> left column -> right column
   * Page 2 -> left column -> right column
   *
   * No new pages are created.
   */
  const columnsPerPage = 2;
  const totalColumns =
    pageCount * columnsPerPage;

  const linesPerColumn = Math.ceil(
    logicalLines.length / totalColumns
  );

  for (
    let columnIndex = 0;
    columnIndex < totalColumns;
    columnIndex += 1
  ) {
    const pageNumber =
      Math.floor(
        columnIndex / columnsPerPage
      ) + 1;

    if (pageNumber > pageCount) {
      break;
    }

    pdf.setPage(pageNumber);

    const columnOnPage =
      columnIndex % columnsPerPage;

    const x =
      columnOnPage === 0
        ? marginX
        : marginX +
          columnWidth +
          columnGap;

    const startIndex =
      columnIndex * linesPerColumn;

    const endIndex = Math.min(
      startIndex + linesPerColumn,
      logicalLines.length
    );

    let y = marginY;

    for (
      let lineIndex = startIndex;
      lineIndex < endIndex;
      lineIndex += 1
    ) {
      if (
        y >
        pageHeight - marginY
      ) {
        break;
      }

      pdf.text(
        logicalLines[lineIndex],
        x,
        y
      );

      y +=
        ATS_TEXT_LINE_HEIGHT_PT *
        0.352778;
    }
  }

}

export async function downloadResumePdf(
  resumeElement,
  filename = 'Nagesh-Jaunjal-Resume.pdf'
) {
  if (!resumeElement) {
    throw new Error(
      'Resume element not found.'
    );
  }

  const original = {
    width: resumeElement.style.width,
    minWidth: resumeElement.style.minWidth,
    maxWidth: resumeElement.style.maxWidth,
    height: resumeElement.style.height,
    minHeight: resumeElement.style.minHeight,
    transform: resumeElement.style.transform,
    transformOrigin:
      resumeElement.style.transformOrigin,
    margin: resumeElement.style.margin,
    boxShadow:
      resumeElement.style.boxShadow,
  };

  try {
    /*
     * Preserve established A4 browser geometry.
     */
    resumeElement.style.width =
      `${RESUME_WIDTH_PX}px`;

    resumeElement.style.minWidth =
      `${RESUME_WIDTH_PX}px`;

    resumeElement.style.maxWidth =
      `${RESUME_WIDTH_PX}px`;

    resumeElement.style.height =
      'auto';

    resumeElement.style.minHeight =
      `${RESUME_MIN_HEIGHT_PX}px`;

    resumeElement.style.transform =
      'none';

    resumeElement.style.transformOrigin =
      'top left';

    resumeElement.style.margin = '0';

    resumeElement.style.boxShadow =
      'none';

    await nextFrame();

    /*
     * Existing visual capture.
     * DO NOT CHANGE.
     */
    const canvas =
      await html2canvas(
        resumeElement,
        {
          backgroundColor: '#ffffff',
          scale: Math.min(
            2,
            window.devicePixelRatio || 1.5
          ),
          useCORS: true,
          allowTaint: false,
          logging: false,
          imageTimeout: 15000,
        }
      );

    if (
      !canvas.width ||
      !canvas.height
    ) {
      throw new Error(
        'Unable to capture resume content.'
      );
    }

    /*
     * Capture logical text BEFORE restoring the
     * browser geometry.
     */
    const textItems =
      collectTextLayer(
        resumeElement
      );

    /*
     * Existing A4 page calculation.
     */
    const pagePixelHeight =
      Math.floor(
        canvas.width *
          (A4_HEIGHT_MM /
            A4_WIDTH_MM)
      );

    const pdf =
      new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

    let offsetY = 0;
    let pageIndex = 0;

    while (
      offsetY <
      canvas.height
    ) {
      const sliceHeight =
        Math.min(
          pagePixelHeight,
          canvas.height -
            offsetY
        );

      const pageCanvas =
        document.createElement(
          'canvas'
        );

      pageCanvas.width =
        canvas.width;

      pageCanvas.height =
        sliceHeight;

      const context =
        pageCanvas.getContext(
          '2d'
        );

      if (!context) {
        throw new Error(
          'Unable to prepare PDF page.'
        );
      }

      context.fillStyle =
        '#ffffff';

      context.fillRect(
        0,
        0,
        pageCanvas.width,
        pageCanvas.height
      );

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

      const imageData =
        pageCanvas.toDataURL(
          'image/jpeg',
          0.94
        );

      if (pageIndex > 0) {
        pdf.addPage(
          'a4',
          'portrait'
        );
      }

      /*
       * Existing visual image layer.
       * This is intentionally unchanged.
       */
      pdf.addImage(
        imageData,
        'JPEG',
        0,
        0,
        A4_WIDTH_MM,
        (sliceHeight /
          canvas.width) *
          A4_WIDTH_MM,
        undefined,
        'FAST'
      );

      offsetY +=
        sliceHeight;

      pageIndex += 1;
    }

    pdf.setPage(1);

    createTextLayer({
      pdf,
      textItems,
    });

    pdf.save(filename);
  } finally {
    /*
     * Restore browser preview exactly.
     */
    resumeElement.style.width =
      original.width;

    resumeElement.style.minWidth =
      original.minWidth;

    resumeElement.style.maxWidth =
      original.maxWidth;

    resumeElement.style.height =
      original.height;

    resumeElement.style.minHeight =
      original.minHeight;

    resumeElement.style.transform =
      original.transform;

    resumeElement.style.transformOrigin =
      original.transformOrigin;

    resumeElement.style.margin =
      original.margin;

    resumeElement.style.boxShadow =
      original.boxShadow;
  }
}
