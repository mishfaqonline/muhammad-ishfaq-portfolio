/**
 * CV download generator (standalone)
 * Generates a PDF CV from portfolio data and triggers download.
 */
(function () {
  function initCvDownload() {
    const btn = document.getElementById('download-cv-btn');
    if (!btn || btn.__cvBound) return;
    btn.__cvBound = true;

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const originalLabel = btn.querySelector('.btn-label')?.textContent || 'Download CV';
      const labelEl = btn.querySelector('.btn-label');
      const setLabel = (t) => { if (labelEl) labelEl.textContent = t; };
      btn.setAttribute('aria-busy', 'true');
      btn.classList.add('is-loading');
      setLabel('Generating CV...');

      try {
        await ensureJsPdf();
        const doc = buildCvPdf();
        doc.save('Muhammad-Ishfaq-CV.pdf');
        setLabel('Downloaded!');
        setTimeout(() => setLabel(originalLabel), 1800);
      } catch (err) {
        console.error('CV generation failed:', err);
        // Fallback to static file if present
        const fallback = btn.getAttribute('data-fallback-href') || 'assets/docs/Muhammad-Ishfaq-CV.txt';
        setLabel('Opening fallback...');
        window.location.href = fallback;
        setTimeout(() => setLabel(originalLabel), 1800);
      } finally {
        btn.removeAttribute('aria-busy');
        btn.classList.remove('is-loading');
      }
    });
  }

  function ensureJsPdf() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
    if (window.__jspdfLoadingPromise) return window.__jspdfLoadingPromise;
    window.__jspdfLoadingPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.async = true;
      script.onload = () => {
        if (window.jspdf && window.jspdf.jsPDF) resolve();
        else reject(new Error('jsPDF did not load'));
      };
      script.onerror = () => reject(new Error('Failed to load jsPDF'));
      document.head.appendChild(script);
    });
    return window.__jspdfLoadingPromise;
  }

  function buildCvPdf() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 36;
    const contentW = pageW - margin * 2;
    let y = margin;

    const colors = {
      ink: [28, 28, 30],
      muted: [85, 85, 90],
      accent: [42, 100, 150],
      line: [210, 210, 210],
      soft: [245, 246, 248]
    };

    const setColor = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const setDraw = (c) => doc.setDrawColor(c[0], c[1], c[2]);

    function ensureSpace(h) {
      if (y + h > pageH - margin) {
        doc.addPage();
        y = margin;
      }
    }

    function addWrapped(text, x, maxW, lineH, fontSize, fontStyle, color) {
      doc.setFont('helvetica', fontStyle || 'normal');
      doc.setFontSize(fontSize || 10);
      setColor(color || colors.ink);
      const lines = doc.splitTextToSize(text, maxW);
      lines.forEach((line) => {
        ensureSpace(lineH);
        doc.text(line, x, y);
        y += lineH;
      });
      return lines.length;
    }

    function sectionTitle(title) {
      ensureSpace(24);
      y += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      setColor(colors.accent);
      doc.text(title.toUpperCase(), margin, y);
      y += 5;
      setDraw(colors.line);
      doc.setLineWidth(0.8);
      doc.line(margin, y, pageW - margin, y);
      y += 11;
    }

    function bullet(text, indent) {
      const x = margin + (indent || 0);
      const bulletX = x;
      const textX = x + 10;
      const maxW = pageW - margin - textX;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.1);
      setColor(colors.ink);
      const lines = doc.splitTextToSize(text, maxW);
      ensureSpace(lines.length * 11.5 + 1);
      doc.text('\u2022', bulletX, y);
      lines.forEach((line, i) => {
        if (i > 0) { ensureSpace(11.5); }
        doc.text(line, textX, y);
        y += 11.5;
      });
      y += 0;
    }

    function roleBlock(role, org, meta, bullets) {
      ensureSpace(34);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      setColor(colors.ink);
      doc.text(role, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      setColor(colors.muted);
      const metaText = meta ? `  |  ${meta}` : '';
      const right = `${org}${metaText}`;
      const rightW = doc.getTextWidth(right);
      doc.text(right, pageW - margin - rightW, y);
      y += 13;
      (bullets || []).forEach((b) => bullet(b));
      y += 2;
    }

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    setColor(colors.ink);
    doc.text('MUHAMMAD ISHFAQ', margin, y);
    y += 20;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    setColor(colors.accent);
    doc.text('IT & Network Engineer | Web Developer | Technical SEO | Business Automation', margin, y);
    y += 14;

    doc.setFontSize(9.2);
    setColor(colors.muted);
    const siteUrl = (window.location && window.location.origin && window.location.origin !== 'null')
      ? (window.location.origin + (window.location.pathname && window.location.pathname !== '/' ? window.location.pathname.replace(/\/[^\/]*$/, '/') : '/'))
      : 'Portfolio URL';
    const contactLine = 'Peshawar, Khyber Pakhtunkhwa, Pakistan  |  m.ishfaq.online@gmail.com  |  +92-313-9158333 (WhatsApp)';
    addWrapped(contactLine, margin, contentW, 11, 8.8, 'normal', colors.muted);
    y += 2;
    const linksLine = 'Portfolio: ' + siteUrl + '  |  Biozaz: https://www.biozaz.com';
    addWrapped(linksLine, margin, contentW, 11, 8.8, 'normal', colors.muted);
    y += 4;
    setDraw(colors.line);
    doc.setLineWidth(1);
    doc.line(margin, y, pageW - margin, y);
    y += 8;

    // Summary
    sectionTitle('Professional Summary');
    addWrapped(
      'IT and Network Engineer based in Peshawar, Pakistan, with hands-on experience in wireless networking, radio link deployment, CCTV surveillance, enterprise Wi-Fi, structured cabling, equipment configuration, and IT infrastructure troubleshooting. Experienced in website development, technical SEO, and ongoing maintenance. Developed and delivered the Biozaz website (biozaz.com) and continues to improve its performance, search visibility, and technical foundations. Currently developing practical business automation workflows using n8n, AI-assisted operations, and CRM integrations.',
      margin, contentW, 11.8, 9.2, 'normal', colors.ink
    );

    // Skills
    sectionTitle('Core Skills');
    const skillGroups = [
      ['Network & Infrastructure', 'Wireless Networking, Point-to-Point Radio Links, LAN/WAN, Structured Cabling, Router/Switch Configuration, Network Troubleshooting, MikroTik/UBNT-style deployments'],
      ['CCTV & Security Systems', 'CCTV Camera Installation, DVR/NVR Configuration, Remote Viewing Setup, Surveillance Infrastructure, Site Survey & Coverage Planning'],
      ['Web & SEO', 'HTML, CSS, JavaScript, Responsive Website Development, Technical SEO, On-Page SEO, Structured Data (Schema), Google Search Console, Performance Optimization'],
      ['Business Automation (Developing)', 'n8n Workflows, AI-Assisted Operations, WhatsApp Automation Concepts, CRM Integrations, Process Automation'],
      ['Tools & Practices', 'Documentation, Preventive Maintenance, Site Coordination, Client Communication, Troubleshooting & Diagnostics']
    ];
    skillGroups.forEach(([label, value]) => {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.1);
      setColor(colors.ink);
      doc.text(label + ': ', margin, y);
      const labelW = doc.getTextWidth(label + ': ');
      doc.setFont('helvetica', 'normal');
      setColor(colors.ink);
      const lines = doc.splitTextToSize(value, contentW - labelW);
      lines.forEach((line, i) => {
        if (i > 0) ensureSpace(11.5);
        doc.text(line, margin + (i === 0 ? labelW : 0), y);
        y += 11.5;
      });
      y += 1;
    });

    // Experience
    sectionTitle('Professional Experience');
    roleBlock(
      'IT & Network Engineer',
      'Real Solutions Pvt. Ltd.',
      'Peshawar, Pakistan',
      [
        'Deploy and support IT/network infrastructure including wireless connectivity, enterprise Wi-Fi, and field troubleshooting.',
        'Configure and maintain network equipment, perform site surveys, and resolve connectivity/performance issues.',
        'Install and support CCTV surveillance systems including camera placement, DVR/NVR setup, and remote access configuration.',
        'Coordinate with teams/clients on-site to deliver reliable technical solutions and documentation.'
      ]
    );
    roleBlock(
      'Web Developer & Technical SEO (Project / Ongoing)',
      'Biozaz Pvt. Ltd. (biozaz.com)',
      'Remote / Ongoing',
      [
        'Developed and delivered the Biozaz website for a healthcare technology and medical equipment business.',
        'Manage ongoing maintenance, frontend improvements, performance optimization, and security-minded updates.',
        'Implement technical SEO, structured data, metadata, and Google Search Console monitoring to improve search visibility.'
      ]
    );
    roleBlock(
      'Web Developer (Delivered Project)',
      'MH Aesthetics & Haya Beauty Parlour',
      'Peshawar / mh-aesthetics.vercel.app',
      [
        'Delivered a responsive clinic/parlour website with online appointment requests, published price catalogues, WhatsApp booking, and local SEO.'
      ]
    );
    roleBlock(
      'Field IT / Network Projects',
      'Selected Project Work',
      'Peshawar & surrounding areas',
      [
        'Delivered point-to-point wireless/radio link deployments, structured cabling, and network equipment configuration.',
        'Executed CCTV and enterprise connectivity projects with practical on-site troubleshooting and handover support.'
      ]
    );

    // Education
    sectionTitle('Education');
    roleBlock("Bachelor's Degree", 'Pakistan', '', [
      'Details available on request (institution/year to be confirmed).'
    ]);
    roleBlock('Diploma in Information Technology (DIT)', 'Pakistan', '', [
      'Foundational IT training supporting networking, systems, and practical technical work.'
    ]);

    // Certifications / Training
    sectionTitle('Training & Certifications');
    bullet('Networking / IT training coursework (listed as training; certifications to be confirmed).');
    bullet('Ongoing self-directed learning in web development, technical SEO, and business automation (n8n/AI workflows).');

    // Footer note
    ensureSpace(20);
    y += 4;
    setDraw(colors.line);
    doc.line(margin, y, pageW - margin, y);
    y += 10;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    setColor(colors.muted);
    addWrapped('References, full employment dates, and supporting documents available upon request.', margin, contentW, 10, 8.2, 'italic', colors.muted);

    // Page numbers
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setColor(colors.muted);
      doc.text('Muhammad Ishfaq - CV', margin, pageH - 20);
      doc.text('Page ' + i + ' of ' + pageCount, pageW - margin - 50, pageH - 20);
    }

    return doc;
  }

  function syncLiveUrl() {
    try {
      const loc = window.location;
      if (!loc || !loc.origin || loc.origin === 'null') return;
      const url = loc.origin + loc.pathname; // auto: same as where it lives
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', url);
      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', url);
    } catch (_) { /* no-op */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initCvDownload(); syncLiveUrl(); });
  } else {
    initCvDownload();
    syncLiveUrl();
  }
})();




