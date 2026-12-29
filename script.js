// Factorial calculation with step tracking
function calculateFactorial() {
  const input = document.getElementById('numberInput');
  const resultsContainer = document.getElementById('resultsContainer');
  const finalAnswer = document.getElementById('finalAnswer');
  const finalEquation = document.getElementById('finalEquation');
  const callStack = document.getElementById('callStack');

  let n = parseInt(input.value);

  // Validation
  if (isNaN(n) || n < 0) {
    alert('Please enter a valid non-negative number');
    return;
  }

  if (n > 20) {
    alert('For best visualization, please use a number between 0 and 20');
    n = 20;
  }

  // Calculate factorial and collect steps
  const steps = [];
  const result = factorialWithSteps(n, steps);

  // Display results
  finalAnswer.textContent = formatNumber(result);
  finalEquation.textContent = `${n}! = ${formatNumber(result)}`;

  // Clear and rebuild call stack
  callStack.innerHTML = '';

  // Show unwinding steps (the actual calculation flow)
  let stepNumber = 1;
  for (let i = n; i >= 0; i--) {
    if (i === 0 || i === 1) {
      // Base case
      const step = createCallStep(
        stepNumber++,
        `factorial(${i})`,
        '1',
        true,
        'base-case'
      );
      callStack.appendChild(step);
    } else {
      // Show the multiplication as we unwind
      const prevResult = factorial(i - 1);
      const currentResult = i * prevResult;
      const step = createCallStep(
        stepNumber++,
        `${i} × factorial(${i - 1})`,
        formatNumber(currentResult),
        true,
        'complete'
      );
      callStack.appendChild(step);
    }
  }

  // Show results
  resultsContainer.classList.add('active');

  // Scroll to results
  setTimeout(() => {
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// Helper: factorial with step tracking (stores steps array – optional for future use)
function factorialWithSteps(n, steps, depth = 0) {
  if (n === 0 || n === 1) {
    steps.push({ call: `factorial(${n})`, result: 1, isBaseCase: true, depth });
    return 1;
  }
  const result = n * factorialWithSteps(n - 1, steps, depth + 1);
  steps.push({ call: `${n} × factorial(${n - 1})`, result, isBaseCase: false, depth });
  return result;
}

// Simple recursive factorial used for visual calculations
function factorial(n) {
  return n === 0 || n === 1 ? 1 : n * factorial(n - 1);
}

// Create a call‑step DOM element for the visual stack
function createCallStep(number, code, result, isComplete, resultClass) {
  const step = document.createElement('div');
  step.className = 'call-step';
  step.style.animationDelay = `${(number - 1) * 0.1}s`;

  step.innerHTML = `
    <div class="step-number">${number}</div>
    <div class="step-content">
      <code class="step-code">${code}</code>
      <span class="step-result ${resultClass}">${result}</span>
    </div>
  `;
  return step;
}

// Format numbers with commas for readability
function formatNumber(num) {
  return num.toLocaleString();
}

// Allow pressing Enter in the input to trigger calculation
document.getElementById('numberInput').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') calculateFactorial();
});

// Smooth scrolling for in‑page navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Demo: auto‑run a calculation on page load (helps first‑time users see the feature)
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('numberInput').value = '5';
    calculateFactorial();
  }, 800);
});

/* ---------------------------------------------------------------
   Progress Tracker – lets the learner tick off requirements and
   download a JSON file summarising their completed steps.
   --------------------------------------------------------------- */
const checkboxes = document.querySelectorAll('.progress-checkbox');
const downloadBtn = document.getElementById('downloadProgress');

function updateProgressState() {
  const allChecked = Array.from(checkboxes).every(cb => cb.checked);
  downloadBtn.disabled = !allChecked;
  downloadBtn.style.opacity = allChecked ? '1' : '0.5';
  downloadBtn.style.cursor = allChecked ? 'pointer' : 'not-allowed';
}

checkboxes.forEach(cb => cb.addEventListener('change', updateProgressState));
updateProgressState();

downloadBtn.addEventListener('click', () => {
  if (downloadBtn.disabled) return;
  const progressData = {
    task: 'Factorial Recursion Learning Progress',
    completedAt: new Date().toISOString(),
    requirements: {
      calculateFactorial: document.getElementById('req1').checked,
      viewCallSteps: document.getElementById('req2').checked,
      seeFinalAnswer: document.getElementById('req3').checked
    }
  };
  const blob = new Blob([JSON.stringify(progressData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'factorial-learning-progress.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});