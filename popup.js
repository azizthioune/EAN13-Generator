const input = document.getElementById("input");
const button = document.getElementById("generate");
const barcode = document.getElementById("barcode");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");
const downloadSection = document.getElementById("download-section");
const labelInput = document.getElementById("label-input");
const downloadBtn = document.getElementById("download-btn");
const versionElement = document.getElementById("version");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const downloadHistoryPdfBtn = document.getElementById("download-history-pdf-btn");
const mascot = document.getElementById("mascot");
let currentEAN = null;

const HISTORY_KEY = "ean13_history";
const MAX_HISTORY_ITEMS = 10;

if (versionElement && chrome.runtime && chrome.runtime.getManifest) {
  const manifest = chrome.runtime.getManifest();
  if (manifest && manifest.version) {
    versionElement.textContent = `v${manifest.version}`;
  }
}

const getHistory = () => {
  try {
    const history = localStorage.getItem(HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    return [];
  }
};

const saveHistory = (history) => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error("Erreur lors de la sauvegarde de l'historique:", error);
  }
};

const addToHistory = (ean) => {
  const history = getHistory();
  
  const existingIndex = history.findIndex(item => item.code === ean);
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }
  
  history.unshift({
    code: ean,
    date: new Date().toISOString()
  });
  
  if (history.length > MAX_HISTORY_ITEMS) {
    history.pop();
  }
  
  saveHistory(history);
  renderHistory();
};

const renderHistory = () => {
  const history = getHistory();
  historyList.innerHTML = "";
  
  history.forEach((item) => {
    const historyItem = document.createElement("div");
    historyItem.className = "history-item";
    
    const date = new Date(item.date);
    const formattedDate = date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    historyItem.innerHTML = `
      <span class="history-item-code">${item.code}</span>
      <span class="history-item-date">${formattedDate}</span>
    `;
    
    historyItem.addEventListener("click", () => {
      input.value = item.code;
      button.click();
    });
    
    historyList.appendChild(historyItem);
  });
};

const clearHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
  showSuccess("Historique effacé");
};

const downloadHistoryAsPDF = async () => {
  const history = getHistory();
  
  if (history.length === 0) {
    showError("L'historique est vide");
    return;
  }

  let jsPDFConstructor = null;
  
  if (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF) {
    jsPDFConstructor = window.jspdf.jsPDF;
  } else if (typeof window.jspdf !== 'undefined' && window.jspdf.default) {
    jsPDFConstructor = window.jspdf.default;
  } else if (typeof jspdf !== 'undefined' && jspdf.jsPDF) {
    jsPDFConstructor = jspdf.jsPDF;
  } else if (typeof jspdf !== 'undefined' && jspdf.default) {
    jsPDFConstructor = jspdf.default;
  }
  
  if (!jsPDFConstructor) {
    showError("jsPDF n'est pas chargé. Veuillez recharger l'extension.");
    return;
  }

  try {
    showSuccess("Génération du PDF en cours...");
    
    const doc = new jsPDFConstructor({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - (margin * 2);
    let yPosition = margin + 10;

    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('Historique des codes EAN-13', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Généré le ${dateStr}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    for (let i = 0; i < history.length; i++) {
      const item = history[i];
      
      if (yPosition > pageHeight - 60) {
        doc.addPage();
        yPosition = margin;
      }

      const itemDate = new Date(item.date);
      const formattedDate = itemDate.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      doc.setFontSize(12);
      doc.setTextColor(30, 30, 30);
      doc.text(`Code EAN-13: ${item.code}`, margin, yPosition);
      yPosition += 6;

      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text(`Date: ${formattedDate}`, margin, yPosition);
      yPosition += 8;

      try {
        const tempSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        tempSvg.setAttribute('width', '200');
        tempSvg.setAttribute('height', '60');
        tempSvg.style.display = 'none';
        document.body.appendChild(tempSvg);

        JsBarcode(tempSvg, item.code, {
          format: "EAN13",
          displayValue: true,
          fontSize: 14,
          margin: 5,
          background: "white",
          lineColor: "#000000",
          width: 1.5,
          height: 40
        });

        const svgData = new XMLSerializer().serializeToString(tempSvg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);

        const img = new Image();
        
        await new Promise((resolve, reject) => {
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);

            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 80;
            const imgHeight = (img.height / img.width) * imgWidth;
            
            doc.addImage(imgData, 'PNG', margin, yPosition, imgWidth, imgHeight);
            
            document.body.removeChild(tempSvg);
            URL.revokeObjectURL(svgUrl);
            yPosition += imgHeight + 10;
            resolve();
          };
          
          img.onerror = () => {
            document.body.removeChild(tempSvg);
            URL.revokeObjectURL(svgUrl);
            reject(new Error('Erreur lors du chargement de l\'image'));
          };
          
          img.src = svgUrl;
        });
      } catch (error) {
        console.error('Erreur lors de la génération du code-barres:', error);
        doc.setFontSize(10);
        doc.setTextColor(200, 0, 0);
        doc.text('Erreur lors de la génération du code-barres', margin, yPosition);
        yPosition += 10;
      }

      if (i < history.length - 1) {
        doc.setDrawColor(230, 230, 230);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 5;
      }
    }

    const fileName = `historique_ean13_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    showSuccess("PDF téléchargé avec succès");
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    showError("Erreur lors de la génération du PDF");
  }
};

const showError = (message) => {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
  successMessage.classList.add("hidden");
  setTimeout(() => {
    errorMessage.classList.add("hidden");
  }, 5000);
};

const showSuccess = (message) => {
  successMessage.textContent = message;
  successMessage.classList.remove("hidden");
  errorMessage.classList.add("hidden");
  setTimeout(() => {
    successMessage.classList.add("hidden");
  }, 3000);
};

const hideMessages = () => {
  errorMessage.classList.add("hidden");
  successMessage.classList.add("hidden");
};

const updateMascotVisibility = () => {
  if (mascot) {
    const svgContent = barcode.innerHTML.trim();
    const hasBarcode = svgContent.length > 0 && (barcode.querySelector('rect, line, path') || svgContent.includes('<rect') || svgContent.includes('<line'));
    if (hasBarcode) {
      mascot.classList.add("hidden");
    } else {
      mascot.classList.remove("hidden");
    }
  }
};

clearHistoryBtn.addEventListener("click", clearHistory);
downloadHistoryPdfBtn.addEventListener("click", downloadHistoryAsPDF);

renderHistory();
updateMascotVisibility();

const generateEAN13 = (base12Digits) => {
  if (!/^\d{12}$/.test(base12Digits)) {
    return null;
  }

  const digits = base12Digits.split('').map(Number);

  let sumOdd = 0;
  let sumEven = 0;

  for (let i = 0; i < 12; i++) {
    if (i % 2 === 0) {
      sumOdd += digits[i];
    } else {
      sumEven += digits[i];
    }
  }

  const total = sumOdd + sumEven * 3;
  const checkDigit = (10 - (total % 10)) % 10;

  return base12Digits + checkDigit;
};

const validateEAN13 = (ean13Code) => {
  if (!/^\d{13}$/.test(ean13Code)) {
    return false;
  }

  const digits = ean13Code.split('').map(Number);
  const providedCheckDigit = digits[12];
  let sumOdd = 0;
  let sumEven = 0;

  for (let i = 0; i < 12; i++) {
    if (i % 2 === 0) {
      sumOdd += digits[i];
    } else {
      sumEven += digits[i];
    }
  }

  const total = sumOdd + sumEven * 3;
  const expectedCheckDigit = (10 - (total % 10)) % 10;

  return providedCheckDigit === expectedCheckDigit;
};

if (!button) {
  console.error("Le bouton 'generate' n'a pas été trouvé");
}

button.addEventListener("click", () => {
  const inputValue = input.value.trim();
  hideMessages();
  
  if (!inputValue) {
    showError("Veuillez entrer un nombre");
    barcode.innerHTML = "";
    return;
  }

  if (!/^\d+$/.test(inputValue)) {
    showError("Veuillez entrer uniquement des chiffres");
    barcode.innerHTML = "";
    return;
  }

  if (inputValue.length < 12) {
    showError(`Veuillez entrer 12 ou 13 chiffres (actuellement: ${inputValue.length})`);
    barcode.innerHTML = "";
    return;
  }

  if (inputValue.length > 13) {
    showError(`Veuillez entrer 12 ou 13 chiffres (actuellement: ${inputValue.length})`);
    barcode.innerHTML = "";
    return;
  }

  let ean;
  let isValidation = false;

  if (inputValue.length === 13) {
    if (!validateEAN13(inputValue)) {
      showError("Code EAN-13 invalide : la clé de contrôle est incorrecte");
      barcode.innerHTML = "";
      return;
    }
    ean = inputValue;
    isValidation = true;
  } else if (inputValue.length === 12) {
    ean = generateEAN13(inputValue);
    if (!ean) {
      showError("Erreur lors de la génération du code EAN-13");
      barcode.innerHTML = "";
      return;
    }
    isValidation = false;
  }

  if (typeof JsBarcode === 'undefined') {
    showError("JsBarcode n'est pas chargé. Veuillez recharger l'extension.");
    return;
  }

  try {
    barcode.innerHTML = "";
    JsBarcode("#barcode", ean, {
      format: "EAN13",
      displayValue: true,
      fontSize: 18,
      margin: 15,
      background: "transparent",
      lineColor: "#1f2937",
      width: 2,
      height: 80
    });
    
    currentEAN = ean;
    downloadSection.classList.remove("hidden");
    updateMascotVisibility();
    
    addToHistory(ean);
    
    if (isValidation) {
      showSuccess(`Code EAN-13 valide : ${ean}`);
    } else {
      showSuccess(`Code EAN-13 généré : ${ean}`);
    }
  } catch (error) {
    showError("Erreur lors de la génération du code-barres");
    barcode.innerHTML = "";
    downloadSection.classList.add("hidden");
    currentEAN = null;
    updateMascotVisibility();
  }
});

const downloadBarcode = async () => {
  if (!currentEAN) {
    showError("Aucun code-barres à télécharger");
    return;
  }

  let svgElement = null;
  
  if (barcode.tagName === 'SVG' || barcode.tagName === 'svg') {
    svgElement = barcode;
  } else {
    svgElement = barcode.querySelector('svg');
  }
  
  if (!svgElement) {
    showError("Aucun code-barres à télécharger. Veuillez générer un code-barres d'abord.");
    return;
  }

  const svgContent = svgElement.innerHTML || svgElement.textContent || '';
  const hasContent = svgElement.children.length > 0 || svgContent.trim().length > 0;
  
  if (!hasContent) {
    showError("Le code-barres est vide. Veuillez générer un nouveau code-barres.");
    return;
  }

  try {
    const label = labelInput.value.trim();
    
    const svgRect = svgElement.getBoundingClientRect();
    const svgWidth = svgElement.getAttribute('width') || svgRect.width || 300;
    const svgHeight = svgElement.getAttribute('height') || svgRect.height || 100;
    
    if (!svgElement.getAttribute('width')) {
      svgElement.setAttribute('width', svgWidth);
    }
    if (!svgElement.getAttribute('height')) {
      svgElement.setAttribute('height', svgHeight);
    }
    
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      const padding = 20;
      const labelHeight = label ? 40 : 0;
      const labelPadding = label ? 10 : 0;
      
      canvas.width = img.width || svgWidth;
      canvas.height = img.height || svgHeight;
      
      if (canvas.width === 0 || canvas.height === 0) {
        canvas.width = svgWidth;
        canvas.height = svgHeight;
      }
      
      canvas.width = canvas.width + (padding * 2);
      canvas.height = canvas.height + (padding * 2) + labelHeight + labelPadding;
      
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.drawImage(img, padding, padding);
      
      if (label) {
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, canvas.width / 2, padding + img.height + labelPadding);
      }
      
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ean13_${currentEAN}${label ? '_' + label.replace(/[^a-z0-9]/gi, '_') : ''}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        URL.revokeObjectURL(svgUrl);
        
        showSuccess("Code-barres téléchargé avec succès");
      }, 'image/png');
    };
    
    img.onerror = (e) => {
      showError("Erreur lors du chargement de l'image. Veuillez réessayer.");
      URL.revokeObjectURL(svgUrl);
      console.error("Erreur de chargement de l'image:", e);
    };
    
    img.src = svgUrl;
  } catch (error) {
    showError("Erreur lors du téléchargement : " + error.message);
    console.error("Erreur de téléchargement:", error);
  }
};

downloadBtn.addEventListener("click", downloadBarcode);

labelInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    downloadBtn.click();
  }
});

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    button.click();
  }
});

input.addEventListener("input", (e) => {
  const value = e.target.value.trim();
  
  if (value.length === 0) {
    hideMessages();
    barcode.innerHTML = "";
    downloadSection.classList.add("hidden");
    currentEAN = null;
    updateMascotVisibility();
    return;
  }
  
  if (!/^\d+$/.test(value)) {
    showError("Veuillez entrer uniquement des chiffres");
    return;
  }
  
  if (/^\d{12}$/.test(value) || /^\d{13}$/.test(value)) {
    hideMessages();
  }
});
