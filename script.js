document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const files = document.getElementById('fileInput').files;
  if(!files.length){alert("Upload chart screenshots first");return;}
  const resultsEl = document.getElementById('results');
  resultsEl.innerHTML = 'Analyzing...';
  let texts = [];
  for(const file of files){
    const { data: { text } } = await Tesseract.recognize(file, 'eng');
    texts.push(text);
  }
  const parsed = parseText(texts.join("\n"));
  resultsEl.innerHTML = '';
  parsed.forEach(p => resultsEl.appendChild(renderCard(p)));
});

function parseText(text){
  // Very naive parser — adjust regexes for your MT5 screenshots
  const entries = [];
  const priceMatches = text.match(/\d{3,4}\.\d{1,2}/g) || [];
  if(priceMatches.length >= 3){
    entries.push({
      dir: 'LONG',
      action: 'BUY',
      entry: priceMatches[0],
      tp1: priceMatches[1],
      tp2: priceMatches[2],
      stop: (parseFloat(priceMatches[0]) - 5).toFixed(2)
    });
    entries.push({
      dir: 'SHORT',
      action: 'SELL',
      entry: priceMatches[0],
      tp1: (parseFloat(priceMatches[0]) - 5).toFixed(2),
      tp2: (parseFloat(priceMatches[0]) - 10).toFixed(2),
      stop: (parseFloat(priceMatches[0]) + 5).toFixed(2)
    });
  }
  return entries;
}

function renderCard(p){
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <h2 class="${p.dir.toLowerCase()}">${p.dir} • ${p.action}</h2>
    <p class="entry">Entry: ${p.entry}</p>
    <p class="tp">TP1: ${p.tp1} | TP2: ${p.tp2}</p>
    <p class="stop">Stop: ${p.stop}</p>
  `;
  return card;
}