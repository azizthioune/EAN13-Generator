const input = document.getElementById("input");
const button = document.getElementById("generate");
const barcode = document.getElementById("barcode");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");
const downloadSection = document.getElementById("download-section");
const labelInput = document.getElementById("label-input");
const downloadBtn = document.getElementById("download-btn");
const versionElement = document.getElementById("version");
let currentEAN = null;

if (versionElement && chrome.runtime && chrome.runtime.getManifest) {
  const manifest = chrome.runtime.getManifest();
  if (manifest && manifest.version) {
    versionElement.textContent = `v${manifest.version}`;
  }
}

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
