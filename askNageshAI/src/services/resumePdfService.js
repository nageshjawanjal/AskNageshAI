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

/**
 * Collect text from a specific DOM root.
 *
 * Text is extracted line-by-line from the rendered DOM.
 * Coordinates are retained so the PDF text layer can be mapped
 * directly over the corresponding visible text.
 */
function cleanResumeText(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/^[•▪◦●]\s*/, "")
    .replace(/^[-*]\s+/, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseCssRgb(value) {
  if (!value) return null;

  const match = value.match(/rgba?\(([^)]+)\)/i);
  if (!match) return null;

  const parts = match[1].split(",").map((part) => Number.parseFloat(part.trim()));
  if (parts.length < 3) return null;

  const alpha = parts.length >= 4 ? parts[3] : 1;
  if (!Number.isFinite(alpha) || alpha < 0.98) return null;

  return [
    Math.max(0, Math.min(255, Math.round(parts[0]))),
    Math.max(0, Math.min(255, Math.round(parts[1]))),
    Math.max(0, Math.min(255, Math.round(parts[2]))),
  ];
}

function getEffectiveBackgroundColor(element) {
  let current = element;

  while (current) {
    const backgroundColor = parseCssRgb(
      window.getComputedStyle(current).backgroundColor
    );

    if (backgroundColor) {
      return backgroundColor;
    }

    current = current.parentElement;
  }

  return null;
}

function collectRootText(root) {
  if (!root) return [];

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement;

        if (!parent) {
          return NodeFilter.FILTER_REJECT;
        }

        const style = window.getComputedStyle(parent);

        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          Number.parseFloat(style.opacity || "1") === 0
        ) {
          return NodeFilter.FILTER_REJECT;
        }

        const text = node.textContent || "";

        if (!text.trim()) {
          return NodeFilter.FILTER_REJECT;
        }

        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );

  const items = [];
  let node;

  while ((node = walker.nextNode())) {
    const text = node.textContent || "";
    const parent = node.parentElement;

    if (!parent) continue;

    const style = window.getComputedStyle(parent);
    const fontSize = Number.parseFloat(style.fontSize) || 9;
    const fontWeight = Number.parseInt(style.fontWeight, 10) || 400;
    const backgroundColor = getEffectiveBackgroundColor(parent);

    const range = document.createRange();
    const lineMap = new Map();

    for (let index = 0; index < text.length; index += 1) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);

      const rect = range.getBoundingClientRect();

      if (!rect.width && !rect.height) continue;

      const topKey = Math.round(rect.top * 10) / 10;

      let line = lineMap.get(topKey);

      if (!line) {
        line = {
          text: "",
          top: rect.top,
          left: rect.left,
          right: rect.right,
          height: rect.height || fontSize,
        };

        lineMap.set(topKey, line);
      }

      line.text += text[index];
      line.left = Math.min(line.left, rect.left);
      line.right = Math.max(line.right, rect.right);
      line.height = Math.max(line.height, rect.height || fontSize);
    }

    lineMap.forEach((line) => {
      const cleaned = cleanResumeText(line.text);

      if (!cleaned) return;

      items.push({
        text: cleaned,
        top: line.top,
        left: line.left,
        width: Math.max(0, line.right - line.left),
        height: line.height,
        fontSize,
        fontWeight,
        backgroundColor,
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
function sampleCanvasBackgroundColor(canvas, resumeRect, item) {
  try {
    const context = canvas.getContext("2d", { willReadFrequently: true });

    if (!context || !canvas.width || !canvas.height) {
      return null;
    }

    const scaleX = canvas.width / resumeRect.width;
    const scaleY = canvas.height / resumeRect.height;

    const relativeLeft = item.left - resumeRect.left;
    const relativeTop = item.top - resumeRect.top;

    const points = [
      [relativeLeft - 5, relativeTop + item.height / 2],
      [relativeLeft + item.width + 5, relativeTop + item.height / 2],
      [relativeLeft + item.width / 2, relativeTop - 4],
      [relativeLeft + item.width / 2, relativeTop + item.height + 4],
    ];

    const colors = [];

    points.forEach(([x, y]) => {
      const pixelX = Math.round(x * scaleX);
      const pixelY = Math.round(y * scaleY);

      if (
        pixelX < 0 ||
        pixelY < 0 ||
        pixelX >= canvas.width ||
        pixelY >= canvas.height
      ) {
        return;
      }

      const data = context.getImageData(pixelX, pixelY, 1, 1).data;

      colors.push([data[0], data[1], data[2]]);
    });

    if (!colors.length) return null;

    const counts = new Map();

    colors.forEach((color) => {
      const key = color.map((value) => Math.round(value / 8)).join(",");
      counts.set(key, (counts.get(key) || 0) + 1);
    });

    let bestKey = null;
    let bestCount = -1;

    counts.forEach((count, key) => {
      if (count > bestCount) {
        bestCount = count;
        bestKey = key;
      }
    });

    if (!bestKey) return colors[0];

    return bestKey.split(",").map((value) => Number(value) * 8);
  } catch {
    return null;
  }
}

/**
 * Adds real selectable PDF text directly over the corresponding
 * visual text coordinates.
 *
 * The rasterized resume remains the source of truth for appearance.
 * This layer only provides selectable/searchable PDF text.
 */
function createTextLayer({ pdf, textItems, canvas, resumeElement }) {
  if (!pdf || !textItems?.length || !canvas || !resumeElement) {
    return;
  }

  const resumeRect = resumeElement.getBoundingClientRect();

  if (!resumeRect.width || !resumeRect.height) {
    return;
  }

  const scaleY = canvas.height / resumeRect.height;

  const pagePixelHeight =
    canvas.width * (A4_HEIGHT_MM / A4_WIDTH_MM);

  const pageCssHeight = pagePixelHeight / scaleY;

  const pdfXScale = A4_WIDTH_MM / resumeRect.width;
  const pdfYScale = A4_HEIGHT_MM / pageCssHeight;

  const pageCount = pdf.getNumberOfPages();

  const normalizedItems = [];
  const seen = new Set();

  textItems.forEach((item) => {
    if (!item?.text?.trim()) return;

    const key = [
      item.text,
      Math.round(item.left * 10),
      Math.round(item.top * 10),
    ].join("|");

    if (seen.has(key)) return;

    seen.add(key);
    normalizedItems.push(item);
  });

  const itemsByPage = Array.from(
    { length: pageCount },
    () => []
  );

  normalizedItems.forEach((item) => {
    const relativeTop = item.top - resumeRect.top;
    const relativeLeft = item.left - resumeRect.left;

    if (relativeTop < -2) return;

    let pageIndex = Math.floor(relativeTop / pageCssHeight);

    if (pageIndex < 0) {
      pageIndex = 0;
    }

    if (pageIndex >= pageCount) {
      pageIndex = pageCount - 1;
    }

    const pageTop = relativeTop - pageIndex * pageCssHeight;

    const fontSizePt = Math.max(
      1,
      Math.min(18, item.fontSize * 72 / 96)
    );

    itemsByPage[pageIndex].push({
      ...item,
      x: Math.max(0, relativeLeft * pdfXScale),
      y: Math.max(0, pageTop * pdfYScale),
      fontSizePt,
    });
  });

  /*
   * Important:
   * jsPDF resets graphics state when switching pages.
   * Therefore opacity MUST be applied after setPage()
   * for every individual page.
   */
  const invisibleTextState = new pdf.GState({
    opacity: 0,
  });

  const normalTextState = new pdf.GState({
    opacity: 1,
  });

  itemsByPage.forEach((items, pageIndex) => {
    if (!items.length) return;

    pdf.setPage(pageIndex + 1);

    // Apply invisible state AFTER switching to this page.
    pdf.setGState(invisibleTextState);

    items.forEach((item) => {
      const weight = item.fontWeight >= 600 ? "bold" : "normal";

      pdf.setFont("helvetica", weight);
      pdf.setFontSize(item.fontSizePt);

      pdf.text(item.text, item.x, item.y, {
        baseline: "top",
      });
    });

    // Restore normal graphics state for this page.
    pdf.setGState(normalTextState);
  });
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

    const textItems = collectTextLayer(resumeElement);

    pdf.setPage(1);

    createTextLayer({
      pdf,
      textItems,
      canvas,
      resumeElement,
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
