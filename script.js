const chart = document.getElementById("chart");
const sortBtn = document.getElementById("sortBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const algorithmSelect = document.getElementById("algorithm");

const MIN = 10;
const MAX = 280;
const COUNT = 24;
const DELAY_MS = 120;

let arr = [];
let bars = [];
let isSorting = false;

function randomArray() {
  const out = [];
  for (let i = 0; i < COUNT; i++) {
    out.push(MIN + Math.floor(Math.random() * (MAX - MIN + 1)));
  }
  return out;
}

function render(values) {
  chart.innerHTML = "";
  bars = [];
  const maxVal = Math.max(...values);
  values.forEach((val, i) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${(val / maxVal) * 100}%`;
    bar.dataset.index = i;
    chart.appendChild(bar);
    bars.push(bar);
  });
}

function setBarClass(index, className) {
  bars.forEach((b, i) => {
    b.classList.remove("compare", "swap", "sorted");
    if (i === index) b.classList.add(className);
  });
}

function setBarClasses(indices, className) {
  bars.forEach((b, i) => {
    b.classList.remove("compare", "swap", "sorted");
    if (indices.includes(i)) b.classList.add(className);
  });
}

function clearBarClasses() {
  bars.forEach(b => b.classList.remove("compare", "swap", "sorted"));
}

function updateHeights(values) {
  const maxVal = Math.max(...values);
  values.forEach((val, i) => {
    if (bars[i]) bars[i].style.height = `${(val / maxVal) * 100}%`;
  });
}

function swap(arr, i, j) {
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

function sleep() {
  return new Promise((r) => setTimeout(r, DELAY_MS));
}

async function bubbleSort(values) {
  const a = [...values];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      setBarClasses([j, j + 1], "compare");
      updateHeights(a);
      await sleep();
      if (a[j] > a[j + 1]) {
        setBarClasses([j, j + 1], "swap");
        swap(a, j, j + 1);
        updateHeights(a);
        await sleep();
      }
      clearBarClasses();
      updateHeights(a);
    }
    bars[n - 1 - i].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
  clearBarClasses();
  bars.forEach((b) => b.classList.add("sorted"));
  updateHeights(a);
}

async function quickSort(values) {
  const a = [...values];
  const n = a.length;

  async function partition(low, high) {
    const pivot = a[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      setBarClasses([j, high], "compare");
      updateHeights(a);
      await sleep();
      if (a[j] <= pivot) {
        i++;
        setBarClasses([i, j], "swap");
        swap(a, i, j);
        updateHeights(a);
        await sleep();
      }
      clearBarClasses();
      updateHeights(a);
    }
    setBarClasses([i + 1, high], "swap");
    swap(a, i + 1, high);
    updateHeights(a);
    await sleep();
    clearBarClasses();
    updateHeights(a);
    return i + 1;
  }

  async function qs(low, high) {
    if (low >= high) {
      if (low === high) bars[low].classList.add("sorted");
      return;
    }
    const pi = await partition(low, high);
    bars[pi].classList.add("sorted");
    await qs(low, pi - 1);
    await qs(pi + 1, high);
    for (let k = low; k <= high; k++) bars[k].classList.add("sorted");
  }

  await qs(0, n - 1);
  clearBarClasses();
  bars.forEach((b) => b.classList.add("sorted"));
  updateHeights(a);
}

async function runSort() {
  if (isSorting) return;
  isSorting = true;
  sortBtn.disabled = true;
  const algo = algorithmSelect.value;
  if (algo === "bubble") await bubbleSort(arr);
  else await quickSort(arr);
  sortBtn.disabled = false;
  isSorting = false;
}

function shuffle() {
  if (isSorting) return;
  arr = randomArray();
  render(arr);
}

sortBtn.addEventListener("click", runSort);
shuffleBtn.addEventListener("click", shuffle);

arr = randomArray();
render(arr);
