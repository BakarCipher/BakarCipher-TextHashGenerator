/* ============================================================
   BakarCipher — Text Hash Generator
   script.js — Main interactive logic
   Created by : Malik Abubakar Ali
   Website    : www.bakarcipher.com
   © BakarCipher. All rights reserved.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const footerYear = document.getElementById("footerYear");

  const inputText = document.getElementById("inputText");
  const encodingSelect = document.getElementById("encodingSelect");
  const clearInputBtn = document.getElementById("clearInputBtn");
  const generateBtn = document.getElementById("generateBtn");
  const generateSpinner = document.getElementById("generateSpinner");

  const charCount = document.getElementById("charCount");
  const wordCount = document.getElementById("wordCount");
  const lineCount = document.getElementById("lineCount");

  const copyAllBtn = document.getElementById("copyAllBtn");
  const downloadTxtBtn = document.getElementById("downloadTxtBtn");
  const downloadJsonBtn = document.getElementById("downloadJsonBtn");

  const compareGenerated = document.getElementById("compareGenerated");
  const compareExpected = document.getElementById("compareExpected");
  const verifyBtn = document.getElementById("verifyBtn");
  const clearCompareBtn = document.getElementById("clearCompareBtn");
  const compareResult = document.getElementById("compareResult");
  const compareResultInner = document.getElementById("compareResultInner");
  const compareIcon = document.getElementById("compareIcon");
  const compareText = document.getElementById("compareText");

  const toast = document.getElementById("toast");

  // Hash elements mapping
  const algorithms = ["md5", "sha1", "sha224", "sha256", "sha384", "sha512"];
  const hashElements = {};
  algorithms.forEach(algo => {
    hashElements[algo] = {
      card: document.getElementById(`card-${algo}`),
      digest: document.getElementById(`digest-${algo}`),
      lengthBadge: document.getElementById(`len-${algo}`),
      copyBtn: document.querySelector(`[data-target="digest-${algo}"]`)
    };
  });

  // State
  let currentHashes = null;
  let debounceTimer = null;

  // Set footer copyright year dynamically
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  /* ─────────────────────────────────────────────────────────────
     1. THEME MANAGEMENT
  ───────────────────────────────────────────────────────────── */
  const savedTheme = localStorage.getItem("theme") || "dark";
  htmlEl.setAttribute("data-theme", savedTheme);

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = htmlEl.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    showToast(`Switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`);
  });

  /* ─────────────────────────────────────────────────────────────
     2. HELPERS: TOAST & TEXT STATS
  ───────────────────────────────────────────────────────────── */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  function updateTextStats() {
    const text = inputText.value;
    charCount.textContent = text.length;
    wordCount.textContent = text.trim() ? text.trim().split(/\s+/).length : 0;
    lineCount.textContent = text ? text.split(/\n/).length : 0;
  }

  /* ─────────────────────────────────────────────────────────────
     3. CORE API INTERACTION (HASHING)
  ───────────────────────────────────────────────────────────── */
  async function computeHashes() {
    const text = inputText.value;
    const encoding = encodingSelect.value;

    if (!text) {
      clearAllOutputs();
      return;
    }

    // Set cards to loading/shimmer state
    algorithms.forEach(algo => {
      hashElements[algo].digest.classList.add("loading");
      hashElements[algo].digest.innerHTML = '<span class="digest-placeholder">—</span>';
      hashElements[algo].copyBtn.disabled = true;
    });

    if (generateSpinner) generateSpinner.classList.add("active");

    try {
      const response = await fetch("/api/hash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, encoding })
      });

      if (!response.ok) {
        throw new Error("API call failed");
      }

      const data = await response.json();
      currentHashes = data;

      // Update UI with digests
      algorithms.forEach(algo => {
        const hashInfo = data[algo];
        const el = hashElements[algo];
        
        el.digest.classList.remove("loading");
        el.digest.classList.add("has-value");
        el.digest.textContent = hashInfo.digest;
        el.lengthBadge.textContent = `${hashInfo.length} chars`;
        el.copyBtn.disabled = false;
        
        // Brief pulse effect when updated
        el.card.classList.add("hash-card--updated");
        setTimeout(() => el.card.classList.remove("hash-card--updated"), 600);
      });

      // Enable export buttons
      copyAllBtn.disabled = false;
      downloadTxtBtn.disabled = false;
      downloadJsonBtn.disabled = false;

      // Auto fill generated hash in Compare field if it's currently focused or empty
      if (!compareGenerated.value && data.sha256) {
        compareGenerated.value = data.sha256.digest;
      }

    } catch (error) {
      console.error(error);
      showToast("Error generating hashes. Please check backend connection.");
      algorithms.forEach(algo => {
        hashElements[algo].digest.classList.remove("loading");
        hashElements[algo].digest.innerHTML = '<span class="digest-placeholder" style="color: var(--accent-red)">Error</span>';
      });
    } finally {
      if (generateSpinner) generateSpinner.classList.remove("active");
    }
  }

  function clearAllOutputs() {
    currentHashes = null;
    algorithms.forEach(algo => {
      hashElements[algo].digest.classList.remove("loading", "has-value");
      hashElements[algo].digest.innerHTML = '<span class="digest-placeholder">—</span>';
      hashElements[algo].copyBtn.disabled = true;
      hashElements[algo].copyBtn.classList.remove("copied");
      hashElements[algo].copyBtn.querySelector(".copy-label").textContent = "Copy";
    });

    copyAllBtn.disabled = true;
    downloadTxtBtn.disabled = true;
    downloadJsonBtn.disabled = true;
  }

  // Live updates with Debounce (150ms)
  function handleInputLive() {
    updateTextStats();
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      computeHashes();
    }, 150);
  }

  inputText.addEventListener("input", handleInputLive);
  encodingSelect.addEventListener("change", computeHashes);
  generateBtn.addEventListener("click", computeHashes);

  clearInputBtn.addEventListener("click", () => {
    inputText.value = "";
    updateTextStats();
    clearAllOutputs();
    showToast("Input cleared");
  });

  /* ─────────────────────────────────────────────────────────────
     4. ACTIONS: COPY & EXPORT
  ───────────────────────────────────────────────────────────── */

  // Individual copy
  algorithms.forEach(algo => {
    const el = hashElements[algo];
    el.copyBtn.addEventListener("click", () => {
      const textToCopy = el.digest.textContent;
      if (textToCopy && textToCopy !== "—") {
        navigator.clipboard.writeText(textToCopy)
          .then(() => {
            el.copyBtn.classList.add("copied");
            el.copyBtn.querySelector(".copy-label").textContent = "Copied!";
            showToast(`${algo.toUpperCase()} hash copied!`);
            setTimeout(() => {
              el.copyBtn.classList.remove("copied");
              el.copyBtn.querySelector(".copy-label").textContent = "Copy";
            }, 2000);
          })
          .catch(err => {
            console.error("Could not copy text: ", err);
            showToast("Failed to copy");
          });
      }
    });
  });

  // Copy All
  copyAllBtn.addEventListener("click", () => {
    if (!currentHashes) return;
    
    let formattedText = `BakarCipher — Text Hash Generator\n`;
    formattedText += `Created by : Malik Abubakar Ali\n`;
    formattedText += `Website    : www.bakarcipher.com\n`;
    formattedText += `============================================================\n`;
    formattedText += `Input Text Preview: ${inputText.value.slice(0, 100)}${inputText.value.length > 100 ? '...' : ''}\n`;
    formattedText += `Encoding   : ${encodingSelect.value}\n`;
    formattedText += `============================================================\n\n`;

    algorithms.forEach(algo => {
      formattedText += `${algo.toUpperCase()}:\n${currentHashes[algo].digest}\n\n`;
    });

    formattedText += `============================================================\n`;
    formattedText += `© BakarCipher. All rights reserved.`;

    navigator.clipboard.writeText(formattedText)
      .then(() => {
        showToast("All hashes copied to clipboard!");
      })
      .catch(err => {
        console.error(err);
        showToast("Copy all failed");
      });
  });

  // Download logic (calls /api/export route)
  async function triggerExport(format) {
    if (!inputText.value) return;

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText.value,
          encoding: encodingSelect.value,
          format: format
        })
      });

      if (!response.ok) throw new Error("Export failed");
      const data = await response.json();

      const blob = new Blob([data.content], { type: format === "json" ? "application/json" : "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bakarcipher_hashes_${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${format.toUpperCase()} successfully!`);

    } catch (error) {
      console.error(error);
      showToast("Download failed");
    }
  }

  downloadTxtBtn.addEventListener("click", () => triggerExport("txt"));
  downloadJsonBtn.addEventListener("click", () => triggerExport("json"));

  /* ─────────────────────────────────────────────────────────────
     5. COMPARE HASH
  ───────────────────────────────────────────────────────────── */
  verifyBtn.addEventListener("click", async () => {
    const gen = compareGenerated.value.trim();
    const exp = compareExpected.value.trim();

    if (!gen || !exp) {
      showToast("Please enter both hashes to compare.");
      return;
    }

    compareResult.className = "compare-result animating";
    compareIcon.textContent = "⏳";
    compareText.textContent = "Verifying hashes...";

    try {
      const response = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ generated: gen, expected: exp })
      });

      if (!response.ok) throw new Error("Compare failed");
      const data = await response.json();

      compareResult.classList.remove("animating");
      if (data.match) {
        compareResult.className = "compare-result match";
        compareIcon.textContent = "✅";
        compareText.textContent = "Match! The cryptographic hashes are identical.";
      } else {
        compareResult.className = "compare-result no-match";
        compareIcon.textContent = "❌";
        compareText.textContent = "Not Match! The cryptographic hashes do not match.";
      }

    } catch (error) {
      console.error(error);
      compareResult.className = "compare-result";
      compareIcon.textContent = "⚠️";
      compareText.textContent = "Error during verification. Try again.";
      showToast("Verification failed");
    }
  });

  clearCompareBtn.addEventListener("click", () => {
    compareGenerated.value = "";
    compareExpected.value = "";
    compareResult.className = "compare-result";
    compareIcon.textContent = "";
    compareText.textContent = "Enter both hashes and click Verify.";
    showToast("Comparison cleared");
  });

  // Clicking a hash card can auto-fill the "Generated Hash" field for comparison
  algorithms.forEach(algo => {
    hashElements[algo].card.addEventListener("dblclick", () => {
      const val = hashElements[algo].digest.textContent;
      if (val && val !== "—") {
        compareGenerated.value = val;
        showToast(`Loaded ${algo.toUpperCase()} into comparison field`);
        // Smooth scroll down to compare panel
        document.querySelector(".panel--compare").scrollIntoView({ behavior: "smooth" });
      }
    });
  });
});
