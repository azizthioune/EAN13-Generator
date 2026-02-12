const input = document.getElementById("input");
const button = document.getElementById("generate");
const barcode = document.getElementById("barcode");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");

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
    
    if (isValidation) {
      showSuccess(`Code EAN-13 valide : ${ean}`);
    } else {
      showSuccess(`Code EAN-13 généré : ${ean}`);
    }
  } catch (error) {
    showError("Erreur lors de la génération du code-barres");
    barcode.innerHTML = "";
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
