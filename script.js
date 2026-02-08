const converterForm = document.getElementById("converter-form");
const fromCurrency = document.getElementById("from-currency");
const toCurrency = document.getElementById("to-currency");
const amountInput = document.getElementById("amount");
const resultDiv = document.getElementById("result");
const resultContainer = document.getElementById("result-container");
const exchangeRateDetail = document.getElementById("exchange-rate");
const swapBtn = document.getElementById("swap-btn");

let rates = {};

window.addEventListener("load", () => {
    fetchCurrencies();
    // Set default values
    setTimeout(() => {
        fromCurrency.value = "USD";
        toCurrency.value = "EUR";
    }, 500);
});

converterForm.addEventListener("submit", convertCurrency);

swapBtn.addEventListener("click", () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    // Auto convert if there's an amount
    if (amountInput.value) {
        convertCurrency({ preventDefault: () => {} });
    }
});

async function fetchCurrencies() {
    try {
        const response = await fetch("https://api.exchangerate-api.com/v4/latest/USD");
        const data = await response.json();
        rates = data.rates;
        const currencyOptions = Object.keys(rates);

        currencyOptions.sort().forEach((currency) => {
            const option1 = document.createElement("option");
            option1.value = currency;
            option1.textContent = currency;
            fromCurrency.appendChild(option1);

            const option2 = document.createElement("option");
            option2.value = currency;
            option2.textContent = currency;
            toCurrency.appendChild(option2);
        });
    } catch (error) {
        console.error("Error fetching currencies:", error);
        resultDiv.textContent = "Error loading currencies. Please try again.";
    }
}

async function convertCurrency(e) {
    if (e) e.preventDefault();

    const amount = parseFloat(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (isNaN(amount) || amount <= 0) {
        amountInput.focus();
        return;
    }

    // Show loading state
    const originalBtnText = converterForm.querySelector(".convert-btn span").textContent;
    converterForm.querySelector(".convert-btn span").textContent = "Converting...";
    converterForm.querySelector(".convert-btn").disabled = true;

    try {
        const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
        const data = await response.json();
        
        const rate = data.rates[to];
        const convertedAmount = (amount * rate).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        resultDiv.textContent = `${convertedAmount} ${to}`;
        exchangeRateDetail.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
        
        resultContainer.classList.add("active");
    } catch (error) {
        console.error("Conversion error:", error);
        alert("Something went wrong with the conversion.");
    } finally {
        converterForm.querySelector(".convert-btn span").textContent = originalBtnText;
        converterForm.querySelector(".convert-btn").disabled = false;
    }
}